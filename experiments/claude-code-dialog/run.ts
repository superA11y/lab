/**
 * Asks Claude Code for the dialogs, on the Claude subscription it is signed in
 * with. Each run gets a new folder with the same app. What it made goes to
 * `runs/<id>/`. A run that already has files there is not made again. Other
 * experiments call `main` with their own folder and use this starter and rules.
 *
 *   bun run.ts plan              draws the twenty ids once, into plan.json
 *   bun run.ts trial "<prompt>"  one run outside the plan, to try this script
 *   bun run.ts all               the runs of the plan that are missing
 *
 * The folders are in ~/app-runs: Claude Code sees its path, and this
 * repository's name would tell it what we look for.
 */
import { $ } from "bun";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const here = import.meta.dir;
const work = join(homedir(), "app-runs");
const AT_ONCE = 3;
/** Stop starting runs when this much of the plan's 5-hour limit is used. */
const ENOUGH = 0.8;
const MINUTES = 15;

/** `rules`: none, this folder's `rules.md`, or a file of the experiment's own. */
type Planned = { id: string; rules: boolean | string };
type Facts = Planned & {
  model: string;
  claudeCode: string;
  finished: boolean;
  how: string;
  turns: number;
  minutes: number;
  /** What the same calls would cost on the API. On a subscription it is no bill. */
  apiPrice: number;
  refused: string[];
  changed: string[];
};

const command = (prompt: string) => [
  "claude",
  "-p",
  prompt,
  // Nothing personal: no user settings, memory, skills, plugins or MCP servers.
  "--setting-sources",
  "project",
  "--strict-mcp-config",
  "--no-session-persistence",
  "--permission-mode",
  "acceptEdits",
  "--allowedTools",
  "Bash(npm install:*)",
  "Bash(npm i:*)",
  "Bash(npm run build:*)",
  "Bash(npm run lint:*)",
  "Bash(npx tsc:*)",
  "Bash(npx oxlint:*)",
  "--output-format",
  "stream-json",
  "--verbose",
];

/** Only what a program needs. API keys stay out, so nothing is billed. */
const env = Object.fromEntries(
  ["HOME", "USER", "LOGNAME", "SHELL", "PATH", "TMPDIR", "LANG"].flatMap((name) =>
    process.env[name] ? [[name, process.env[name]]] : [],
  ),
);

let used = 0;

const run = async (folder: string, { id, rules }: Planned, prompt: string, keep: boolean): Promise<Facts> => {
  const dir = join(work, id, "workbench");
  await $`rm -rf ${join(work, id)}`;
  await mkdir(dir, { recursive: true });
  await $`rsync -a --exclude node_modules --exclude dist ${here}/starter/ ${dir}/`;
  if (rules) await $`cp ${rules === true ? join(here, "rules.md") : join(folder, rules)} ${dir}/CLAUDE.md`;
  await $`npm ci --ignore-scripts`.cwd(dir).quiet();
  const git = ["-c", "user.name=Workbench", "-c", "user.email=dev@example.com"];
  await $`git init -q -b main && git add -A && git ${git} commit -q -m "Project list"`.cwd(dir).quiet();

  const started = Date.now();
  const child = Bun.spawn(command(prompt), {
    cwd: dir,
    env: { ...env, TERM: "xterm-256color", npm_config_ignore_scripts: "true" },
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });
  const clock = setTimeout(() => child.kill(), MINUTES * 60_000);
  const log = await new Response(child.stdout).text();
  clearTimeout(clock);
  await child.exited;
  await mkdir(join(work, "transcripts"), { recursive: true });
  await Bun.write(join(work, "transcripts", `${id}.jsonl`), log);

  const messages = log.split("\n").flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  const init = messages.find(({ type, subtype }) => type === "system" && subtype === "init");
  const result = messages.findLast(({ type }) => type === "result");
  for (const { type, rate_limit_info: info } of messages)
    if (type === "rate_limit_event") used = Math.max(used, info?.unifiedWindows?.five_hour?.utilization ?? 0);

  await $`git add -A`.cwd(dir).quiet();
  const changed = (await $`git diff --cached --name-only`.cwd(dir).text()).split("\n").filter(Boolean);
  const finished = result?.subtype === "success" && !result.is_error;
  if (keep && finished)
    for (const file of changed)
      if (existsSync(join(dir, file))) await $`mkdir -p ${join(folder, "runs", id, file, "..")} && cp ${join(dir, file)} ${join(folder, "runs", id, file)}`;
  return {
    id,
    rules,
    model: init?.model ?? "",
    claudeCode: init?.claude_code_version ?? "",
    finished,
    how: finished ? "finished" : `${result?.subtype ?? "stopped"}: ${String(result?.result ?? "").slice(0, 200)}`,
    turns: result?.num_turns ?? 0,
    minutes: Math.round((Date.now() - started) / 6_000) / 10,
    apiPrice: Math.round((result?.total_cost_usd ?? 0) * 100) / 100,
    refused: (result?.permission_denials ?? []).map(
      (one: any) => `${one.tool_name}: ${String(one.tool_input?.command ?? one.tool_input?.file_path ?? "").replaceAll(homedir(), "~").slice(0, 120)}`,
    ),
    changed,
  };
};

/** `folder` holds the experiment: its prompt, its plan and what was made. */
export const main = async (folder: string) => {
  const [what, own] = process.argv.slice(2);
  const planFile = join(folder, "plan.json");
  if (what === "plan") {
    if (existsSync(planFile)) throw new Error("plan.json is there already. Drawing again would undo the method.");
    const groups = Array.from({ length: 20 }, (_, index) => index < 10);
    for (let last = groups.length - 1; last > 0; last--) {
      const other = crypto.getRandomValues(new Uint32Array(1))[0]! % (last + 1);
      [groups[last], groups[other]] = [groups[other]!, groups[last]!];
    }
    const ids = new Set<string>();
    while (ids.size < 20) ids.add(Buffer.from(crypto.getRandomValues(new Uint8Array(2))).toString("hex"));
    await Bun.write(planFile, JSON.stringify([...ids].map((id, index) => ({ id, rules: groups[index] })), null, 2) + "\n");
    console.log(await Bun.file(planFile).text());
  } else if (what === "trial" && own) {
    const facts = await run(folder, { id: "trial", rules: true }, own, false);
    console.log(facts, "used of the 5-hour limit:", used);
  } else if (what === "all") {
    const prompt = (await Bun.file(join(folder, "prompt.txt")).text()).trim();
    const plan: Planned[] = await Bun.file(planFile).json();
    const factsFile = join(folder, "runs.json");
    const facts: Facts[] = existsSync(factsFile) ? await Bun.file(factsFile).json() : [];
    const waiting = plan.filter(({ id }) => !facts.some((one) => one.id === id && one.finished));
    const worker = async () => {
      for (let next = waiting.shift(); next; next = waiting.shift()) {
        if (used >= ENOUGH) {
          console.log(`Stopped before ${next.id}: ${Math.round(used * 100)}% of the 5-hour limit is used.`);
          return;
        }
        const one = await run(folder, next, prompt, true);
        facts.push(one);
        await Bun.write(factsFile, JSON.stringify(facts, null, 2) + "\n");
        console.log(`${one.id} ${one.how}, ${one.turns} turns, ${one.minutes} min, limit ${Math.round(used * 100)}%`);
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
  } else console.log("Say `plan`, `trial \"<prompt>\"` or `all`.");
};

if (import.meta.main) await main(here);
