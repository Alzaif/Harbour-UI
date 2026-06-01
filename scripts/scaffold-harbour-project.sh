#!/usr/bin/env bash
# Scaffold a new Harbour project with the standard hexagonal layout.
# Usage: ./scripts/scaffold-harbour-project.sh <project-name> [target-dir] [--type platform|service]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_DIR="${SCRIPT_DIR}/templates/harbour-project"
PROJECT_TYPE="service"

usage() {
  cat <<'EOF'
Usage: scaffold-harbour-project.sh <project-name> [target-directory] [options]

Creates a new Harbour repository with the standard hexagonal directory layout,
AGENTS.md, docs/heps (HEP process + template), docs/design, config examples,
and TypeScript port stubs (when using the default template).

Arguments:
  project-name       Human-readable name (e.g. "Notes Service" or harbour-notes)
  target-directory   Optional output path (default: ../<slug>)

Options:
  --type platform    UI shell / platform front-end (keeps full presentation layer)
  --type service     Headless or API-first service (default; same layout, trim UI as needed)
  -h, --help         Show this help

Examples:
  ./scripts/scaffold-harbour-project.sh harbour-notes
  ./scripts/scaffold-harbour-project.sh "Tasks API" ../harbour-tasks --type service
  ./scripts/scaffold-harbour-project.sh harbour-platform-ui . --type platform
EOF
}

slugify() {
  echo "$1" \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g; s/-+/-/g'
}

titlecase() {
  echo "$1" | sed -E 's/-/ /g; s/\b(.)/\u\1/g'
}

replace_placeholders() {
  local root="$1"
  local project_name="$2"
  local project_slug="$3"
  local project_type="$4"
  local type_label type_description

  if [[ "$project_type" == "platform" ]]; then
    type_label="platform"
    type_description="Harbour platform shell (UI, launcher, light orchestration)"
  else
    type_label="service"
    type_description="Harbour satellite service (independent deployable)"
  fi

  while IFS= read -r -d '' file; do
  if grep -q '{{PROJECT_' "$file" 2>/dev/null; then
      sed -i \
        -e "s/{{PROJECT_NAME}}/${project_name}/g" \
        -e "s/{{PROJECT_SLUG}}/${project_slug}/g" \
        -e "s/{{PROJECT_TYPE}}/${type_label}/g" \
        -e "s/{{PROJECT_TYPE_DESCRIPTION}}/${type_description}/g" \
        -e "s/{{YEAR}}/$(date +%Y)/g" \
        "$file"
    fi
  done < <(find "$root" -type f \( -name '*.md' -o -name 'README*' \) -print0)
}

main() {
  local positional=()
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --type)
        PROJECT_TYPE="${2:?--type requires platform or service}"
        shift 2
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        positional+=("$1")
        shift
        ;;
    esac
  done

  if [[ ${#positional[@]} -lt 1 ]]; then
    usage >&2
    exit 1
  fi

  if [[ "$PROJECT_TYPE" != "platform" && "$PROJECT_TYPE" != "service" ]]; then
    echo "error: --type must be 'platform' or 'service'" >&2
    exit 1
  fi

  if [[ ! -d "$TEMPLATE_DIR" ]]; then
    echo "error: template not found at ${TEMPLATE_DIR}" >&2
    echo "Run from harbour-platform-ui repo or restore scripts/templates/harbour-project" >&2
    exit 1
  fi

  local raw_name="${positional[0]}"
  local project_slug
  project_slug="$(slugify "$raw_name")"
  local project_name
  if [[ "$raw_name" == "$project_slug" ]]; then
    project_name="$(titlecase "$project_slug")"
  else
    project_name="$raw_name"
  fi

  local target
  if [[ ${#positional[@]} -ge 2 ]]; then
    target="${positional[1]}"
  else
    target="$(cd "${SCRIPT_DIR}/../.." && pwd)/${project_slug}"
  fi

  if [[ -e "$target" ]] && [[ "$(ls -A "$target" 2>/dev/null)" ]]; then
    echo "error: target directory exists and is not empty: ${target}" >&2
    exit 1
  fi

  mkdir -p "$target"
  cp -a "${TEMPLATE_DIR}/." "$target/"
  replace_placeholders "$target" "$project_name" "$project_slug" "$PROJECT_TYPE"

  if [[ "$PROJECT_TYPE" == "service" ]]; then
    mkdir -p "${target}/src/presentation"
    if [[ ! -f "${target}/src/presentation/README.md" ]]; then
      cat > "${target}/src/presentation/README.md" <<'EOF'
# Presentation

Optional for API-only services. Remove this folder if unused, or add HTTP handlers
that implement application inbound ports.
EOF
    fi
  fi

  echo "Created Harbour ${PROJECT_TYPE} project: ${target}"
  echo "  Name: ${project_name}"
  echo "  Slug: ${project_slug}"
  echo ""
  if [[ -f "${SCRIPT_DIR}/new-hep.sh" ]]; then
    cp "${SCRIPT_DIR}/new-hep.sh" "${target}/scripts/new-hep.sh"
    chmod +x "${target}/scripts/new-hep.sh"
  fi

  echo "Next steps:"
  echo "  1. cd ${target}"
  echo "  2. Read AGENTS.md and trim layers you do not need"
  echo "  3. Review docs/heps/ (HEP 0000) and docs/design/ before adding diagrams"
  echo "  4. Initialise your language toolchain (e.g. npm init, go mod init)"
  echo "  5. New HEP: ./scripts/new-hep.sh \"Your proposal title\""
}

main "$@"
