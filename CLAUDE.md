# SuperA11y component lab

Public test pages for popular UI components, used with only a keyboard. Each
page is a library's documented example, unchanged. Each test presses real keys
and records what happened in `results/`. Everything here is public, the commit
history too.

Bun + TypeScript + Playwright. Use `bun`, not npm.

## Commands

```bash
bun run test       # compares what happens now with results/; fails when they differ
bun run record     # runs the tests and writes results/ again
bun run sources    # checks that every copied example equals the documentation
bun run typecheck
bun run start      # the pages, at http://127.0.0.1:4700
bun run watch      # the tests in a visible window: ask first, it takes over the screen
CHANNEL=chrome bun run test   # the same in the Chrome installed on this computer
```

## Map

| Path                            | Holds                                                             |
| ------------------------------- | ----------------------------------------------------------------- |
| `src/pages.ts`                  | The list of pages. The server, the tests and the results read it. |
| `pages/<component>/<id>/`       | The copied example, and `main.tsx` to mount a React one           |
| `tests/<component>.spec.ts`     | One test per component, with the same steps for every library     |
| `results/<component>/<id>.json` | What was recorded. Only `bun run record` writes it.               |
| `results/<component>.md`        | The table for people. Generated: never edit it.                   |

## Rules

- **Record, don't judge.** A result says what happened in plain words ("Focus
  after Escape: nothing"). It never says pass, fail, broken or bug.
- **The example stays as documented.** Copy it character for character at the
  tag of the version in `package.json`. Don't fix, tidy or format it, even
  where it has a problem: that is what we measure. If it can't run unchanged,
  say what differs in `changed`.
- **The same steps for every library.** No extra step, wait or exception for
  one of them. If the steps don't fit, change them for all and record again.
- **Real keys.** Open and close with `press`, never `click()` or
  `dispatchEvent`.
- **Ask the browser, not the markup.** An attribute can be on the page and be
  refused, as Chrome does with `aria-hidden`.
- **Check the check.** Every observation needs proof that it can give the
  opposite answer: before the dialog opens, nothing may be hidden. An early
  version looked for MUI's button by name, never found it because CSS turns the
  name into capitals, and reported the page behind as hidden.
- **Only a person fills in `repeatedByHand`,** after doing it with their own
  hands. Never write it for them.
- **No ranking, no score, no "best".** Never "compliant", "accessible", "passes
  WCAG" or "100%". When axe-core finds nothing: "no issues found by its rules".
- **Maintainers hear it first.** Before something new about a library is pushed,
  the owner tells its maintainers and waits 14 days. If they have a public issue
  about it, a comment there is enough. Until then keep it out of every commit.
- **Public tools only.** Playwright, axe-core and the browser. Nothing from
  SuperA11y's own engine or rules.
- **Exact versions** in `package.json`, no ranges.
- Commit, push, open issues or write to maintainers only when the owner asks.

## Add a page

1. Pick one documented example with a button that opens it and one that closes
   it. Read it at the tag of the version you pin, never from memory.
2. `bun add --exact <library>`, then copy the example into
   `pages/<component>/<id>/`. A React example keeps its file name; `main.tsx`
   only mounts it.
3. Add it to `src/pages.ts`: the example's address, its raw file at that tag,
   its licence and the names of the two buttons. Add its licence notice to
   `pages/THIRD-PARTY.md`. If the licence doesn't allow a copy, stop and say so.
4. `bun run sources`: every file must say "unchanged".
5. `bun run record`, then read every line of the new result and look at the
   page. When something surprises you, find out why before you believe it, then
   fix the test or keep the result.
6. `bun run test` twice. A result that changes between runs is not a result yet.
7. Tell the owner what to repeat by hand, key by key.

## Add a component

Give it a test file of its own and add its name to `component` in
`src/pages.ts`. Take the questions from its pattern in the
[ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/),
write each one so that its answer is a fact, and start with a page where you
know the answers: the browser's own element, when there is one.

## Upgrade a library or Playwright

1. Change the exact version, and the tag in `source.raw`. `bun run sources`, and
   copy the example again if the documentation changed.
2. `bun run test` and read what differs. Record only when you know why.
3. Put what changed in the page's `notes`, with the date and both versions.

## Writing

Short, plain sentences in sentence case. No em dashes, exclamation marks or
hype. Say what was not tested.

## Done means

`bun run typecheck`, `bun run sources` and `bun run test` pass, `results/` is up
to date, and your reply says which results no person has repeated yet.
