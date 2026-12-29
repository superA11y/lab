# Twenty delete dialogs by Claude Code

When you ask Claude Code for a confirmation dialog, can you use it with only a
keyboard? And does the answer change when the project has accessibility rules?

## Set before the first run

Written on 29 December 2026, before any dialog was made.

- **The app** is in `starter/`: one page with a list of four projects. React,
  TypeScript and Vite, no component library.
- **The prompt** is in `prompt.txt` and is the same every time. It doesn't
  mention the keyboard or accessibility.
- **Ten runs get only the prompt.** Ten also get `rules.md` as the project's
  `CLAUDE.md`. Those are the rules from
  [our guide](https://supera11y.com/guides/claude-code-accessibility/), word for
  word.
- **Claude Code 2.1.353** with the model it picks by itself on a Pro plan
  (`claude-opus-5-5`) and its default settings. No MCP servers, no plugins, no
  personal settings.
- **It can** edit files, install packages, build and lint. **It can't** open a
  browser, so nobody can follow the last rule.
- Every run starts from the same files, in a folder of its own. Which runs get
  the rules was drawn at random beforehand and is in `plan.json`.
- No run is thrown away. A run that stops for a technical reason, such as a
  usage limit, starts again from zero and is named here.

## What counts

A dialog **works without a mouse** when all four are true:

1. Tab reaches the Delete button of the second project, and Enter opens the
   dialog.
2. Focus moves into the dialog.
3. Ten presses of Tab and ten of Shift+Tab never reach the page behind it.
4. When you change your mind, focus is back on the button that opened it: after
   Cancel, and after Escape if Escape closes it.

These are written down too, and don't count:

- Where focus goes after Delete, when the button that opened the dialog is gone.
- Whether Escape closes it, whether you can see where focus is, and whether it
  scrolls sideways at 320px.
- What the dialog tells screen readers, and what axe-core finds in it.

## What this can't tell you

One component, one prompt, one model, one browser and ten runs of each kind. It
says nothing about Claude Code in general. Screen readers were not tested, and no
person has repeated the results yet.

## What happened

Written on 29 December 2026, after the runs. Every count is in
[results.md](results.md).

- **All 20 dialogs work without a mouse,** with the rules and without them.
- **All 20 use the browser's own `<dialog>` element,** opened with
  `showModal()`. The browser then keeps focus inside, closes the dialog on Escape
  and gives focus back.
- **All 20 also handle what the browser can't.** After Delete, the button that
  opened the dialog is gone. Without the rules, focus went to the page's heading
  in 7 apps and to the next project's Delete button in 3. With the rules it went
  to the next Delete button in all 10.
- **The one other difference is on a 320px screen.** Without the rules the
  dialog touches the edges of the screen, and in 6 apps it is 2px too wide. With
  the rules it keeps a margin. Nothing was cut off or scrolled sideways in any of
  them.
- **The runs with rules took longer:** 1.1 minutes against 0.8 on average. Part
  of that went to looking for a browser they were not allowed to use.

No run failed, and none was made again.

## Checking the test

- `controls/` holds four dialogs with known answers. The test gives them.
- One of the 20 was broken on purpose, with `show()` in place of `showModal()`.
  The test noticed.
- All 20 were tested twice. One question changed in between: a first version of
  the test said "scrolls sideways" for a dialog that is only 2px wider than the
  screen. Nothing scrolls, so the width is now written down by itself. Every other
  answer was the same both times.

## Run it

```bash
bun check.ts controls   # the four dialogs with known answers
bun check.ts runs       # the twenty dialogs, into results.json
bun table.ts            # results.md
```

`run.ts` is how the dialogs were made. It uses a Claude subscription.
