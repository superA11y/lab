/** Counts the answers in results.json and writes results.md, for people. */
import { writeTable } from "../claude-code-dialog/table.ts";

await writeTable(import.meta.dir, {
  things: "search fields",
  first: [
    "Works without a mouse",
    "Tells screen readers what happens",
    "How much the chosen one stands out",
    "You can see the field's label",
    "When nothing matches",
    "With 44 projects, the chosen one stays on the screen",
  ],
  // The words differ from app to app. What matters is whether there are any.
  kind: (question, answer) => {
    if (question === "The field's name") return answer === "none" ? "none" : "has a name";
    if (question === "A message says what was found") return answer === "no" ? "no" : "yes";
    if (question === "How much the chosen one stands out" && answer !== "not checked") return Number.parseFloat(answer) >= 3 ? "3:1 or more" : "less than 3:1";
    if (question === "Typing shows suggestions") return answer === "no" ? "no" : "yes";
    if (question === "Focus after picking") return answer.startsWith("“") ? "something else on the page" : answer;
    return answer;
  },
});
