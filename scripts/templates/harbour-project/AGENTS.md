# {{PROJECT_NAME}} — Agent Guide

Harbour **{{PROJECT_TYPE}}** project: {{PROJECT_TYPE_DESCRIPTION}}.

Read the platform [technical design](https://github.com/your-org/harbour/blob/main/harbour-technical-design.md) when integrating with the central shell, gateway, and SSO. Copy or link that document into a monorepo root if you use one.

## Architectural Principles

### Hexagonal (ports and adapters)

| Layer | Responsibility |
|-------|----------------|
| `src/domain/` | Entities, domain events, outbound port interfaces |
| `src/application/` | Use cases, inbound port interfaces |
| `src/infrastructure/` | Adapters (HTTP, messaging, persistence) |
| `src/presentation/` | UI or HTTP handlers (trim if unused) |

Dependencies point inward. Wire adapters in `src/bootstrap/`.

### Message-based events

- Domain events in `src/domain/events/`
- Integration contracts in `src/contracts/events/`
- Implement `MessageBusPort` in `src/infrastructure/messaging/`

### Service independence

- No shared database with other Harbour services
- Integrate via gateway, OIDC, and documented contracts in `src/contracts/`

## Repository Layout

See root `README.md`. Standard folders: `config/`, `docs/`, `plugins/` (optional), `scripts/`, `src/`, `tests/`.

### Documentation

| Path | Purpose |
|------|---------|
| `docs/heps/` | Harbour Enhancement Proposals (PEP-style); see HEP 0000 and `hep-template.md` |
| `docs/design/` | Repo-specific design; diagrams only inside explanatory markdown |

## Scaffolding sibling projects

From any Harbour repo that includes the scaffold script:

```bash
./scripts/scaffold-harbour-project.sh another-service-name
```

## Agent checklist

1. Place new logic in the correct hexagonal layer.
2. Extend ports before adapters.
3. Use `docs/heps/` for significant cross-service decisions; use `docs/design/` for repo flows (no orphan diagrams).
4. Keep changes minimal; match neighbouring code.
5. Never commit secrets.
