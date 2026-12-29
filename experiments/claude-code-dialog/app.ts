/** Builds the starter app with somebody's files on top, and serves it. */
import { $ } from "bun";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dir;
export type Copy = { from: string; to: string };

/** One folder for every build, so that the packages are installed once. */
const dir = await mkdtemp(join(tmpdir(), "claude-code-dialog-"));
let installed = "";

/** Builds the starter with an app's own files on top. */
export const build = async (files: Copy[]) => {
  await $`rsync -a --delete --exclude node_modules ${here}/starter/ ${dir}/`;
  for (const { from, to } of files) await $`rsync -a ${from} ${dir}/${to}`;
  const packages = await Bun.file(join(dir, "package-lock.json")).text();
  if (packages !== installed) await $`npm ci --ignore-scripts`.cwd(dir).quiet();
  installed = packages;
  await $`npm run build`.cwd(dir).quiet();
};

export const serve = () =>
  Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    async fetch(request) {
      const { pathname } = new URL(request.url);
      const file = Bun.file(join(dir, "dist", pathname === "/" ? "index.html" : pathname));
      return (await file.exists()) ? new Response(file) : new Response("", { status: 404 });
    },
  });

export const clean = () => rm(dir, { recursive: true, force: true });
