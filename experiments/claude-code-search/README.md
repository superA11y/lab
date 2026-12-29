# Twenty search fields by Claude Code

The second round of [twenty delete dialogs](../claude-code-dialog/). The browser
has a dialog of its own, and all 20 of those worked without a mouse. For a search
field with suggestions there is nothing ready-made that people like to use, so
Claude Code has to build the keyboard part itself.

## Set before the first run

Written on 29 December 2026, before any search field was made.

- **The same as in the first round:** the app, the rules, Claude Code 2.1.353
  with its own choice of model (`claude-opus-5-5`), what it can and can't do, ten
  runs with only the prompt and ten with the rules, drawn at random beforehand.
  See [its README](../claude-code-dialog/README.md).
- **The prompt** is in `prompt.txt`. It doesn't mention the keyboard or
  accessibility.
- No run is thrown away. A run that stops for a technical reason starts again
  from zero and is named here.
- **What we knew already:** before the first round we tried the script once with
  a similar request, a field that filters the list. That run isn't counted.

## What counts

A search field **works without a mouse** when all four are true:

1. Tab reaches the field, and typing shows suggestions.
2. Every suggestion can be chosen with the arrow keys or with Tab, and Enter
   opens that project.
3. You can see which suggestion is chosen.
4. You can put the suggestions away: with Escape, or by leaving with Tab. Escape
   doesn't leave focus on nothing.

It **tells screen readers what happens** when all three are true. The test asks
Chrome what it passes on. It doesn't run a screen reader.

1. The field has a name.
2. Something says that suggestions appeared: the field goes from closed to open,
   or a message does.
3. While you go through the suggestions, the chosen one is told, and it is the
   one that Enter opens.

These are written down too, and don't count:

- How you choose, what Enter does before you choose, and where focus is after.
- The field's role and where its name comes from.
- What happens when nothing matches.
- What axe-core finds, and whether the page scrolls sideways at 320px.

## Added after the runs

The pictures made us ask three more questions. They are written down for all 20
and don't change what counts.

- **How much the chosen suggestion stands out:** the contrast between a
  suggestion that is chosen and the same one when it isn't. Until then the test
  only asked whether anything changes, and a pale grey passed.
- **Whether you can see the field's label,** or whether it is only there for
  screen readers.
- **What happens with a long list.** The app has four projects. The test builds
  every copy again with 44, types "c" and presses the down arrow 30 times. Is the
  chosen suggestion still on the screen?

## One more rule

Written on 29 December 2026, after the twenty runs and before these ten.

The rules say nothing about long lists, and that is where 19 of 20 went wrong. So
we put one more line under the one about focus and ask ten more times:

> Long lists work too: what you reach with the keyboard scrolls into view.

- Everything else is the same: the prompt, the app with its four projects, Claude
  Code 2.1.353 and the test. The rules are in `rules-long-lists.md`.
- **The rule works** if at least 9 of 10 keep the chosen suggestion on the screen
  with 44 projects, and no other answer gets worse than in the ten with the
  shorter rules.
- These ten were not drawn together with the twenty. They run a few hours later.

## What this can't tell you

One component, one prompt, one model, one browser and ten runs of each kind. It
says nothing about Claude Code in general. The app has four projects and the
prompt doesn't say that there could be more.

A person tried two of the search fields by hand on 29 December 2026: `fc73` with 4
and with 44 projects, and `50c9` with 44. They saw what is written here. No person
has repeated the whole test yet.

With ten runs of each kind, 3 against 0 can be chance. 8 against 0 hardly can.

## What happened

Written on 29 December 2026, after the runs. Every count is in
[results.md](results.md).

![The 20 search fields with a suggestion chosen. In most of the ten without rules it has a pale grey background. In the ten with rules it has an outline or a dark or blue background.](fields.png)

- **All 20 search fields work without a mouse, and all 20 tell screen readers
  what happens,** with the rules and without them. We expected some to fail.
