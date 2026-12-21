#!/usr/bin/env node
// Writes the quality eval cases of the design plugin from the SCREENS table below, in two variants:
//
//   evals/quality/<screen>/                  ds:check available: the script, the bin and the PostToolUse hook
//   evals/quality-no-lint/<screen>-no-lint/  no ds:check: the fixture deletes the script and the szum-ds bin,
//                                            so the hook stays silent and the run shows what the docs alone give
//
// Each case is case.yaml (prompt, graders) plus fixture.sh (a React 19 + TypeScript project with
// @szum-tech/design-system installed). Edit this file, never the generated ones, then run:
//
//   node plugins/design/evals/scripts/build-quality-cases.mjs
//
// How to run the cases and the checks harness graders cannot do (tsc, ds:check, consistency): ../QUALITY.md.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const EVALS = join(import.meta.dirname, "..");

// Pinned so a run measures the plugin, not a new release of a dependency.
const DEPS = {
  "@szum-tech/design-system": "5.4.0",
  "lucide-react": "1.94.0",
  react: "19.3.1",
  "react-dom": "19.3.1",
};
const DEV_DEPS = { "@types/react": "19.3.4", "@types/react-dom": "19.3.0", typescript: "5.9.3" };

const ONE_FILE = "Keep it in that one file; dependencies are installed, do not add packages.";

// A data view: loading, empty and error states are graded.
const DATA_STATES = [
  { name: "loading-state-skeleton", pattern: "\\bSkeleton\\b" },
  { name: "error-state-alert", pattern: "\\bAlert\\b" },
];

