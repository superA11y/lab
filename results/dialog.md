# Dialog

What a test with real key presses saw on each library's own documented example.
One example each, in one browser: this is not a ranking, and it does not say
whether a library meets any standard.

|  | The browser's dialog element | Bootstrap 5.3.9 | MUI 9.6.0 |
| --- | --- | --- | --- |
| Enter opens it | yes | yes | yes |
| Focus starts on | “Close” | the dialog itself | “Disagree” |
| Tab reaches the page behind | no | no | no |
| The page behind, for screen readers | hidden by the browser | not hidden; `aria-modal` asks screen readers to skip it | hidden with `aria-hidden` |
| Escape closes it | yes | yes | yes |
| Focus after Escape | the button that opened it | the button that opened it | the button that opened it |
| The page behind, the second time it opens | hidden by the browser | not hidden; `aria-modal` asks screen readers to skip it | not hidden; `aria-modal` asks screen readers to skip it |
| Its own button closes it | yes | yes | yes |
| Focus after its own button | the button that opened it | the button that opened it | the button that opened it |
| “Blocked aria-hidden” in Chrome's console | no | no | yes |
| Scrolls sideways at 320px | no | no | no |
| axe-core on the open dialog | no issues found by its rules | no issues found by its rules | no issues found by its rules |

## The pages

### The browser's dialog element

- **Example:** [MDN, “Creating a modal dialog”](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#creating_a_modal_dialog) (CC0), unchanged.
- **Recorded:** 28 December 2026, in Chromium 161.0.8219.4 on macOS.
- **Repeated by hand:** not yet.

### Bootstrap 5.3.9

- **Example:** [Bootstrap's docs, “Live demo”](https://getbootstrap.com/docs/5.3/components/modal/#live-demo) (CC BY 3.0), unchanged.
- **Recorded:** 28 December 2026, in Chromium 161.0.8219.4 on macOS.
- **Repeated by hand:** not yet.
- Chrome 159 prints the “Blocked aria-hidden” warning on this page. Chromium 161 does not. Both tried on 28 December 2026.
- Version 6 will use the browser's dialog element, the Bootstrap team said when it [closed the issue about the warning](https://github.com/twbs/bootstrap/issues/41005).

### MUI 9.6.0

- **Example:** [MUI's docs, “Alerts”](https://mui.com/material-ui/react-dialog/#alerts) (MIT), unchanged.
- **Recorded:** 28 December 2026, in Chromium 161.0.8219.4 on macOS.
- **Repeated by hand:** not yet.
- The [issue about the warning](https://github.com/mui/material-ui/issues/43106) is open. A maintainer's workaround there is `closeAfterTransition={false}`.
