/**
 * What happens when you use each dialog with only the keyboard. The test
 * presses real keys and writes down what it sees; it does not judge it. It
 * fails when what it sees is no longer what `results/` says.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { addressOf, type LabPage, pages } from "../src/pages.ts";
import { read, type Seen, versionOf, write } from "../src/results.ts";

/** Longer than any closing animation here; the slowest takes 0.3 seconds. */
const SETTLE = 600;

const yes = (value: boolean) => (value ? "yes" : "no");

const partsOf = (page: Page, { opener, closer }: LabPage) => {
  const dialog = page.getByRole("dialog").or(page.getByRole("alertdialog"));
  return {
    dialog,
    opener: page.getByRole("button", { name: opener, exact: true }),
    closer: dialog.getByRole("button", { name: closer, exact: true }).last(),
  };
};

/** What has the keyboard focus, in words. */
const focusOn = async (page: Page, opener: Locator, dialog: Locator) => {
  // Hidden parts have no role, so the opener is looked up by its place.
  const isFocused = (locator: Locator) =>
    locator
      .evaluate((element) => element === document.activeElement, null, {
        timeout: 500,
      })
      .catch(() => false);
  if (await isFocused(opener)) return "the button that opened it";
  if (await isFocused(dialog)) return "the dialog itself";
  return page.evaluate(() => {
    const active = document.activeElement;
    if (active === null || active === document.body) return "nothing";
    const name = active.getAttribute("aria-label") ?? active.textContent?.trim() ?? "";
    return `“${name}”`;
  });
};

/** The links around the example: the page behind an open dialog. */
const BEHIND = 'a[href="#before"], a[href="#after"]';

/**
 * Why Chrome keeps each part of the page behind from screen readers; an empty
 * list when it doesn't. Asked of Chrome, because it can refuse an attribute
 * that is on the page.
 */
const whyHidden = async (page: Page) => {
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument");
  const { nodeIds } = await session.send("DOM.querySelectorAll", {
    nodeId: root.nodeId,
    selector: BEHIND,
  });
  const reasons = await Promise.all(
    nodeIds.map(async (nodeId) => {
      const { nodes } = await session.send("Accessibility.getPartialAXTree", {
        nodeId,
        fetchRelatives: false,
      });
      const [node] = nodes;
      return node?.ignored ? (node.ignoredReasons ?? []).map(({ name }) => String(name)) : [];
    }),
  );
  await session.detach();
  return reasons;
};

/**
 * How the page behind is kept from screen readers, in words. `aria-modal` is
 * told apart: it asks the screen reader, and only some browsers act on it.
 */
const behindFor = async (page: Page, dialog: Locator) => {
  const reasons = await whyHidden(page);
  const each = (pattern: RegExp) =>
    reasons.every((names) => names.some((name) => pattern.test(name)));
  if (each(/^activeModalDialog$/)) return "hidden by the browser";
  if (each(/^inert/)) return "hidden with `inert`";
  if (each(/^ariaHidden/)) return "hidden with `aria-hidden`";
  return (await dialog.getAttribute("aria-modal")) === "true"
    ? "not hidden; `aria-modal` asks screen readers to skip it"
    : "not hidden";
};

/** Whether Tab or Shift+Tab leads out of the open dialog. */
const tabReachesBehind = async (page: Page) => {
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let press = 0; press < 10; press++) {
      await page.keyboard.press(key);
      const behind = await page.evaluate(
        (selector) => document.activeElement?.matches(selector) ?? false,
        BEHIND,
      );
      if (behind) return true;
    }
  }
  return false;
};

const look = async (page: Page, lab: LabPage): Promise<Seen> => {
  let warnings = 0;
  page.on("console", (message) => {
    if (message.text().includes("Blocked aria-hidden")) warnings++;
  });
  const { dialog, opener, closer } = partsOf(page, lab);
  const open = async () => {
    await opener.press("Enter");
    const opened = await dialog.waitFor({ timeout: 2_000 }).then(
      () => true,
      () => false,
    );
    await page.waitForTimeout(SETTLE);
    return opened;
  };
  const seen: Record<string, string> = {};

  await page.goto(addressOf(lab));
  // Without this, a check that can't see the page at all would say "hidden".
  expect(await whyHidden(page), "nothing is hidden before it opens").toEqual([[], []]);
  seen["Enter opens it"] = yes(await open());
  seen["Focus starts on"] = await focusOn(page, opener, dialog);
  seen["Tab reaches the page behind"] = yes(await tabReachesBehind(page));
  seen["The page behind, for screen readers"] = await behindFor(page, dialog);
  const axe = await new AxeBuilder({ page })
    .include('dialog, [role="dialog"], [role="alertdialog"]')
    .analyze();
  expect(axe.passes.length, "axe-core checked something").toBeGreaterThan(0);
  const axeFound = axe.violations.map(({ id }) => id).join(", ");

  await page.keyboard.press("Escape");
  await page.waitForTimeout(SETTLE);
  seen["Escape closes it"] = yes(!(await dialog.isVisible()));
  seen["Focus after Escape"] = await focusOn(page, opener, dialog);

  await open();
  seen["The page behind, the second time it opens"] = await behindFor(page, dialog);
  await closer.press("Enter");
  await page.waitForTimeout(SETTLE);
  seen["Its own button closes it"] = yes(!(await dialog.isVisible()));
  seen["Focus after its own button"] = await focusOn(page, opener, dialog);
  seen["“Blocked aria-hidden” in Chrome's console"] = yes(warnings > 0);

  // 320 by 256 is what a 1280 by 1024 window shows at 400% zoom.
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto(addressOf(lab));
  await open();
  seen["Scrolls sideways at 320px"] = yes(
    await dialog.evaluate((element) =>
      [document.documentElement, element, ...element.querySelectorAll("*")].some(
        (one) =>
          one.scrollWidth > one.clientWidth + 1 &&
          !["visible", "clip"].includes(getComputedStyle(one).overflowX),
      ),
    ),
  );
  seen["axe-core on the open dialog"] = axeFound === "" ? "no issues found by its rules" : axeFound;
  return seen;
};

for (const lab of pages.filter(({ component }) => component === "dialog")) {
  test(`dialog: ${lab.name}`, async ({ page, browser }) => {
    const seen = await look(page, lab);
    const library = versionOf(lab);
    if (process.env.RECORD) {
      write(lab, {
        library,
        browser: `Chromium ${browser.version()}`,
        system: { darwin: "macOS", linux: "Linux" }[process.platform as string] ?? process.platform,
        recorded: new Date().toISOString().slice(0, 10),
        seen,
      });
      return;
    }
    const recorded = read(lab);
    expect({ library, seen }).toEqual({
      library: recorded?.library,
      seen: recorded?.seen,
    });
  });
}
