/** Writes `results/<component>.md`, for people, from the recorded results. */
import { addressOf, type LabPage, pages } from "./pages.ts";
import { read } from "./results.ts";

const day = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
const cell = (text: string) => text.replaceAll("|", "\\|");

const table = (component: LabPage["component"]) => {
  const columns = pages
    .filter((page) => page.component === component)
    .map((page) => {
      const result = read(page);
      if (result === null) throw new Error(`No result for ${addressOf(page)}: bun run record`);
      const version = result.library?.split(" ").at(-1);
      return {
        page,
        result,
        title: version === undefined ? page.name : `${page.name} ${version}`,
      };
    });
  const questions = [...new Set(columns.flatMap(({ result }) => Object.keys(result.seen)))];
  const row = (cells: ReadonlyArray<string>) => `| ${cells.map(cell).join(" | ")} |`;
  return `# ${component[0]!.toUpperCase()}${component.slice(1)}

What a test with real key presses saw on each library's own documented example.
One example each, in one browser: this is not a ranking, and it does not say
whether a library meets any standard.

${row(["", ...columns.map(({ title }) => title)])}
${row(["---", ...columns.map(() => "---")])}
${questions
  .map((question) =>
    row([question, ...columns.map(({ result }) => result.seen[question] ?? "not checked")]),
  )
  .join("\n")}

## The pages

${columns
  .map(({ page, result, title }) =>
    [
      `### ${title}`,
      "",
      `- **Example:** [${page.source.title}](${page.source.url}) (${page.source.licence}), ${page.changed === null ? "unchanged" : `with one change: ${page.changed}`}.`,
      `- **Recorded:** ${day(result.recorded)}, in ${result.browser} on ${result.system}.`,
      `- **Repeated by hand:** ${result.repeatedByHand === null ? "not yet." : `by ${result.repeatedByHand.by}, ${day(result.repeatedByHand.on)}, in ${result.repeatedByHand.in}.`}`,
      ...page.notes.map((note) => `- ${note}`),
    ].join("\n"),
  )
  .join("\n\n")}
`;
};

for (const component of new Set(pages.map((page) => page.component))) {
  await Bun.write(new URL(`../results/${component}.md`, import.meta.url), table(component));
  console.log(`results/${component}.md`);
}
