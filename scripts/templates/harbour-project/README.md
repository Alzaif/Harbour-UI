# {{PROJECT_NAME}}

Harbour **{{PROJECT_TYPE}}** — {{PROJECT_TYPE_DESCRIPTION}}.

## Architecture

Hexagonal layout with message-based events for cross-boundary behaviour. See [AGENTS.md](./AGENTS.md).

## Status

Scaffold created {{YEAR}}. Implement features per the Harbour phased technical design.

## Development

1. Initialise your toolchain in this directory.
2. Copy `config/env.example` to `.env.local` (or equivalent) — never commit secrets.
3. Trim unused layers (e.g. `src/presentation/` for API-only services).
