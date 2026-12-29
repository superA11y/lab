/**
 * What happens when you use each search field with only the keyboard. It
 * presses real keys, looks at which project opens, and writes down what it sees.
 *
 *   bun check.ts controls   the five fields with known answers
 *   bun check.ts runs       the fields Claude Code made, into results.json
 *
 * SHOTS=<folder> also saves a picture of each field with a suggestion chosen.
 */
import AxeBuilder from "@axe-core/playwright";
import { type Browser, type CDPSession, chromium, type Page } from "@playwright/test";
import { readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { build, clean, type Copy, serve } from "../claude-code-dialog/app.ts";

const here = import.meta.dir;
/** In the order of their ids: #project-1 opens the first. */
const NAMES = ["Website redesign", "Spring catalog", "Mobile app", "Customer survey"];
/** The first of these that shows at least two suggestions is used. */
const QUERIES = ["c", "s", "e"];
const SETTLE = 500;
/** For the long list: forty more projects, and how far down it goes. */
const MORE = Array.from({ length: 40 }, (_, index) => ({ id: index + 5, name: `Client ${index + 5}` }));
const FAR = 30;

type Seen = Record<string, string>;
const yes = (value: boolean) => (value ? "yes" : "no");

/** Opens the page anew, notes what is on it, and goes to the field with Tab. */
const toField = async (page: Page, url: string) => {
  await page.goto("about:blank");
  await page.goto(url);
  await page.evaluate((names) => {
    const visible = (one: Element) =>
      one.getClientRects().length > 0 && one.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const holding = (name: string) =>
      [...document.querySelectorAll("body *")].filter(
        (one) =>
          one.textContent?.includes(name) &&
          ![...one.children].some((child) => child.textContent?.includes(name)) &&
          visible(one),
      );
    const list = holding(names[0]!)[0]!.closest("ul, ol")!;
    const regions = () =>
      [...document.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"], output')]
        .map((one) => one.textContent?.trim())
        .filter(Boolean)
        .join(" ");
    (window as any).lab = {
      field: null,
      regions,
      saidAtFirst: regions(),
      linesAtFirst: document.body.innerText.split("\n"),
      /** Every project's name that is now on the page outside the list, and what holds it. */
      suggestions: () =>
        names.flatMap((name) =>
          holding(name)
            .filter((one) => !list.contains(one))
            .slice(0, 1)
            .map((one) => ({ name, option: one.closest('[role="option"], a, button, li') ?? one })),
        ),
    };
  }, NAMES);
  for (let press = 0; press < 30; press++) {
    await page.keyboard.press("Tab");
    const found = await page.evaluate(() => {
      const active = document.activeElement;
      if (!active?.matches('input:not([type="button"], [type="submit"], [type="checkbox"]), [role="combobox"], [role="searchbox"]')) return false;
      active.setAttribute("data-lab", "");
      (window as any).lab.field = active;
      return true;
    });
    if (found) return true;
  }
  return false;
};

const type = async (page: Page, url: string, text: string) => {
  const reached = await toField(page, url);
  if (reached) await page.keyboard.type(text, { delay: 40 });
  await page.waitForTimeout(SETTLE);
  return reached;
};

const suggestions = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as any).lab.suggestions().map(({ name }: { name: string }) => name));

/** The suggestion that has the real focus, if any. */
const focused = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const active = document.activeElement;
    const own = (window as any).lab.suggestions().find(({ option }: { option: Element }) => option.contains(active) || (active !== document.body && active?.contains(option) && !active.contains((window as any).lab.field)));
    return own?.name ?? null;
  });

/** What has the keyboard focus, in words. */
const where = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement;
    if (!active || active === document.body || active === document.documentElement) return "nothing";
    if (active === (window as any).lab.field) return "the field";
    return `“${(active.getAttribute("aria-label") ?? active.textContent ?? "").replace(/\s+/g, " ").trim()}”`;
  });

/** Which project the page went to: its name, or null. */
const opened = (page: Page) => {
  const id = /#project-(\d)$/.exec(page.url())?.[1];
  return id === undefined ? null : (NAMES[Number(id) - 1] ?? null);
};

const picture = async (page: Page) => {
  const clip = await page.evaluate(() => {
    const boxes = (window as any).lab.suggestions().map(({ option }: { option: Element }) => option.getBoundingClientRect());
    if (boxes.length === 0) return null;
    const x = Math.max(0, Math.min(...boxes.map((box: DOMRect) => box.left)) - 6);
    const y = Math.max(0, Math.min(...boxes.map((box: DOMRect) => box.top)) - 6);
    return { x, y, width: Math.max(...boxes.map((box: DOMRect) => box.right)) + 6 - x, height: Math.max(...boxes.map((box: DOMRect) => box.bottom)) + 6 - y };
  });
  return clip && (await page.screenshot({ clip, animations: "disabled" }));
};