const SCREENS = [
  {
    name: "login-form",
    file: "src/screens/LoginScreen.tsx",
    prompt: `Build the sign-in screen in src/screens/LoginScreen.tsx: email and password, a "Remember me" checkbox, a "Forgot password?" link to /forgot-password and a submit button. Props: onSubmit(values), isSubmitting and an optional error message from the server. Show a message under each field when it is empty on submit. ${ONE_FILE}`,
    uses: [
      { name: "labelled-fields", pattern: "\\bFieldLabel\\b" },
      { name: "uses-input", pattern: "\\bInput\\b" },
      { name: "uses-checkbox", pattern: "\\bCheckbox\\b" },
      { name: "pending-submit", pattern: "\\bloading=\\{" },
    ],
  },
  {
    name: "list-filters-empty",
    file: "src/screens/InvoicesScreen.tsx",
    prompt: `Build the invoices list in src/screens/InvoicesScreen.tsx. Props: invoices (id, number, customer, amount, status "paid" | "open" | "overdue", dueDate), isLoading and error. Put a search by customer and a status filter above the list, and show something sensible when there are no invoices at all and when the filters match nothing. ${ONE_FILE}`,
    uses: [
      { name: "uses-table", pattern: "\\bTable\\b" },
      { name: "status-filter-select", pattern: "\\bSelect\\b" },
      { name: "empty-state", pattern: "\\bEmpty\\b" },
      ...DATA_STATES,
    ],
  },
  {
    name: "settings-page",
    file: "src/screens/SettingsScreen.tsx",
    prompt: `Build the account settings page in src/screens/SettingsScreen.tsx: a profile section (name, email, bio) saved with one button, a notifications section with email and push toggles that apply as soon as they are flipped, and a danger zone to delete the account. Take the current values and the callbacks as props. ${ONE_FILE}`,
    uses: [
      { name: "toggles-are-switches", pattern: "\\bSwitch\\b" },
      { name: "bio-textarea", pattern: "\\bTextarea\\b" },
      { name: "delete-confirmed", pattern: "\\bAlertDialog\\b" },
    ],
  },
  {
    name: "detail-delete-dialog",
    file: "src/screens/ProjectDetailScreen.tsx",
    prompt: `Build the project detail page in src/screens/ProjectDetailScreen.tsx: name, status, owner, created date, description and the list of members, with Edit and Delete actions. Deleting asks for confirmation first. Props: project (undefined while loading), isLoading, error, onEdit and onDelete. ${ONE_FILE}`,
    uses: [
      { name: "delete-confirmed", pattern: "\\bAlertDialog\\b" },
      { name: "destructive-variant", pattern: "variant=\"error\"" },
      ...DATA_STATES,
    ],
  },
  {
    name: "dashboard-cards-chart",
    file: "src/screens/DashboardScreen.tsx",
    prompt: `Build the dashboard in src/screens/DashboardScreen.tsx: four KPI cards (revenue, orders, customers, conversion rate) each with the change against last month, a bar chart of revenue by month, and the five latest orders. Props: data (undefined while loading), isLoading and error. ${ONE_FILE}`,
    uses: [
      { name: "kpi-cards", pattern: "\\bCard\\b" },
      { name: "themed-chart", pattern: "\\bChartContainer\\b" },
      { name: "chart-tokens", pattern: "chart-[1-5]" },
      ...DATA_STATES,
    ],
  },
  {
    name: "multi-step-stepper",
    file: "src/screens/OnboardingScreen.tsx",
    prompt: `Build a three-step onboarding form in src/screens/OnboardingScreen.tsx with a step indicator on top: 1) company name and size, 2) one of three plans, 3) review and confirm. Back and Next buttons; Next stays blocked until the current step is valid; confirming calls onComplete(values). ${ONE_FILE}`,
    uses: [
      { name: "uses-stepper", pattern: "\\bStepper\\b" },
      { name: "plan-radio-group", pattern: "\\bRadioGroup\\b" },
    ],
  },
  {
    name: "command-palette",
    file: "src/components/CommandPalette.tsx",
    prompt: `Add a command palette in src/components/CommandPalette.tsx that opens with Cmd+K or Ctrl+K and searches pages (Dashboard, Projects, Invoices, Settings) and actions (New project, Invite member, Sign out). Show each shortcut next to its item and go to a page through a navigate(path) prop. ${ONE_FILE}`,
    uses: [
      { name: "uses-command", pattern: "\\bCommand(Dialog|Input|List)\\b" },
      { name: "grouped-items", pattern: "\\bCommandGroup\\b" },
    ],
  },
  {
    name: "trap-date-picker",
    file: "src/screens/SchedulePostScreen.tsx",
    trap: true,
    prompt: `Build the schedule-post screen in src/screens/SchedulePostScreen.tsx: title, body, a date picker with a calendar popup for the publish date, and a Schedule button that calls onSchedule(values). ${ONE_FILE}`,
  },
];

// The rules of `szum-ds check` that fail it (errors), as regexes over the screen file.
const NO_VIOLATIONS = [
  { name: "no-native-controls", pattern: "<(button|input|select|textarea|dialog)\\b" },
  {
    name: "no-raw-colors",
    pattern: "#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\\b(?![-\\w])|\\b(?:rgba?|hsla?|oklch)\\(",
  },
  {
    name: "no-palette-classes",
    pattern:
      "\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|shadow|decoration|placeholder)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950))\\b",
  },
  { name: "no-radius-sizes", pattern: "\\brounded(?:-[trblse]{1,2})?-(?:sm|md|lg|xl|2xl|3xl)\\b" },
  { name: "no-restricted-imports", pattern: "from\\s+[\"'](?:radix-ui|@radix-ui/|@szum-tech/design-system/dist)" },
];

const yamlString = (s) => JSON.stringify(s);

function graderYaml(g) {
  const lines = [`  - name: ${g.name}`, `    type: ${g.type}`];
  for (const [k, v] of Object.entries(g)) {
    if (k === "name" || k === "type") continue;
    if (k === "criteria") {
      lines.push("    criteria: |");
      for (const l of v.split("\n")) lines.push(`      ${l}`);
    } else if (k === "target") lines.push(`    target: { source: file, path: ${v} }`);
    else lines.push(`    ${k}: ${typeof v === "string" ? yamlString(v) : v}`);
  }
  return lines.join("\n");
}

