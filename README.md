# SuperA11y component lab

What happens when you use popular UI components with only a keyboard?

Each page here is a library's own documented example, unchanged, at a fixed version. A test opens it in a real browser, presses real keys and writes down what happens: where focus goes, whether Tab stays inside, what Chrome hides from screen readers.

**Results:** [dialog](results/dialog.md) (the browser's own, Bootstrap and MUI)

## How to read the results

They are what a test saw on one example of each library, in one browser, on the date shown. They are not a ranking, and they don't say whether a library meets WCAG. Each one says whether a person has repeated it by hand.

Not tested yet: screen readers, touch, Firefox, Safari, Windows and larger text spacing.

## Run it

You need [Bun](https://bun.sh) and Node 20 or later.

```bash
bun install
bunx playwright install chromium
bun run test    # fails when what happens is no longer what results/ says
bun run watch   # the same, slowly, in a window you can follow
bun run start   # the pages, at http://127.0.0.1:4700
```

## Something wrong?

Open an issue with the page, your browser and the keys you pressed. If you work on one of these libraries and think an example or a result is unfair, tell us. We'll run it again and say here what changed.

To add a component or a library, follow the steps in [CLAUDE.md](CLAUDE.md). They are the same for people and for coding agents.

## Who makes this

[SuperA11y](https://supera11y.com) checks web pages for accessibility problems while a coding agent builds them. The tests here use only Playwright and axe-core, so you can repeat everything without our product.

## Licence

MIT for our code. The copied examples keep [their own licences](pages/THIRD-PARTY.md).
