/**
 * Every test page: which documented example it copies, from where, and what
 * the test presses. The server, the tests and the results all read this list.
 */
export type LabPage = {
  readonly component: "dialog";
  /** Its folder under `pages/<component>/`, and its address. */
  readonly id: string;
  readonly name: string;
  /** The package whose version the results are for. Null: part of the browser. */
  readonly library: string | null;
  /** The example as its readers find it, and the same text at a fixed version. */
  readonly source: {
    readonly title: string;
    readonly url: string;
    readonly raw: string;
    readonly licence: string;
  };
  /** The copied files. `bun run sources` checks them against `source.raw`. */
  readonly example: ReadonlyArray<string>;
  /** What differs from the documented example. Null, and it should stay so. */
  readonly changed: string | null;
  /** What the example needs around it, loaded as its documentation says. */
  readonly styles: ReadonlyArray<string>;
  readonly scripts: ReadonlyArray<string>;
  /** What a reader of the results should know, in Markdown, with its source. */
  readonly notes: ReadonlyArray<string>;
  /** The buttons the test presses, by their names. */
  readonly opener: string;
  readonly closer: string;
};

const mdn = "7cabe7010a0ccfcf587ddac1571963eba102090d";

export const pages: ReadonlyArray<LabPage> = [
  {
    component: "dialog",
    id: "native",
    name: "The browser's dialog element",
    library: null,
    source: {
      title: "MDN, “Creating a modal dialog”",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#creating_a_modal_dialog",
      raw: `https://raw.githubusercontent.com/mdn/content/${mdn}/files/en-us/web/html/reference/elements/dialog/index.md`,
      licence: "CC0",
    },
    example: ["example.html", "example.css", "example.js"],
    changed: null,
    styles: ["/dialog/native/example.css"],
    scripts: ["/dialog/native/example.js"],
    notes: [],
    opener: "Show the dialog",
    closer: "Close",
  },
  {
    component: "dialog",
    id: "bootstrap",
    name: "Bootstrap",
    library: "bootstrap",
    source: {
      title: "Bootstrap's docs, “Live demo”",
      url: "https://getbootstrap.com/docs/5.3/components/modal/#live-demo",
      raw: "https://raw.githubusercontent.com/twbs/bootstrap/v5.3.9/site/src/content/docs/components/modal.mdx",
      licence: "CC BY 3.0",
    },
    example: ["example.html"],
    changed: null,
    styles: ["/node_modules/bootstrap/dist/css/bootstrap.min.css"],
    scripts: ["/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"],
    notes: [
      "Chrome 159 prints the “Blocked aria-hidden” warning on this page. Chromium 161 does not. Both tried on 28 December 2026.",
      "Version 6 will use the browser's dialog element, the Bootstrap team said when it [closed the issue about the warning](https://github.com/twbs/bootstrap/issues/41005).",
    ],
    opener: "Launch demo modal",
    closer: "Close",
  },
  {
    component: "dialog",
    id: "mui",
    name: "MUI",
    library: "@mui/material",
    source: {
      title: "MUI's docs, “Alerts”",
      url: "https://mui.com/material-ui/react-dialog/#alerts",
      raw: "https://raw.githubusercontent.com/mui/material-ui/v9.6.0/docs/data/material/components/dialogs/AlertDialog.tsx",
      licence: "MIT",
    },
    example: ["AlertDialog.tsx"],
    changed: null,
    styles: [],
    scripts: ["/dialog/mui/main.js"],
    notes: [
      "The [issue about the warning](https://github.com/mui/material-ui/issues/43106) is open. A maintainer's workaround there is `closeAfterTransition={false}`.",
    ],
    opener: "Open alert dialog",
    closer: "Disagree",
  },
];

export const addressOf = ({ component, id }: LabPage) => `/${component}/${id}/`;
