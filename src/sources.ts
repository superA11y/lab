/**
 * Checks that every copied example is, character for character, what the
 * library's documentation says at the version we pin.
 */
import { pages } from "./pages.ts";

let wrong = 0;
for (const { component, id, example, source, changed } of pages) {
  const response = await fetch(source.raw);
  if (!response.ok) throw new Error(`${source.raw}: ${response.status}`);
  const documented = await response.text();
  for (const name of example) {
    const file = `pages/${component}/${id}/${name}`;
    const copy = await Bun.file(new URL(`../${file}`, import.meta.url)).text();
    const same = documented.includes(copy.trimEnd());
    if (!same && changed === null) wrong++;
    console.log(
      `${file}: ${same ? "unchanged" : changed === null ? "DIFFERS from the documentation" : `changed: ${changed}`}`,
    );
  }
}
process.exitCode = wrong === 0 ? 0 : 1;