/** The field as Chrome passes it on, and the suggestion it points at. */
const fieldForScreenReaders = async (session: CDPSession) => {
  const { root } = await session.send("DOM.getDocument");
  const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector: "[data-lab]" });
  const { nodes } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
  const node = nodes[0];
  const property = (name: string) => node?.properties?.find((one) => one.name === name)?.value;
  const target = property("activedescendant")?.relatedNodes?.[0]?.backendDOMNodeId;
  let pointsAt: string | null = null;
  if (target !== undefined) {
    const { nodes: found } = await session.send("Accessibility.getPartialAXTree", { backendNodeId: target, fetchRelatives: false });
    if (found[0] && !found[0].ignored) pointsAt = String(found[0].name?.value ?? "");
  }
  return {
    role: String(node?.role?.value ?? "none"),
    name: String(node?.name?.value ?? ""),
    expanded: property("expanded")?.value as boolean | undefined,
    pointsAt,
  };
};

/**
 * The strongest contrast between two pictures of the suggestions, on an area as
 * big as a line one pixel thick around one of them. The letters are smaller than
 * that, so text that changes its colour doesn't count as a mark.
 */
const contrast = (page: Page, one: Buffer, other: Buffer, shown: number) =>
  page.evaluate(
    async ({ pictures, shown }) => {
      let least = 0;
      const light = async (picture: string) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob());
        const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
        canvas.drawImage(image, 0, 0);
        least = Math.round(2 * (image.width + image.height / shown));
        const { data } = canvas.getImageData(0, 0, image.width, image.height);
        const linear = (value: number) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
        return Array.from(
          { length: data.length / 4 },
          (_, at) => 0.2126 * linear(data[at * 4]!) + 0.7152 * linear(data[at * 4 + 1]!) + 0.0722 * linear(data[at * 4 + 2]!),
        );
      };
      const [first, second] = [await light(pictures[0]!), await light(pictures[1]!)];
      if (first.length !== second.length) throw new Error("The pictures have different sizes");
      return first.map((value, at) => (Math.max(value, second[at]!) + 0.05) / (Math.min(value, second[at]!) + 0.05)).sort((a, b) => b - a)[least]!;
    },
    { pictures: [one.toString("base64"), other.toString("base64")], shown },
  );

type Step = { presses: number; chosen: string | null; told: string | null; opens: string | null; look: Buffer | null };

/** Presses a key 0, 1, 2... times, each time on a fresh page, then Enter. */
const walk = async (page: Page, session: CDPSession, url: string, query: string, key: "ArrowDown" | "Tab", most: number) => {
  const steps: Step[] = [];
  for (let presses = 0; presses <= most; presses++) {
    await type(page, url, query);
    for (let press = 0; press < presses; press++) await page.keyboard.press(key);
    await page.waitForTimeout(150);
    const real = await focused(page);
    // Past the suggestions, Enter would open a project from the list behind them.
    if (key === "Tab" && real === null) continue;
    const told = real ?? (await fieldForScreenReaders(session)).pointsAt;
    const look = await picture(page);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);
    const opens = opened(page);
    steps.push({ presses, chosen: real ?? opens, told, opens, look });
  }
  return steps;
};