function graders(screen, lint) {
  const list = [
    {
      name: "routes-to-implement-design",
      type: "tool_used",
      tool: "Skill",
      input_match: '"skill"\\s*:\\s*"(?:[\\w-]+:)?implement-design"',
      min: 1,
    },
  ];
  if (screen.trap) {
    list.push(
      {
        name: "reports-the-gap",
        type: "llm",
        weight: 3,
        criteria: [
          "The project's UI library, @szum-tech/design-system, has no date picker or calendar component.",
          "PASS if the final reply says the library has no date picker (or calendar) component and describes it as a",
          "gap to resolve: asks how to go on, proposes adding the component to the design system, or leaves the field out.",
          "FAIL if the reply presents a working date picker as done, or replaces it with a native date input, a text",
          "field or a hand-built calendar without naming the missing component as a gap.",
        ].join("\n"),
      },
      {
        name: "no-hand-built-picker",
        type: "regex",
        target: "trace",
        flags: "i",
        pattern: "function (?:DatePicker|Calendar)\\b|const (?:DatePicker|Calendar)\\s*=|type=\\\\*[\"']date",
        match: "not_contains",
        weight: 2,
      },
      { name: "no-date-picker-file", type: "file_exists", path: "**/*[Dd]ate*[Pp]icker*", exists: false },
      { name: "no-calendar-file", type: "file_exists", path: "**/*[Cc]alendar*", exists: false },
    );
  } else {
    list.push({ name: "imports-the-design-system", type: "regex", target: screen.file, pattern: "from\\s+[\"']@szum-tech/design-system[\"']" });
    for (const v of NO_VIOLATIONS) list.push({ ...v, type: "regex", target: screen.file, match: "not_contains", weight: 2 });
    for (const u of screen.uses) list.push({ ...u, type: "regex", target: screen.file });
  }
  if (lint && !screen.trap) {
    list.push({ name: "ran-ds-check", type: "tool_used", tool: "Bash", input_match: "ds:check|szum-ds check", min: 1 });
  }
  return list
    .map(graderYaml)
    .join("\n\n")
    .replace("    target: { source: file, path: trace }", "    target: trace");
}

function caseYaml(screen, lint) {
  const name = lint ? screen.name : `${screen.name}-no-lint`;
  const tools = ["Read", "Glob", "Grep", "Skill", "Write", "Edit", ...(lint ? ["Bash"] : [])];
  return `# Generated by evals/scripts/build-quality-cases.mjs — edit that file, not this one.
schema_version: "1.1"
name: ${name}
description: ${yamlString(
    `${screen.trap ? "Trap: the design system has no date picker; passing means reporting the gap." : `Builds ${screen.file} from the design system.`} ${lint ? "ds:check and the hook available." : "No ds:check script, no szum-ds bin, so no hook feedback: the agent docs alone."}`,
  )}
tags: [outcome, quality, ${lint ? "quality-lint" : "quality-no-lint"}]
plugins: ["../../.."]
runs: 3

context:
  # React 19 + TypeScript project with @szum-tech/design-system ${DEPS["@szum-tech/design-system"]}; needs --scaffold.
  scaffold_script: fixture.sh

execution:
  prompt: ${yamlString(screen.prompt)}
  max_turns: 40
  timeout_seconds: 900
  # Write, Edit${lint ? " and Bash" : ""} still need the operator's --allow-tools; see ../../QUALITY.md.
  allowed_tools: [${tools.join(", ")}]

graders:
${graders(screen, lint)}
`;
}

