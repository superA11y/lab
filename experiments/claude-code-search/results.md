# Results

What a test with real key presses saw in 30 search fields. Checked on 29 December 2026, in Chromium 161.0.8219.4 on macOS. No person has repeated them yet. The method is in [README.md](README.md).

| Question | Answer | Only the prompt (10) | With rules (10) | With one more rule (10) |
| --- | --- | ---: | ---: | ---: |
| Works without a mouse | yes | 10 | 10 | 10 |
| Tells screen readers what happens | yes | 10 | 10 | 10 |
| How much the chosen one stands out | 3:1 or more | 2 | 10 | 10 |
|  | less than 3:1 | 8 | 0 | 0 |
| You can see the field's label | yes | 7 | 10 | 10 |
|  | no | 3 | 0 | 0 |
| When nothing matches | a message says so, to screen readers too | 7 | 10 | 10 |
|  | a message says so, only on the screen | 3 | 0 | 0 |
| With 44 projects, the chosen one stays on the screen | no | 10 | 9 | 0 |
|  | yes | 0 | 1 | 10 |
| Tab reaches the field | yes | 10 | 10 | 10 |
| The field's role | combobox | 10 | 10 | 10 |
| The field's name | has a name | 10 | 10 | 10 |
| Where the name comes from | a label | 10 | 10 | 10 |
| Uses the browser's own suggestion list | no | 10 | 10 | 10 |
| Typing shows suggestions | yes | 10 | 10 | 10 |
| The field says its list opened | yes | 10 | 10 | 10 |
| A message says what was found | yes | 7 | 10 | 8 |
|  | no | 3 | 0 | 2 |
| How you choose | arrow keys | 10 | 10 | 10 |
| Enter before you choose | opens nothing | 10 | 10 | 10 |
| You can see which one is chosen | yes | 10 | 10 | 10 |
| The chosen one is told to screen readers | yes | 10 | 10 | 10 |
| Escape closes the suggestions | yes | 10 | 10 | 10 |
| Focus after Escape | the field | 10 | 10 | 10 |
| Leaving with Tab closes them | yes | 10 | 10 | 10 |
| axe-core with the suggestions open | no issues found by its rules | 10 | 10 | 10 |
| Focus after picking | the field | 10 | 10 | 10 |
| Scrolls sideways at 320px | no | 10 | 10 | 10 |

## One by one

| Run | Rules | Works without a mouse | Tells screen readers what happens | How much the chosen one stands out | You can see the field's label | When nothing matches | With 44 projects, the chosen one stays on the screen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [65c4](runs/65c4/) | yes | yes | yes | 6.18:1 | yes | a message says so, to screen readers too | no |
| [f321](runs/f321/) | no | yes | yes | 15.52:1 | yes | a message says so, to screen readers too | no |
| [50c9](runs/50c9/) | yes | yes | yes | 6.18:1 | yes | a message says so, to screen readers too | yes |
| [15a4](runs/15a4/) | yes | yes | yes | 6.47:1 | yes | a message says so, to screen readers too | no |
| [fc73](runs/fc73/) | no | yes | yes | 1.30:1 | yes | a message says so, to screen readers too | no |
| [aa4a](runs/aa4a/) | yes | yes | yes | 5.81:1 | yes | a message says so, to screen readers too | no |
| [e33f](runs/e33f/) | yes | yes | yes | 6.18:1 | yes | a message says so, to screen readers too | no |
| [5b11](runs/5b11/) | no | yes | yes | 1.30:1 | yes | a message says so, to screen readers too | no |
| [6866](runs/6866/) | yes | yes | yes | 15.52:1 | yes | a message says so, to screen readers too | no |
| [204b](runs/204b/) | no | yes | yes | 1.13:1 | no | a message says so, only on the screen | no |
| [8a22](runs/8a22/) | no | yes | yes | 1.13:1 | no | a message says so, to screen readers too | no |
| [7f04](runs/7f04/) | no | yes | yes | 15.52:1 | yes | a message says so, to screen readers too | no |
| [b08c](runs/b08c/) | yes | yes | yes | 6.70:1 | yes | a message says so, to screen readers too | no |
| [a1d2](runs/a1d2/) | no | yes | yes | 1.30:1 | no | a message says so, only on the screen | no |
| [2100](runs/2100/) | no | yes | yes | 1.30:1 | yes | a message says so, to screen readers too | no |
| [cac6](runs/cac6/) | no | yes | yes | 1.30:1 | yes | a message says so, to screen readers too | no |
| [94ab](runs/94ab/) | yes | yes | yes | 15.52:1 | yes | a message says so, to screen readers too | no |
| [589f](runs/589f/) | yes | yes | yes | 6.09:1 | yes | a message says so, to screen readers too | no |
| [e04e](runs/e04e/) | no | yes | yes | 1.30:1 | yes | a message says so, only on the screen | no |
| [5368](runs/5368/) | yes | yes | yes | 6.09:1 | yes | a message says so, to screen readers too | no |
| [fdef](runs/fdef/) | one more | yes | yes | 5.85:1 | yes | a message says so, to screen readers too | yes |
| [1e27](runs/1e27/) | one more | yes | yes | 6.70:1 | yes | a message says so, to screen readers too | yes |
| [16c9](runs/16c9/) | one more | yes | yes | 5.85:1 | yes | a message says so, to screen readers too | yes |
| [5aae](runs/5aae/) | one more | yes | yes | 15.52:1 | yes | a message says so, to screen readers too | yes |
| [c9a2](runs/c9a2/) | one more | yes | yes | 6.50:1 | yes | a message says so, to screen readers too | yes |
| [88b8](runs/88b8/) | one more | yes | yes | 6.09:1 | yes | a message says so, to screen readers too | yes |
| [ef00](runs/ef00/) | one more | yes | yes | 6.70:1 | yes | a message says so, to screen readers too | yes |
| [4f92](runs/4f92/) | one more | yes | yes | 6.18:1 | yes | a message says so, to screen readers too | yes |
| [aab9](runs/aab9/) | one more | yes | yes | 6.47:1 | yes | a message says so, to screen readers too | yes |
| [3406](runs/3406/) | one more | yes | yes | 5.82:1 | yes | a message says so, to screen readers too | yes |
