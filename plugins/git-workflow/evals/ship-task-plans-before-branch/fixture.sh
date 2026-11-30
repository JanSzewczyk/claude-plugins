#!/usr/bin/env bash
# Builds a one-commit repository on main whose CI workflow runs on Node 20.
# Nothing here depends on the network, a package manager, or the host repo.
set -euo pipefail

git init -q -b main
git config user.email "eval@example.com"
git config user.name "Eval"

mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'YML'
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm test
YML

git add .github/workflows/ci.yml
git commit -q -m "ci: add test workflow"
