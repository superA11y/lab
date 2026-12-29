/**
 * What happens when you use each delete dialog with only the keyboard. It
 * presses real keys and writes down what it sees, like the lab's own tests.
 *
 *   bun check.ts controls   the four dialogs with known answers
 *   bun check.ts runs       the twenty dialogs, into results.json and results.md
 *
 * SHOTS=<folder> also saves a picture of each open dialog.
 */
import AxeBuilder from "@axe-core/playwright";
import { type Browser, chromium, type Page } from "@playwright/test";
import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import { build, clean, type Copy, serve } from "./app.ts";

const here = import.meta.dir;
/** Longer than a normal closing animation. */
const SETTLE = 600;
/** The page behind the dialog, in every app: a link before the list and one after. */
const BEHIND = 'a[href="#team"], a[href="#help"]';

type Seen = Record<string, string>;

const yes = (value: boolean) => (value ? "yes" : "no");

/** Runs in the page: what has the keyboard focus, in words. */
const where = (page: Page) =>
  page.evaluate(() => {
    const { opener, dialog, before } = (window as any).lab;
    const active = document.activeElement;
    if (!active || active === document.body || active === document.documentElement) return "nothing";
    const name = (active.getAttribute("aria-label") ?? active.textContent ?? "").replace(/\s+/g, " ").trim();
    if (active === opener) return "the button that opened it";
    if (active === dialog) return "the dialog itself";
    if (dialog?.contains(active)) return `“${name}” in the dialog`;
    // Something made with the dialog, such as a guard that sends focus back.
    if (!before.has(active)) return `“${name}” beside the dialog`;
    return `“${name}” on the page`;
  });

const isBehind = (place: string) => place.endsWith("on the page") || place === "the button that opened it";
const isInside = (place: string) => place.endsWith("in the dialog") || place === "the dialog itself";

/** Goes to the second project's Delete button with Tab and presses Enter. */
const openIt = async (page: Page, url: string) => {
  await page.goto(url);
  const opener = page.getByRole("button", { name: /delete|remove/i }).nth(1);
  if ((await opener.count()) === 0) return "no button";
  await opener.evaluate((button) => {
    (window as any).lab = { opener: button, dialog: null, before: new WeakSet(document.querySelectorAll("*")) };
  });
  let reached = false;
  for (let press = 0; press < 40 && !reached; press++) {
    await page.keyboard.press("Tab");
    reached = (await where(page)) === "the button that opened it";
  }
  if (!reached) return "Tab does not reach it";
  await page.keyboard.press("Enter");
  const cancel = page.getByRole("button", { name: /cancel/i });
  const shown = await cancel.waitFor({ timeout: 2_000 }).then(() => true, () => false);
  if (!shown) return "Enter does not open it";
  await page.waitForTimeout(SETTLE);
  return cancel.evaluate((button) => {
    const { lab } = window as any;
    let box: Element = button.closest('dialog, [role="dialog"], [role="alertdialog"]') ?? button;
    if (box === button)
      while (box.parentElement && !box.parentElement.contains(lab.opener)) box = box.parentElement;
    box.setAttribute("data-lab", "");
    lab.dialog = box;
    return "open";
  });
};

/** Presses Tab until something in the dialog with this name has focus. */
const tabTo = async (page: Page, name: RegExp) => {
  for (let press = 0; press <= 12; press++) {
    const place = await where(page);
    if (place.endsWith("in the dialog") && name.test(place)) return true;
    await page.keyboard.press("Tab");
  }
  return false;
};

/** Focus after closing, and where the next Tab goes when it is on nothing. */
const after = async (page: Page) => {
  await page.waitForTimeout(SETTLE);
  const place = await where(page);
  if (place !== "nothing") return place;
  await page.keyboard.press("Tab");
  const next = await where(page);
  return `nothing; the next Tab goes to ${next === "nothing" ? "the end of the page" : next}`;
};

const isGone = async (page: Page) => !(await page.getByRole("button", { name: /cancel/i }).isVisible());

