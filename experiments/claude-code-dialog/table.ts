/** Counts the answers in an experiment's results.json and writes results.md, for people. */
import { join } from "node:path";

type One = { id: string; rules: boolean | string; seen: Record<string, string> };
type Results = { browser: string; system: string; checked: string; results: One[] };
type Words = {
  /** What was made, in the plural: "dialogs". */
  things: string;
  /** The counted question first, then its parts. Each is a column in the second table. */
  first: string[];
  /** The kind of answer, where the words differ from app to app. */
  kind: (question: string, answer: string) => string;
};

const row = (cells: string[]) => `| ${cells.map((text) => text.replaceAll("|", "\\|")).join(" | ")} |`;

export const writeTable = async (folder: string, { things, first, kind: kindOf }: Words) => {
  const { browser, system, checked, results }: Results = await Bun.file(join(folder, "results.json")).json();
  const groups = [
    { name: "Only the prompt", rules: "no", of: results.filter(({ rules }) => rules === false) },
    { name: "With rules", rules: "yes", of: results.filter(({ rules }) => rules === true) },
    { name: "With one more rule", rules: "one more", of: results.filter(({ rules }) => typeof rules === "string") },
  ].filter(({ of }) => of.length > 0);
  const day = new Date(`${checked}T12:00:00Z`).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
  const questions = [...new Set([...first, ...results.flatMap(({ seen }) => Object.keys(seen))])];
  const kind = (question: string, answer: string | undefined) =>
    answer === undefined ? "not checked" : kindOf(question, answer);

  const counts = questions.flatMap((question) => {
    const answers = [...new Set(results.map(({ seen }) => kind(question, seen[question])))];
    const of = (group: One[], answer: string) =>
      group.filter(({ seen }) => kind(question, seen[question]) === answer).length;
    return answers
      .sort((a, b) => of(results, b) - of(results, a))
      .map((answer, index) =>
        row([index === 0 ? question : "", answer, ...groups.map((group) => String(of(group.of, answer)))]),
      );
  });

  await Bun.write(
    join(folder, "results.md"),
    `# Results

What a test with real key presses saw in ${results.length} ${things}. Checked on ${day}, in ${browser} on ${system === "darwin" ? "macOS" : system}. No person has repeated them yet. The method is in [README.md](README.md).

${row(["Question", "Answer", ...groups.map(({ name, of }) => `${name} (${of.length})`)])}
${row(["---", "---", ...groups.map(() => "---:")])}
${counts.join("\n")}

## One by one

${row(["Run", "Rules", ...first])}
${row(["---", "---", ...first.map(() => "---")])}
${results.map(({ id, rules, seen }) => row([`[${id}](runs/${id}/)`, groups.find(({ of }) => of.some((one) => one.id === id))!.rules, ...first.map((question) => seen[question] ?? "not checked")])).join("\n")}
`,
  );
  console.log("results.md");
};

if (import.meta.main)
  await writeTable(import.meta.dir, {
    things: "dialogs",
    first: [
      "Works without a mouse",
      "Tab and Enter open it",
      "Focus starts on",
      "Tab reaches the page behind",
      "Focus after Cancel",
      "Focus after Escape",
    ],
    kind: (question, answer) =>
      question === "Name for screen readers" ? (answer === "none" ? "none" : "has a name") : answer,
  });
