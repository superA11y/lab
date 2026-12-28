/** The recorded results: one file per page, `results/<component>/<id>.json`. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { LabPage } from "./pages.ts";

/** What a test saw, each question with its answer in words. */
export type Seen = Readonly<Record<string, string>>;

export type Recorded = {
  /** The library and the version that was installed. */
  readonly library: string | null;
  readonly browser: string;
  readonly system: string;
  readonly recorded: string;
  /** Who repeated it with their own hands. Only that person fills this in. */
  readonly repeatedByHand: {
    readonly by: string;
    readonly on: string;
    readonly in: string;
  } | null;
  readonly seen: Seen;
};

const fileOf = ({ component, id }: LabPage) =>
  new URL(`../results/${component}/${id}.json`, import.meta.url);

export const read = (page: LabPage): Recorded | null =>
  existsSync(fileOf(page)) ? (JSON.parse(readFileSync(fileOf(page), "utf8")) as Recorded) : null;

export const versionOf = ({ library }: LabPage) => {
  if (library === null) return null;
  const manifest = new URL(`../node_modules/${library}/package.json`, import.meta.url);
  const { version } = JSON.parse(readFileSync(manifest, "utf8")) as {
    version: string;
  };
  return `${library} ${version}`;
};

/** Writes a new result. What a person repeated stands only for what they saw. */
export const write = (page: LabPage, result: Omit<Recorded, "repeatedByHand">) => {
  const before = read(page);
  const same =
    before !== null &&
    before.library === result.library &&
    JSON.stringify(before.seen) === JSON.stringify(result.seen);
  const { seen, ...rest } = result;
  const next: Recorded = {
    ...rest,
    repeatedByHand: same ? before.repeatedByHand : null,
    seen,
  };
  writeFileSync(fileOf(page), `${JSON.stringify(next, null, 2)}\n`);
};
