#!/usr/bin/env bash
# Refresh scripts/templates/harbour-project from this repo's canonical layout.
# Run from repository root after structural changes.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE="${ROOT}/scripts/templates/harbour-project"

mkdir -p "$TEMPLATE"
for item in .gitignore config docs plugins src tests; do
  rsync -a --delete "${ROOT}/${item}/" "${TEMPLATE}/${item}/"
done
mkdir -p "${TEMPLATE}/scripts"
for script in scaffold-harbour-project.sh new-hep.sh; do
  cp "${ROOT}/scripts/${script}" "${TEMPLATE}/scripts/${script}"
  chmod +x "${TEMPLATE}/scripts/${script}"
done

echo "Synced template to ${TEMPLATE}"
echo "Preserve templated AGENTS.md and README.md in ${TEMPLATE} (with {{PLACEHOLDERS}})."
echo "docs/heps and docs/design are copied as-is; re-copy scripts/new-hep.sh to template if you change it."
