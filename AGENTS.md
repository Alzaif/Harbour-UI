---
description: 
alwaysApply: true
---

# Harbour — Agent Guide

This document guides AI agents and contributors working on **Harbour** projects. Read `harbour-technical-design.md` for product phases and infrastructure plans.

## What Harbour Is

Harbour is a self-hosted personal/family platform that:

- Provides a **single UI shell** (Wii-style channel grid home, Channels/Overview nav, identity context)
- Enforces **central SSO** and routing via a gateway
- Connects to **independent services** over VPN and local networks
- Favours **explicit integration** over magic discovery (especially in early phases)

This repository (`harbour-platform-ui`) is the **platform shell** — light on backend, focused on presentation and orchestration. Default home is the rounded **channel grid** (`AppWidgetDashboard`); the sidebar is Channels + Overview (search filters channels), not a per-app list. Overview shows stack metrics as a secondary view. Business data and heavy logic live in separate service repos.

## Architectural Principles

### Hexagonal (ports and adapters)

Dependencies point **inward**. The centre does not import frameworks or I/O.

| Layer | Responsibility | May depend on |
|-------|----------------|---------------|
| `src/domain/` | Entities, value objects, domain events, outbound port **interfaces** | Nothing outside domain |
| `src/application/` | Use cases, orchestration, inbound port **interfaces** | Domain only |
| `src/infrastructure/` | Adapters: HTTP, OIDC, message bus, storage, service registry clients | Application + domain ports |
| `src/presentation/` | UI (React), routing, view models | Application ports (via hooks/facades), never infrastructure directly |

**Rule:** Presentation and infrastructure both implement or consume **ports** defined in domain/application. Wire adapters in a composition root (e.g. `src/bootstrap/` or app entry), not inside use cases.

### Message-based events

Prefer **async, message-style** integration for cross-boundary behaviour:

- **Domain events** — things that happened in the core model (`ServiceLaunched`, `SessionExpired`). Live in `src/domain/events/`.
- **Integration events** — payloads for other apps/services; define stable schemas in `src/contracts/events/`.
- **Ports** — `EventPublisher`, `EventSubscriber` (or `MessageBus`) in `src/domain/ports/` or `src/application/ports/`; implement in `src/infrastructure/messaging/`.

Use events for notifications and side effects, not for synchronous request/response. Call use cases directly when you need an immediate result in the same app.

### Service independence

- No shared database between Harbour and satellite services
- Platform owns **auth, routing, shell**; services own their data and APIs
- Integrate via documented **contracts** (`src/contracts/`), env config, and the gateway — not shared code imports across repos

### Minimal backend in the shell

- Prefer BFF-style thin endpoints only when the browser cannot call a service safely
- Default: static/SPA + gateway-proxied services + OIDC in the browser or gateway headers
- Do not add a platform database for app data in this repo

## Repository Layout

```
.
├── AGENTS.md                 # This file
├── harbour-technical-design.md
├── README.md
├── config/                   # Static config schemas, env examples (no secrets)
├── docs/
│   ├── heps/                 # Harbour Enhancement Proposals (PEP-style)
│   └── design/               # Repo-specific design docs (diagrams need context)
├── scripts/
│   ├── scaffold-harbour-project.sh
│   └── templates/harbour-project/
├── src/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   ├── presentation/
│   ├── contracts/            # Plugin & integration contracts (stable outward API)
│   ├── bootstrap/            # Composition root / DI wiring
│   └── shared/               # Cross-cutting types/utils with no business meaning
├── plugins/                  # Optional local plugin manifests (see plugins/README.md)
└── tests/
    ├── unit/
    ├── integration/
    └── contract/
```

### Where to put new code

| Task | Location |
|------|----------|
| New business rule or entity | `src/domain/` |
| New user flow / orchestration | `src/application/use-cases/` |
| New API client, bus, or OIDC adapter | `src/infrastructure/adapters/` |
| New screen or component | `src/presentation/` |
| Stable event/API shape for other services | `src/contracts/` |
| Register a satellite app on the channel grid | Application use case + `config/services.registry.json` (when introduced) |
| Significant cross-service or contract decision | `docs/heps/hep-NNNN-*.md` (see `docs/heps/hep-template.md`) |
| Repo-specific flow or architecture diagram | `docs/design/*.md` (embed Mermaid or link assets; no orphan diagrams) |