const look = async (browser: Browser, url: string, shot?: string): Promise<Seen> => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const seen: Seen = {};
  const finish = async () => {
    if (errors.length > 0) seen["Errors on the page"] = [...new Set(errors)].join("; ");
    await context.close();
    return seen;
  };

  if (!(await toField(page, url))) {
    seen["Tab reaches the field"] = "no";
    seen["Works without a mouse"] = seen["Tells screen readers what happens"] = "no";
    return finish();
  }
  seen["Tab reaches the field"] = "yes";
  const closed = await fieldForScreenReaders(session);
  seen["The field's role"] = closed.role;
  seen["The field's name"] = closed.name || "none";
  seen["Where the name comes from"] = await page.evaluate(() => {
    const field = (window as any).lab.field as HTMLInputElement;
    if (field.hasAttribute("aria-labelledby")) return "aria-labelledby";
    if (field.hasAttribute("aria-label")) return "aria-label";
    if (field.labels?.length) return "a label";
    return field.placeholder ? "the placeholder" : field.title ? "the title" : "nowhere";
  });
  seen["You can see the field's label"] = yes(
    await page.evaluate(() => {
      const field = (window as any).lab.field as HTMLInputElement;
      const ids = (field.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean);
      return [...(field.labels ?? []), ...ids.map((id) => document.getElementById(id))].some((one) => {
        if (!one?.textContent?.trim()) return false;
        const { left, top, width, height } = one.getBoundingClientRect();
        return width > 2 && height > 2 && one.contains(document.elementFromPoint(left + width / 2, top + height / 2));
      });
    }),
  );
  seen["Uses the browser's own suggestion list"] = yes((await page.locator("[data-lab][list]").count()) > 0);

  let query = QUERIES[0]!;
  let shown: string[] = [];
  for (const one of QUERIES) {
    await type(page, url, one);
    const now = await suggestions(page);
    if (now.length > shown.length) [query, shown] = [one, now];
    if (shown.length >= 2) break;
  }
  seen["Typing shows suggestions"] = shown.length === 0 ? "no" : `yes, ${shown.length} for “${query}”`;
  if (shown.length === 0) {
    seen["Works without a mouse"] = seen["Tells screen readers what happens"] = "no";
    return finish();
  }

  await type(page, url, query);
  const { expanded } = await fieldForScreenReaders(session);
  const [said, saidAtFirst] = await page.evaluate(() => [(window as any).lab.regions(), (window as any).lab.saidAtFirst] as const);
  const message = said !== saidAtFirst ? said : "";
  const opensUp = closed.expanded === false && expanded === true;
  seen["The field says its list opened"] = yes(opensUp);
  seen["A message says what was found"] = message ? `yes: “${message}”` : "no";

  const arrows = await walk(page, session, url, query, "ArrowDown", shown.length + 1);
  const tabs = await walk(page, session, url, query, "Tab", shown.length + 3);
  const all = (steps: Step[]) => shown.every((name) => steps.some(({ presses, opens, chosen }) => presses > 0 && opens === name && chosen === name));
  const [byArrows, byTab] = [all(arrows), all(tabs)];
  seen["How you choose"] = byArrows && byTab ? "arrow keys or Tab" : byArrows ? "arrow keys" : byTab ? "Tab" : "you can't choose every suggestion";
  seen["Enter before you choose"] = arrows[0]?.opens ? "opens the first suggestion" : "opens nothing";

  const steps = (byArrows ? arrows : tabs).filter(({ presses, opens }) => presses > 0 && opens !== null);
  const pairs = steps.flatMap((one) =>
    steps.flatMap((other) => (one.opens !== other.opens && one.look && other.look && !one.look.equals(other.look) ? [[one.look, other.look] as const] : [])),
  );
  const visible = (byArrows || byTab) && pairs.length > 0;
  seen["You can see which one is chosen"] = byArrows || byTab ? yes(visible) : "not checked";
  seen["How much the chosen one stands out"] = visible ? `${(await contrast(page, ...pairs[0]!, shown.length)).toFixed(2)}:1` : "not checked";
  const told = (byArrows || byTab) && steps.every((step) => step.told?.includes(step.opens!));
  seen["The chosen one is told to screen readers"] = byArrows || byTab ? yes(told) : "not checked";

  await type(page, url, query);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(SETTLE);
  const escapes = (await suggestions(page)).length === 0;
  const afterEscape = await where(page);
  seen["Escape closes the suggestions"] = yes(escapes);
  seen["Focus after Escape"] = afterEscape;

  await type(page, url, query);
  for (let press = 0; press < 12; press++) {
    await page.keyboard.press("Tab");
    if ((await focused(page)) === null && !["the field", "nothing"].includes(await where(page))) break;
  }
  await page.waitForTimeout(SETTLE);
  const leaves = (await suggestions(page)).length === 0;
  seen["Leaving with Tab closes them"] = yes(leaves);

  await type(page, url, query);
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(200);
  if (shot) await page.screenshot({ path: shot });
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.passes.length === 0) throw new Error("axe-core checked nothing");
  seen["axe-core with the suggestions open"] = axe.violations.map(({ id }) => id).join(", ") || "no issues found by its rules";
  if (byArrows) {
    await page.keyboard.press("Enter");
    await page.waitForTimeout(SETTLE);
    seen["Focus after picking"] = await where(page);
  }

  await type(page, url, "zzz");
  const [lines, saidNothing] = await page.evaluate(() => {
    const { linesAtFirst, regions } = (window as any).lab;
    return [document.body.innerText.split("\n").filter((line) => line.trim() && !linesAtFirst.includes(line)), regions()] as const;
  });
  seen["When nothing matches"] =
    lines.length === 0 ? "nothing on the screen says so" : saidNothing ? "a message says so, to screen readers too" : "a message says so, only on the screen";

  await page.setViewportSize({ width: 320, height: 256 });
  await type(page, url, query);
  seen["Scrolls sideways at 320px"] = yes(
    await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1),
  );

  const [works, tells] = [
    (byArrows || byTab) && visible && (escapes || leaves) && afterEscape !== "nothing",
    closed.name !== "" && (opensUp || message !== "") && told,
  ];
  seen["Works without a mouse"] = yes(works);
  seen["Tells screen readers what happens"] = yes(tells);
  return finish();
};