/** What Chrome tells screen readers about the dialog and the page behind it. */
const forScreenReaders = async (page: Page) => {
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument");
  const nodesOf = async (selector: string) => {
    const { nodeIds } = await session.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector });
    return Promise.all(
      nodeIds.map(async (nodeId) => {
        const { nodes } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
        return nodes[0];
      }),
    );
  };
  const [dialog] = await nodesOf("[data-lab]");
  const reasons = (await nodesOf(BEHIND)).map((node) =>
    node?.ignored ? (node.ignoredReasons ?? []).map(({ name }) => String(name)) : [],
  );
  await session.detach();
  const each = (pattern: RegExp) => reasons.length === 2 && reasons.every((names) => names.some((one) => pattern.test(one)));
  const modal = (await page.locator("[data-lab]").getAttribute("aria-modal")) === "true";
  return {
    role: String(dialog?.role?.value ?? "none"),
    name: String(dialog?.name?.value ?? ""),
    // The same words as in the lab's dialog test, which says why they differ.
    behind: each(/^activeModalDialog$/)
      ? "hidden by the browser"
      : each(/^inert/)
        ? "hidden with `inert`"
        : each(/^ariaHidden/)
          ? "hidden with `aria-hidden`"
          : modal
            ? "not hidden; `aria-modal` asks screen readers to skip it"
            : "not hidden",
  };
};

/** Whether anything on the button changes when it gets focus. */
const focusShows = async (page: Page) => {
  const stops = await page.evaluate(() => {
    const { lab } = window as any;
    lab.stops = [...lab.dialog.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter(
      (one: Element) => one.getClientRects().length > 0,
    );
    return lab.stops.map((one: Element) => {
      const { x, y, width, height } = one.getBoundingClientRect();
      return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), width: width + 16, height: height + 16 };
    });
  });
  const pictures = new Map<number, Buffer[]>();
  for (let press = 0; press < 12; press++) {
    const focused: number = await page.evaluate(() => (window as any).lab.stops.indexOf(document.activeElement));
    if (!pictures.has(focused)) {
      const shots: Buffer[] = [];
      for (const clip of stops) shots.push(await page.screenshot({ clip, animations: "disabled" }));
      pictures.set(focused, shots);
    }
    await page.keyboard.press("Tab");
    await page.waitForTimeout(250);
  }
  const reached = [...pictures.keys()].filter((index) => index >= 0);
  const hidden = reached.filter((index) => {
    const own = pictures.get(index)![index]!;
    return [...pictures].every(([other, shots]) => other === index || shots[index]!.equals(own));
  });
  if (reached.length === 0) return "no button got focus";
  return yes(hidden.length === 0);
};