## Documentation

| Kind | Location | Use when |
|------|----------|----------|
| Platform roadmap | `harbour-technical-design.md` | Phases, infra, whole-platform scope |
| HEP | `docs/heps/` | Numbered proposal with status, motivation, spec (PEP-style) |
| Design | `docs/design/` | How *this repo* works; every diagram inside explanatory markdown |
| Agent guide | `AGENTS.md` | Conventions for code and structure |

**HEPs** follow `docs/heps/hep-template.md` and [HEP 0000](docs/heps/hep-0000-hep-process.md). Update `docs/heps/README.md` index when adding a HEP.

**Design** docs must not be bare image files. Prefer Mermaid in markdown; if you add `.svg`/`.png`, reference them from a `.md` that states purpose and how to read them.

## Plugin and Service Integration

Other apps plug in through **contracts**, not by importing this repo’s internals:

1. **Service registry entry** — name, base URL, description, optional `requiredScopes` (see technical design Phase 2.2).
2. **Health contract** — consumers expect `GET /health` and `GET /version` on services (Phase 4).
3. **Events** — publish/subscribe using schemas under `src/contracts/events/`; version event types when breaking.
4. **Identity** — rely on gateway-injected headers or OIDC claims; do not reimplement login in services.

Add plugin manifests under `plugins/` only for local/dev extensions; production registry may move to config or a small API later.

## Coding Standards

- **TypeScript** for new shell code unless a service repo dictates otherwise
- **Functional React** components; colocate hooks that call use cases in `presentation/`
- **Explicit errors** — map infrastructure failures to application/domain errors; no silent `catch`
- **Tests** — unit test domain and use cases; contract tests for `src/contracts/`; integration tests for adapters behind ports
- **Logging** — structured JSON at infrastructure boundaries when backend endpoints exist

## What Not To Do

- Do not import `infrastructure` from `domain` or `application`
- Do not import `presentation` from `domain`
- Do not add auto-discovery of services without an explicit registry decision
- Do not share databases across services
- Do not embed satellite app UIs in iframes for MVP (redirect launch per technical design)

## Alignment With Phases

| Phase | This repo focus |
|-------|-----------------|
| 0–1 | Minimal; gateway/auth live in infra repos |
| 2 | Shell layout (channel grid home + Overview), auth-aware state, hardcoded service registry |
| 3 | Channel launch redirect to first real service |
| 4 | Health/version contracts, structured logging in any shell BFF |
| 5 | Event bus and registry evolution |

## Scaffolding New Projects

Use the same layout for new Harbour services (when language allows):

```bash
./scripts/scaffold-harbour-project.sh my-service-name [target-directory]
./scripts/new-hep.sh "Proposal title"   # new HEP in docs/heps/
```

Options: `--type service` (default) or `--type platform`. The script copies `scripts/templates/harbour-project/` and substitutes project metadata.

After scaffolding, update the new repo’s `README.md` and trim layers you do not need (e.g. drop `presentation/` for a headless API service).

To refresh the template after changing this repo’s layout:

```bash
./scripts/sync-harbour-template.sh
```

Then restore placeholder `AGENTS.md` and `README.md` under `scripts/templates/harbour-project/` from git if needed.

## Agent Workflow Checklist

1. Read `harbour-technical-design.md` for phase scope.
2. Identify the correct hexagonal layer before editing.
3. Add or extend **ports** before adapters.
4. Prefer **events** for cross-service notifications; use **use cases** for in-app flows.
5. For significant decisions, draft a **HEP** in `docs/heps/` before or with implementation.
6. Put repo-specific diagrams and flows in `docs/design/` with full written context.
7. Keep changes minimal — match existing patterns in the nearest folder.
8. Do not commit secrets; use `config/*.example` patterns only.