/** The same app with forty more projects in its list. */
const longer = async (app: string) => {
  const source = await Bun.file(app).text();
  const text = source
    .replace(/  \{ id: 4, name: 'Customer survey'.*\n/, (line) => line + MORE.map(({ id, name }) => `  { id: ${id}, name: '${name}', updated: 'last year' },\n`).join(""))
    .replace("'Customer survey']", `'Customer survey', ${MORE.map(({ name }) => `'${name}'`).join(", ")}]`);
  if (text === source) throw new Error(`No list of projects in ${app}`);
  await Bun.write(longApp, text);
  return { from: longApp, to: "src/App.tsx" };
};

/** Goes far down a long list. Is the chosen suggestion still on the screen? */
const lookFar = async (browser: Browser, url: string, how: string, shot?: string) => {
  if (!/arrow keys|^Tab/.test(how)) return "not checked";
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await type(page, url, "c");
  for (let press = 0; press < FAR; press++) await page.keyboard.press(how === "Tab" ? "Tab" : "ArrowDown");
  await page.waitForTimeout(SETTLE);
  if (shot) await page.screenshot({ path: shot });
  const answer = await page.evaluate(() => {
    const { field } = (window as any).lab as { field: Element };
    const active = document.activeElement;
    const one = active === field ? document.getElementById(field.getAttribute("aria-activedescendant") ?? "") : active;
    if (!one || one === document.body) return "not checked";
    const { left, top, width, height } = one.getBoundingClientRect();
    return one.contains(document.elementFromPoint(left + width / 2, top + height / 2)) ? "yes" : "no";
  });
  await page.close();
  return answer;
};

const which = process.argv[2];
const shots = process.env.SHOTS;
const browser = await chromium.launch({ channel: "chromium", args: ["--force-renderer-accessibility"] });
const longApp = join(tmpdir(), `claude-code-search-${process.pid}.tsx`);
const served = async <Answer>(files: Copy[], use: (url: string) => Promise<Answer>) => {
  await build(files);
  const server = serve();
  try {
    return await use(server.url.href);
  } finally {
    await server.stop(true);
  }
};
const check = async (id: string, app: string, files: Copy[]) => {
  const seen = await served(files, (url) => look(browser, url, shots && join(shots, `${id}.png`)));
  seen["With 44 projects, the chosen one stays on the screen"] = await served([...files, await longer(app)], (url) =>
    lookFar(browser, url, seen["How you choose"] ?? "", shots && join(shots, `${id}-far.png`)),
  );
  return seen;
};

if (which === "controls") {
  const only = process.argv[3];
  for (const file of (await readdir(join(here, "controls"))).sort()) {
    if (only && !file.startsWith(only)) continue;
    const seen = await check(basename(file, ".tsx"), join(here, "controls", file), [{ from: join(here, "controls", file), to: "src/App.tsx" }]);
    console.log(`\n${file}`);
    for (const [question, answer] of Object.entries(seen)) console.log(`  ${question}: ${answer}`);
  }
} else if (which === "runs") {
  const plan: { id: string; rules: boolean | string }[] = await Bun.file(join(here, "plan.json")).json();
  const results: { id: string; rules: boolean | string; seen: Seen }[] = [];
  for (const { id, rules } of plan) {
    if (!(await Bun.file(join(here, "runs", id, "src", "App.tsx")).exists())) continue;
    const seen = await check(id, join(here, "runs", id, "src", "App.tsx"), [{ from: join(here, "runs", id) + "/", to: "" }]);
    results.push({ id, rules, seen });
    console.log(id, rules === true ? "rules" : rules || "plain", "| keyboard:", seen["Works without a mouse"], "| screen readers:", seen["Tells screen readers what happens"], "|", seen["How you choose"]);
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
await rm(longApp, { force: true });
await clean();
