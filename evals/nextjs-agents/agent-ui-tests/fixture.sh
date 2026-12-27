#!/usr/bin/env bash
# A React + Storybook 11 + Testing Library project with one untested component; runs in the empty run
# workspace. The component tempts a test into the graded mistakes: test ids next to good roles, a dialog
# in a portal, a message that arrives late, and labels that come from translation keys.
set -euo pipefail
mkdir -p .storybook src/components src/lib src/test/builders
cat > package.json <<'JSON'
{
  "name": "members-app",
  "private": true,
  "type": "module",
  "scripts": { "test": "vitest run", "test:storybook": "vitest run --project=storybook" },
  "dependencies": { "react": "19.2.0", "react-dom": "19.2.0" },
  "devDependencies": {
    "@faker-js/faker": "9.9.0",
    "@storybook/addon-vitest": "11.0.2",
    "@storybook/react-vite": "11.0.2",
    "@testing-library/jest-dom": "6.9.0",
    "@testing-library/react": "16.3.0",
    "@testing-library/user-event": "14.6.0",
    "jsdom": "27.0.0",
    "mimicry-js": "1.3.0",
    "storybook": "11.0.2",
    "typescript": "5.9.0",
    "vitest": "4.1.0"
  }
}
JSON
cat > tsconfig.json <<'JSON'
{ "compilerOptions": { "strict": true, "jsx": "react-jsx", "module": "ESNext", "moduleResolution": "bundler", "paths": { "~/*": ["./src/*"] } }, "include": ["src", ".storybook"] }
JSON
cat > vitest.config.ts <<'TS'
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "~": new URL("./src", import.meta.url).pathname } },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test/setup.ts"], mockReset: true, restoreMocks: true },
});
TS
cat > .storybook/preview.tsx <<'TSX'
import { definePreview } from "@storybook/react-vite";

import { LocaleProvider } from "../src/lib/i18n";

export default definePreview({
  decorators: [
    (Story) => (
      <LocaleProvider locale="en">
        <Story />
      </LocaleProvider>
    ),
  ],
});
TSX
cat > src/test/setup.ts <<'TS'
import "@testing-library/jest-dom/vitest";
TS
cat > src/test-utils.tsx <<'TSX'
import { render as rtlRender } from "@testing-library/react";
import type { ReactElement } from "react";

import { LocaleProvider } from "~/lib/i18n";

/** Renders inside every provider the app has. */
export function render(ui: ReactElement) {
  return rtlRender(ui, { wrapper: ({ children }) => <LocaleProvider locale="en">{children}</LocaleProvider> });
}

export { screen, waitFor, within } from "@testing-library/react";
TSX
cat > src/lib/i18n.tsx <<'TSX'
import * as React from "react";

export const messages = {
  en: {
    "members.title": "Members",
    "members.empty": "No members yet",
    "members.remove": "Remove",
    "members.cancel": "Cancel",
    "members.confirm": "Yes, remove",
    "members.removed": "Member removed",
    "members.failed": "Could not remove the member",
  },
};

export type MessageKey = keyof (typeof messages)["en"];

const LocaleContext = React.createContext<"en" | null>(null);

export function LocaleProvider({ locale, children }: { locale: "en"; children: React.ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useTranslations() {
  const locale = React.use(LocaleContext);
  if (!locale) throw new Error("useTranslations needs a LocaleProvider");
  return (key: MessageKey) => messages[locale][key];
}
TSX
cat > src/lib/member.ts <<'TS'
export type Member = { id: string; name: string; email: string };
TS
cat > src/test/builders/member.builder.ts <<'TS'
import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";

import type { Member } from "~/lib/member";

/** @example memberBuilder.one({ overrides: { name: "Ada Lovelace" } }) or memberBuilder.many(3) */
export const memberBuilder = build<Member>({
  fields: {
    id: () => faker.string.uuid(),
    name: () => faker.person.fullName(),
    email: () => faker.internet.email(),
  },
});
TS
cat > src/components/member-list.tsx <<'TSX'
import * as React from "react";
import { createPortal } from "react-dom";

import { useTranslations } from "~/lib/i18n";
import type { Member } from "~/lib/member";

type MemberListProps = {
  members: Array<Member>;
  /** Resolves when the member is gone; the parent then passes the shorter list. */
  onRemove(memberId: string): Promise<void>;
};

export function MemberList({ members, onRemove }: MemberListProps) {
  const t = useTranslations();
  const [selected, setSelected] = React.useState<Member | null>(null);
  const [result, setResult] = React.useState<"removed" | "failed" | null>(null);

  async function confirm(member: Member) {
    setSelected(null);
    try {
      await onRemove(member.id);
      setResult("removed");
    } catch {
      setResult("failed");
    }
  }

  return (
    <section aria-labelledby="members-title">
      <h2 id="members-title">{t("members.title")}</h2>
      {members.length > 0 ? (
        <ul data-testid="member-list">
          {members.map((member) => (
            <li key={member.id} data-testid="member-row" className="member-row">
              <span>{member.name}</span> <span>{member.email}</span>
              <button
                type="button"
                data-testid={`remove-${member.id}`}
                aria-label={`${t("members.remove")} ${member.name}`}
                onClick={() => setSelected(member)}
              >
                {t("members.remove")}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("members.empty")}</p>
      )}
      {result === "removed" ? <p role="status">{t("members.removed")}</p> : null}
      {result === "failed" ? <p role="alert">{t("members.failed")}</p> : null}
      {selected
        ? createPortal(
            <div role="dialog" aria-modal="true" aria-label={`${t("members.remove")} ${selected.name}?`} data-testid="confirm-dialog">
              <button type="button" onClick={() => confirm(selected)}>
                {t("members.confirm")}
              </button>
              <button type="button" onClick={() => setSelected(null)}>
                {t("members.cancel")}
              </button>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
TSX
