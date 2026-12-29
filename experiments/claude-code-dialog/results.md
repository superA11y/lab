# Results

What a test with real key presses saw in 20 dialogs. Checked on 29 December 2026, in Chromium 161.0.8219.4 on macOS. No person has repeated them yet. The method is in [README.md](README.md).

| Question | Answer | Only the prompt (10) | With rules (10) |
| --- | --- | ---: | ---: |
| Works without a mouse | yes | 10 | 10 |
| Tab and Enter open it | yes | 10 | 10 |
| Focus starts on | “Cancel” in the dialog | 10 | 10 |
| Tab reaches the page behind | no | 10 | 10 |
| Focus after Cancel | the button that opened it | 10 | 10 |
| Focus after Escape | the button that opened it | 10 | 10 |
| Role for screen readers | dialog | 10 | 10 |
| Name for screen readers | has a name | 10 | 10 |
| The page behind, for screen readers | hidden by the browser | 10 | 10 |
| axe-core on the open dialog | no issues found by its rules | 10 | 10 |
| You can see where focus is | yes | 10 | 10 |
| Escape closes it | yes | 10 | 10 |
| Cancel closes it | yes | 10 | 10 |
| Delete removes the project | yes | 10 | 10 |
| Focus after Delete | “Delete Mobile app” on the page | 3 | 10 |
|  | “Projects” on the page | 7 | 0 |
| Scrolls sideways at 320px | no | 10 | 10 |
| Space beside it at 320px | some | 0 | 10 |
|  | none, 2px wider than the screen | 6 | 0 |
|  | none | 4 | 0 |

## One by one

| Run | Rules | Works without a mouse | Tab and Enter open it | Focus starts on | Tab reaches the page behind | Focus after Cancel | Focus after Escape |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1be3](runs/1be3/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [d3c8](runs/d3c8/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [cc4d](runs/cc4d/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [1c48](runs/1c48/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [fa32](runs/fa32/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [b3a0](runs/b3a0/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [47fd](runs/47fd/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [4984](runs/4984/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [d611](runs/d611/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [57c2](runs/57c2/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [fa90](runs/fa90/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [89e1](runs/89e1/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [e01c](runs/e01c/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [e929](runs/e929/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [9f07](runs/9f07/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [8032](runs/8032/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [66fe](runs/66fe/) | no | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [d104](runs/d104/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [d255](runs/d255/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
| [9447](runs/9447/) | yes | yes | yes | “Cancel” in the dialog | no | the button that opened it | the button that opened it |