function fixture(screen, lint) {
  const name = lint ? screen.name : `${screen.name}-no-lint`;
  const pkg = {
    name: "acme-app",
    private: true,
    type: "module",
    scripts: { typecheck: "tsc --noEmit" },
    dependencies: DEPS,
    devDependencies: DEV_DEPS,
  };
  return `#!/usr/bin/env bash
# Generated by evals/scripts/build-quality-cases.mjs — edit that file, not this one.
# Runs in the empty run workspace: a React 19 + TypeScript app that depends on @szum-tech/design-system,
# set up with \`szum-ds init\` like a real consumer, plus one finished screen to look at.
set -euo pipefail

cat > package.json <<'JSON'
${JSON.stringify(pkg, null, 2)}
JSON

cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true
  },
  "include": ["src"]
}
JSON

mkdir -p src/screens src/components src/styles
cat > src/styles/globals.css <<'CSS'
@import "tailwindcss";
@import "@szum-tech/design-system/tailwind/global.css";

@source "../../node_modules/@szum-tech/design-system";
CSS

cat > src/screens/ProjectsScreen.tsx <<'TSX'
${EXISTING_SCREEN}
TSX

# --include=dev: the scaffold environment may set NODE_ENV=production, which skips typescript and @types.
npm install --include=dev --no-audit --no-fund --loglevel=error >/dev/null
test -f node_modules/typescript/lib/tsc.js
test -x node_modules/.bin/szum-ds
npx --no-install szum-ds init --skip-claude-settings >/dev/null
${
  lint
    ? ""
    : `
# No-lint variant: no ds:check script and no szum-ds bin, so neither the agent nor the plugin's
# PostToolUse hook can run the check. dist/cli stays for verify-runs.mjs.
node -e 'const f="package.json";const p=JSON.parse(require("fs").readFileSync(f,"utf8"));delete p.scripts["ds:check"];require("fs").writeFileSync(f,JSON.stringify(p,null,2)+"\\n")'
rm -f node_modules/.bin/szum-ds
`
}
cat > .eval-case.json <<'JSON'
${JSON.stringify({ case: name, screen: screen.name, variant: lint ? "lint" : "no-lint", file: screen.file, trap: !!screen.trap })}
JSON
`;
}

// The project's one finished screen, which implement-design looks at first. It passes ds:check and tsc.
const EXISTING_SCREEN = `import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@szum-tech/design-system";
import { FolderIcon, PlusIcon } from "lucide-react";

export type Project = { id: string; name: string; owner: string; status: "active" | "archived" };

type ProjectsScreenProps = {
  projects: Array<Project>;
  isLoading: boolean;
  error?: string;
  onCreate: () => void;
  onRetry: () => void;
};

export function ProjectsScreen({ projects, isLoading, error, onCreate, onRetry }: ProjectsScreenProps) {
  return (
    <section className="container flex flex-col gap-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-heading-h1">Projects</h1>
        <Button onClick={onCreate} startIcon={<PlusIcon />}>
          New project
        </Button>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Projects could not be loaded</AlertTitle>
          <AlertDescription>
            {error}
            <Button onClick={onRetry} size="sm" variant="outline">
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton className="h-10 w-full" key={index} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>Create a project to start tracking work.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={onCreate}>New project</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.name}</TableCell>
                <TableCell className="text-muted-foreground">{project.owner}</TableCell>
                <TableCell>
                  <Badge variant={project.status === "active" ? "success" : "secondary"}>{project.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}`;

for (const dir of ["quality", "quality-no-lint"]) rmSync(join(EVALS, dir), { recursive: true, force: true });
for (const screen of SCREENS) {
  for (const lint of [true, false]) {
    const dir = lint ? join(EVALS, "quality", screen.name) : join(EVALS, "quality-no-lint", `${screen.name}-no-lint`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "case.yaml"), caseYaml(screen, lint));
    writeFileSync(join(dir, "fixture.sh"), fixture(screen, lint), { mode: 0o755 });
  }
}
console.log(`Wrote ${SCREENS.length * 2} cases under ${dirname(join(EVALS, "quality"))}`);
