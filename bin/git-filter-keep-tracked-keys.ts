#!/usr/bin/env bun
// Git clean filter: `git-filter-keep-tracked-keys.ts <path> <key>...`.
// Reads the working copy on stdin and writes it back with the given top-level
// keys reset to their staged value. Wired up by `dot init` via .gitattributes.
import { keepTrackedKeys } from "../src/dot/gitFilters/keepTrackedKeys.ts";

const [path, ...keys] = process.argv.slice(2);
const working = await new Response(Bun.stdin.stream()).text();

const readTracked = (file: string): string | undefined => {
  const result = Bun.spawnSync(["git", "show", `:${file}`], {
    stderr: "ignore",
  });
  return result.exitCode === 0 ? result.stdout.toString() : undefined;
};

let output = working;
if (path !== undefined && keys.length > 0) {
  try {
    output = keepTrackedKeys(working, readTracked(path), keys);
  } catch {
    output = working;
  }
}
process.stdout.write(output);