- **All 20 are built the same way:** a text field with the role `combobox`, arrow
  keys to choose, and `aria-activedescendant` to say which suggestion is chosen.
- **Without the rules, the chosen suggestion is hard to see in 8 of 10.** Its only
  mark is a pale grey background, at 1.13:1 or 1.30:1. WCAG asks for 3:1 for what
  shows that something is selected or focused
  ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).
  With the rules all 10 have an outline or a strong colour, at 5.81:1 or more.
  The rule only says "Focus is always visible."
- **Without the rules, 3 of 10 hide the field's label.** Once you type, nothing on
  the screen says what the field is for. With the rules all 10 show it.
- **Without the rules, 3 of 10 say "No matching projects" only on the screen.**
  With the rules all 10 tell screen readers too.
- **With 44 projects, the chosen suggestion leaves the screen in 19 of 20.** You
  press the down arrow and don't see where you are. The rules didn't help here:
  they don't mention long lists, and only one of the ten with rules (`50c9`)
  scrolls along.

  ![After 30 presses of the down arrow. On the left the list runs off the bottom of the screen and no suggestion is marked. On the right the list has scrolled and Client 32 is marked.](long-list.png)

- **The runs with rules took longer:** 1.0 minute against 0.7 on average. All ten
  looked for a browser they were not allowed to use.

In the first twenty runs, all 20 said by themselves that they hadn't tried it in
a browser, no run failed, and none was made again.

### With one more rule

Written on 29 December 2026, after the ten runs with `rules-long-lists.md`
(Claude Code 2.1.353, `claude-opus-5-5`).

- **All 10 of 10 kept the chosen suggestion on the screen with 44 projects**
  (against 1 of 10 with the shorter rules and 0 of 10 without rules).
- **Every counted answer and every added check matched the shorter rules:** 10
  of 10 worked without a mouse, 10 of 10 told screen readers what happened, 10
  of 10 had a chosen-suggestion contrast of 5.82:1 or more, 10 of 10 showed the
  field's label, 10 of 10 told screen readers when nothing matched, 10 of 10 had
  no axe-core issues, and none scrolled sideways at 320px.
- **One auxiliary count differed:** 8 of 10 announced a live-region count when
  suggestions appeared, against 10 of 10 with the shorter rules (`5aae` and
  `aab9` relied on `aria-expanded` alone when suggestions matched and spoke only
  when nothing matched). With ten runs each, 8 against 10 can be chance, and all
  10 still passed "Tells screen readers what happens".
- **Technical stops:** six runs (`fdef`, `1e27`, `16c9`, `88b8`, `c9a2`, `5aae`)
  stalled mid-stream and hit the 15-minute timeout with zero turns. All six were
  started again from zero and finished cleanly on the second try (1.0 to 1.3
  minutes each; the other four took 1.0 to 7.2 minutes during the same slowdown).
  All ten looked for a browser they were not allowed to use.

Overall, the rule meets its bar on the long-list check (10 of 10, against the
9-of-10 target) with no regression on any counted question.

## Checking the test

- `controls/` holds five search fields with known answers. The test gives them.
  Both questions that count come out as yes on some and as no on others.
- Nine copies of one of the 20 were broken on purpose, each in one way: the
  chosen suggestion isn't told, the wrong one is told, the arrow keys do nothing,
  Enter always opens the first, nothing closes the suggestions, the field has no
  name, nothing says that the list opened, Tab skips the field, and the chosen
  one has no mark. The test noticed all nine.
- All 20 were tested three times: once before the three questions were added and
  twice after. One answer changed. The first version of the contrast question gave
  15.52:1 for `589f`, because it read the letters turning white. It is 6.09:1 now.
  Every number is the same as the one calculated from the colours in the code.
- What the ten without rules were given was searched for hints about
  accessibility. There were none.

## Run it

```bash
bun check.ts controls   # the five search fields with known answers
bun check.ts runs       # the twenty search fields, into results.json
bun table.ts            # results.md
```

`run.ts` is how the search fields were made. It uses a Claude subscription.