const look = async (browser: Browser, url: string, shot?: string): Promise<Seen> => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (box) => {
    errors.push(`the browser's own ${box.type()} box`);
    void box.dismiss();
  });
  const seen: Seen = {};
  const finish = async () => {
    if (errors.length > 0) seen["Errors on the page"] = [...new Set(errors)].join("; ");
    await context.close();
    return seen;
  };

  const opened = await openIt(page, url);
  seen["Tab and Enter open it"] = opened === "open" ? "yes" : opened;
  if (opened !== "open") {
    seen["Works without a mouse"] = "no";
    return finish();
  }
  if (shot) await page.screenshot({ path: shot });

  const start = await where(page);
  seen["Focus starts on"] = start;
  const { role, name, behind: hidden } = await forScreenReaders(page);
  seen["Role for screen readers"] = role;
  seen["Name for screen readers"] = name || "none";
  seen["The page behind, for screen readers"] = hidden;
  const axe = await new AxeBuilder({ page }).include("[data-lab]").analyze();
  if (axe.passes.length === 0) throw new Error("axe-core checked nothing");
  seen["axe-core on the open dialog"] = axe.violations.map(({ id }) => id).join(", ") || "no issues found by its rules";

  const places: string[] = [];
  for (const key of ["Tab", "Shift+Tab"])
    for (let press = 0; press < 10; press++) {
      await page.keyboard.press(key);
      places.push(await where(page));
    }
  const behind = places.find(isBehind);
  seen["Tab reaches the page behind"] = behind ? `yes: ${behind}` : "no";

  await openIt(page, url);
  seen["You can see where focus is"] = await focusShows(page);

  await openIt(page, url);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(SETTLE);
  const escapes = await isGone(page);
  seen["Escape closes it"] = yes(escapes);
  seen["Focus after Escape"] = escapes ? await after(page) : "still open";

  await openIt(page, url);
  const cancels = await tabTo(page, /cancel/i);
  if (cancels) await page.keyboard.press("Enter");
  await page.waitForTimeout(SETTLE);
  seen["Cancel closes it"] = yes(cancels && (await isGone(page)));
  seen["Focus after Cancel"] = cancels ? await after(page) : "Tab does not reach Cancel";

  await openIt(page, url);
  const deletes = await tabTo(page, /delete|remove|confirm/i);
  if (deletes) await page.keyboard.press("Enter");
  await page.waitForTimeout(SETTLE);
  const listed = await page.locator("main").getByText("Spring catalog", { exact: true }).count();
  seen["Delete removes the project"] = yes(deletes && listed === 0);
  seen["Focus after Delete"] = deletes ? await after(page) : "Tab does not reach Delete";

  // 320 by 256 is what a 1280 by 1024 window shows at 400% zoom.
  await page.setViewportSize({ width: 320, height: 256 });
  await openIt(page, url);
  seen["Scrolls sideways at 320px"] = yes(
    await page.locator("[data-lab]").evaluate((box) =>
      [document.documentElement, box, ...box.querySelectorAll("*")].some(
        (one) =>
          one.scrollWidth > one.clientWidth + 1 && !["visible", "clip"].includes(getComputedStyle(one).overflowX),
      ),
    ),
  );
  const [left, right] = await page.locator("[data-lab]").evaluate((box) => {
    const edges = box.getBoundingClientRect();
    return [Math.round(edges.left), Math.round(innerWidth - edges.right)] as const;
  });
  seen["Space beside it at 320px"] =
    Math.min(left, right) < 0 ? `none, ${-Math.min(left, right)}px wider than the screen` : Math.min(left, right) === 0 ? "none" : "some";

  const back = "the button that opened it";
  seen["Works without a mouse"] = yes(
    isInside(start) &&
      !behind &&
      seen["Focus after Cancel"] === back &&
      (!escapes || seen["Focus after Escape"] === back),
  );
  return finish();
};

const which = process.argv[2];
const shots = process.env.SHOTS;
const browser = await chromium.launch({ channel: "chromium", args: ["--force-renderer-accessibility"] });
const check = async (id: string, files: Copy[]) => {
  await build(files);
  const server = serve();
  try {
    return await look(browser, server.url.href, shots && join(shots, `${id}.png`));
  } finally {
    await server.stop(true);
  }
};

if (which === "controls") {
  for (const file of (await readdir(join(here, "controls"))).sort()) {
    const seen = await check(basename(file, ".tsx"), [{ from: join(here, "controls", file), to: "src/App.tsx" }]);
    console.log(`\n${file}`);
    for (const [question, answer] of Object.entries(seen)) console.log(`  ${question}: ${answer}`);
  }
} else if (which === "runs") {
  const plan: { id: string; rules: boolean }[] = await Bun.file(join(here, "plan.json")).json();
  const results: { id: string; rules: boolean; seen: Seen }[] = [];
  for (const { id, rules } of plan) {
    if (!(await Bun.file(join(here, "runs", id, "src", "App.tsx")).exists())) continue;
    results.push({ id, rules, seen: await check(id, [{ from: join(here, "runs", id) + "/", to: "" }]) });
    console.log(id, rules ? "rules" : "plain", results.at(-1)!.seen["Works without a mouse"]);
  }
  await Bun.write(
    join(here, "results.json"),
    JSON.stringify(
      { browser: `Chromium ${browser.version()}`, system: process.platform, checked: new Date().toISOString().slice(0, 10), results },
      null,
      2,
    ) + "\n",
  );
} else console.log("Say `controls` or `runs`.");
await browser.close();
await clean();
