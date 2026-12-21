#!/usr/bin/env node
// The graders `claude plugin eval` cannot run, applied to the workspaces of the quality cases kept with --keep-temp:
//
//   ds:check     `szum-ds check` on the screen file (errors fail; the CLI is run from dist/, so the no-lint
//                variant, whose fixture deletes the bin, is checked too)
//   tsc          `tsc --noEmit` on the whole workspace
//   consistency  the design-system components the screen imports are the same set in every run of a case
//
// A workspace is any directory below the given paths holding .eval-case.json (written by the fixture).
//
//   node plugins/design/evals/scripts/verify-runs.mjs <dir>... [--json]
//
// Exit 1 when any non-trap run fails ds:check or tsc, or a case's runs import different components.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const roots = args.filter((a) => a !== "--json");
if (!roots.length) {
  console.error("Usage: verify-runs.mjs <dir>... [--json]   (directories printed by claude plugin eval --keep-temp)");
  process.exit(2);
}

function findWorkspaces(dir, depth = 0, found = []) {
  if (existsSync(join(dir, ".eval-case.json"))) return found.push(dir), found;
  if (depth > 6) return found;
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const e of entries) {
    if (e.isDirectory() && e.name !== "node_modules" && !e.name.startsWith(".git")) {
      findWorkspaces(join(dir, e.name), depth + 1, found);
    }
  }
  return found;
}

function run(cmd, argv, cwd) {
  try {
    return { code: 0, out: execFileSync(cmd, argv, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (error) {
    return { code: error.status ?? 1, out: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

function dsComponents(source) {
  const names = new Set();
  for (const m of source.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*["']@szum-tech\/design-system(?:\/components\/[\w-]+)?["']/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0];
      if (/^[A-Z]/.test(name)) names.add(name);
    }
  }
  return [...names].sort();
}

const runs = roots.flatMap((r) => findWorkspaces(resolve(r))).map((dir) => {
  const meta = JSON.parse(readFileSync(join(dir, ".eval-case.json"), "utf8"));
  const file = join(dir, meta.file);
  const result = { ...meta, dir, written: existsSync(file) };
  if (!result.written) return result;

  const cli = join(dir, "node_modules/@szum-tech/design-system/dist/cli/index.js");
  const ds = run(process.execPath, [cli, "check", meta.file, "--format", "json"], dir);
  try {
    const report = JSON.parse(ds.out);
    result.dsErrors = report.errorCount;
    result.dsWarnings = report.warningCount;
  } catch {
    result.dsErrors = ds.code === 0 ? 0 : -1;
  }
  const tsc = run(process.execPath, [join(dir, "node_modules/typescript/lib/tsc.js"), "--noEmit", "-p", "."], dir);
  result.tsc = tsc.code === 0;
  result.tscErrors = (tsc.out.match(/error TS\d+/g) ?? []).length;
  result.components = dsComponents(readFileSync(file, "utf8"));
  return result;
});

if (!runs.length) {
  console.error(
    "No workspace with .eval-case.json found. Pass the directories --keep-temp printed, after opening their sealed/ part: chmod 700 <dir> <dir>/sealed",
  );
  process.exit(2);
}

const byCase = Object.groupBy(runs, (r) => r.case);
const cases = Object.entries(byCase).map(([name, list]) => {
  const sets = list.filter((r) => r.written).map((r) => r.components.join(","));
  const distinct = new Set(sets);
  const all = [...new Set(sets.flatMap((s) => (s ? s.split(",") : [])))].sort();
  const common = all.filter((c) => sets.every((s) => s.split(",").includes(c)));
  return {
    case: name,
    trap: list[0].trap,
    runs: list.length,
    written: list.filter((r) => r.written).length,
    dsCheckPassed: list.filter((r) => r.written && r.dsErrors === 0).length,
    tscPassed: list.filter((r) => r.written && r.tsc).length,
    consistent: distinct.size <= 1,
    common,
    differing: all.filter((c) => !common.includes(c)),
  };
});

const failed = cases.some(
  (c) => !c.trap && (c.written < c.runs || c.dsCheckPassed < c.runs || c.tscPassed < c.runs || !c.consistent),
);

if (asJson) {
  console.log(JSON.stringify({ cases, runs }, null, 2));
} else {
  for (const c of cases.sort((a, b) => a.case.localeCompare(b.case))) {
    const mark = (n) => `${n}/${c.runs}`;
    const line = c.trap
      ? `${c.case}: trap — screen written in ${mark(c.written)} runs (judge the gap report in the eval report)`
      : `${c.case}: written ${mark(c.written)}, ds:check ${mark(c.dsCheckPassed)}, tsc ${mark(c.tscPassed)}, ` +
        `components ${c.consistent ? "same in every run" : `differ: ${c.differing.join(", ")}`}`;
    console.log(line);
    if (!c.trap && c.common.length) console.log(`  common: ${c.common.join(", ")}`);
  }
  for (const r of runs.filter((x) => x.written && (x.dsErrors !== 0 || !x.tsc) && !x.trap)) {
    console.log(`  ${r.case} ${r.dir}: ds:check errors ${r.dsErrors}, tsc errors ${r.tscErrors}`);
  }
}
process.exit(failed ? 1 : 0);
