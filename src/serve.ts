/**
 * Serves the test pages. Each one is the documented example inside the same
 * bare page: a link before it, a heading, a link after it.
 */
import { addressOf, type LabPage, pages } from "./pages.ts";

const root = new URL("..", import.meta.url).pathname;
const folderOf = ({ component, id }: LabPage) => `${root}pages/${component}/${id}/`;

const html = (title: string, head: string, body: string) =>
  new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
${head}  </head>
  <body>
${body}
  </body>
</html>
`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );

/** React examples are built once, as an app would ship them. */
const built = new Map<string, string>();
for (const page of pages) {
  const entry = `${folderOf(page)}main.tsx`;
  if (!(await Bun.file(entry).exists())) continue;
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    target: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  built.set(`${addressOf(page)}main.js`, await outputs[0]!.text());
}

const testPage = async (page: LabPage) => {
  const markup = Bun.file(`${folderOf(page)}example.html`);
  const title = `Dialog: ${page.name}`;
  return html(
    title,
    page.styles.map((href) => `    <link rel="stylesheet" href="${href}">\n`).join(""),
    `<a href="#before">A link before the example</a>
<main>
<h1>${title}</h1>
${(await markup.exists()) ? await markup.text() : '<div id="root"></div>'}
<a href="#after">A link after the example</a>
</main>
${page.scripts
  .map((src) =>
    src.endsWith("/main.js")
      ? `<script type="module" src="${src}"></script>`
      : `<script src="${src}"></script>`,
  )
  .join("\n")}`,
  );
};

const index = () =>
  html(
    "SuperA11y component lab",
    `    <style>body { max-width: 40rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif; }</style>\n`,
    `<main>
<h1>SuperA11y component lab</h1>
<p>Each page is a library's own documented example, unchanged. Try them with only the keyboard.</p>
<h2>Dialog</h2>
<ul>
${pages
  .map(
    (page) =>
      `<li><a href="${addressOf(page)}">${page.name}</a>, from <a href="${page.source.url}">${page.source.title}</a></li>`,
  )
  .join("\n")}
</ul>
</main>`,
  );

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 4700),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/") return index();
    const page = pages.find((one) => pathname.startsWith(addressOf(one)));
    if (page !== undefined && pathname === addressOf(page)) return testPage(page);
    const script = built.get(pathname);
    if (script !== undefined)
      return new Response(script, {
        headers: { "content-type": "text/javascript; charset=utf-8" },
      });
    // Only what a page asks for: its own files and the library's.
    const file = pages.some(({ styles, scripts }) => [...styles, ...scripts].includes(pathname))
      ? Bun.file(
          root + (pathname.startsWith("/node_modules/") ? pathname.slice(1) : `pages${pathname}`),
        )
      : null;
    return file !== null && (await file.exists())
      ? new Response(file)
      : new Response("Not found", { status: 404 });
  },
});

console.log(`The lab is at ${server.url.href}`);
