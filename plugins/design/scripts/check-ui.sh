#!/usr/bin/env bash
# PostToolUse hook: after Claude writes or edits a .tsx file, run `szum-ds check` on that file and hand
# the findings back in the same turn.
#
# - Errors: printed to stderr, exit 2, so Claude Code shows them to the model to fix.
# - Warnings only: returned as additionalContext JSON on stdout, exit 0; they never block.
# - Silent (exit 0) for any other file, when no node_modules/.bin/szum-ds is found walking up from the file
#   (no @szum-tech/design-system, or a version older than 5.4.0), or when the check cannot run.

input="$(cat)"
command -v node >/dev/null 2>&1 || exit 0

file="$(printf '%s' "$input" | node -e '
let s = "";
process.stdin.on("data", (c) => (s += c)).on("end", () => {
  try {
    const i = JSON.parse(s || "{}");
    const f = i.tool_input && i.tool_input.file_path;
    if (typeof f !== "string") return;
    const path = require("node:path");
    process.stdout.write(path.resolve(i.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd(), f));
  } catch {}
});
' 2>/dev/null)"

case "$file" in
  *.tsx) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0

root="$(dirname "$file")"
while [ ! -x "$root/node_modules/.bin/szum-ds" ]; do
  [ "$root" = "/" ] && exit 0
  root="$(dirname "$root")"
done

json="$(cd "$root" && npx --no-install szum-ds check "$file" --format json 2>/dev/null)"
[ -n "$json" ] || exit 0

printf '%s' "$json" | node -e '
let s = "";
process.stdin.on("data", (c) => (s += c)).on("end", () => {
  let r;
  try { r = JSON.parse(s); } catch { process.exit(0); }
  const v = Array.isArray(r.violations) ? r.violations : [];
  const line = (x) => `- ${x.file}:${x.line}:${x.column} ${x.severity} ${x.rule}: ${x.message}`;
  const errors = v.filter((x) => x.severity === "error");
  const warnings = v.filter((x) => x.severity !== "error");
  if (errors.length) {
    process.stderr.write(
      `szum-ds check found ${errors.length} design-system error(s). Fix them before going on:\n` +
        v.map(line).join("\n") + "\n"
    );
    process.exit(2);
  }
  if (warnings.length) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext:
          `szum-ds check warnings:\n${warnings.map(line).join("\n")}\n` +
          "Fix them, or mark a deliberate exception with a szum-ds-ignore <rule> comment."
      }
    }));
  }
  process.exit(0);
});
'
