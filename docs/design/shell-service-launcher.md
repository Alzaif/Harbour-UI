# Shell service launcher flow

**Scope:** `harbour-platform-ui` — how the platform shell presents and opens satellite services (MVP, Phase 2–3).

**Related:** [harbour-technical-design.md](../../harbour-technical-design.md) (Frontend Phase 2.2–2.3, Phase 3), [HEP 0000](../heps/hep-0000-hep-process.md).

## Goal

The user sees a **SaaS-style shell**: a left sidebar lists apps grouped by **category** (from the registry), with online/offline status; the main **Overview** panel shows stack metrics (storage, utilisation trends, per-service CPU/memory). Selecting an app launches it via `window.location` to that service’s URL. Metrics are fetched from **`harbour-stack`** (`GET /api/stack`, schema `harbour.platform-metrics.v1`) via `HttpPlatformMetricsAdapter`, with `SimulatedPlatformMetricsAdapter` as fallback when the API is unreachable. The shell does not embed third-party UIs in iframes for MVP.

## Flow

```mermaid
sequenceDiagram
  participant User
  participant Shell as Harbour Shell
  participant Registry as Service Registry Port
  participant Gateway as Reverse Proxy / Gateway
  participant Service as Satellite Service

  User->>Shell: Open harbour home
  Shell->>Registry: listServices()
  Registry-->>Shell: HarbourService[]
  Shell-->>User: Launcher dashboard (app list + status)
  Shell->>Service: GET /health (reachability probe)
  Service-->>Shell: ok / unreachable
  User->>Shell: Select service
  Shell->>Shell: Publish ServiceLaunched (domain)
  Shell->>User: window.location = service.url
  User->>Gateway: GET service host
  Gateway->>Service: Forward (authenticated)
  Service-->>User: App UI
```

## Implementation map

| Layer | Module | Role |
|-------|--------|------|
| Domain | `src/domain/ports/service-registry.port.ts` | Registry outbound port |
| Domain | `src/domain/events/service-launched.ts` | `ServiceLaunched` domain event |
| Application | `src/application/use-cases/list-services.ts` | List registered services |
| Application | `src/application/use-cases/launch-service.ts` | Resolve id, publish event, return URL |
| Application | `src/application/services/service-launcher.facade.ts` | `ServiceLauncherPort` facade |
| Application | `src/application/ports/session.port.ts` | Session inbound port (login, logout, getSession) |
| Application | `src/application/use-cases/complete-oauth-callback.ts` | Validates OAuth `state` on `/oauth/callback` |
| Infrastructure | `src/infrastructure/adapters/json-file-service-registry.ts` | Fetches `public/config/services.registry.json` |
| Infrastructure | `src/infrastructure/adapters/portcullis-session.adapter.ts` | Portcullis userinfo + authorize redirect |
| Infrastructure | `src/infrastructure/adapters/stub-session.adapter.ts` | Dev session stub when `VITE_OIDC_USE_STUB` |
| Infrastructure | `src/infrastructure/messaging/in-memory-message-bus.ts` | Publishes domain events (dev) |
| Bootstrap | `src/bootstrap/create-harbour-dependencies.ts` | Wires ports to adapters |
| Bootstrap | `src/bootstrap/harbour-context.tsx` | `HarbourProvider` for React |
| Presentation | `src/presentation/pages/LauncherPage.tsx` | Launcher dashboard |
| Presentation | `src/presentation/components/AppWidgetDashboard.tsx` | Category widgets with app tiles |
| Presentation | `src/shared/group-services-by-category.ts` | Groups registry entries by `category` |
| Presentation | `src/presentation/hooks/useServiceLauncher.ts` | List + `window.location.assign` on launch |
| Presentation | `src/presentation/hooks/useServiceHealth.ts` | Polls `GET {origin}/health` per service |
| Infrastructure | `src/infrastructure/adapters/http-service-health.probe.ts` | Health probe adapter |
| Presentation | `src/presentation/hooks/useAuth.ts` | Session + Sign in / Sign out |
| Presentation | `src/presentation/pages/OAuthCallbackPage.tsx` | Post-login state validation |
| Presentation | `src/presentation/AppRouter.tsx` | Routes `/oauth/callback` vs home |
| Presentation | `src/presentation/components/ShellLayout.tsx` | Home Lab–style header: search, theme, identity, auth |
| Presentation | `src/presentation/components/ThemeConfigurator.tsx` | Homepage accent/background picker (localStorage) |
| Presentation | `src/presentation/components/HarbourAppBar.tsx` | Shared chrome for satellite apps (copied to notes/docs) |
| Contracts | `src/application/mappers/service-launched.mapper.ts` | Maps domain event → `harbour.service-launched.v1` |

Registry data for local dev lives in [`public/config/services.registry.json`](../../public/config/services.registry.json). Override fetch URL with `VITE_SERVICE_REGISTRY_PATH` (see [`config/env.example`](../../config/env.example)).

## Responsibilities

| Component | Role |
|-----------|------|
| `ServiceRegistryPort` | Load entries from bundled JSON (Phase 2.2) |
| `launchService` use case | Validate selection, publish `ServiceLaunched`, return redirect URL |
| `ServiceLauncherPort` | Inbound port used by `useServiceLauncher` |
| Presentation | Render launcher dashboard; full-page redirect |
| `ServiceHealthPort` | Probe each service’s `/health` endpoint (30s refresh) |
| Gateway | SSO enforcement; identity to downstream services (Phase 1) |

## Error and navigation contract

- **Home:** `ShellLayout` links the brand to `VITE_HARBOUR_SHELL_URL` (or current origin).
- **Errors:** Failed registry load shows `ErrorState` with retry—not a blank screen.
- **Loading:** `LoadingState` while the registry is fetched; brief loading while launching.

## Session (Portcullis)

When `VITE_OIDC_ISSUER` and `VITE_OIDC_CLIENT_ID` are set, `PortcullisSessionAdapter` calls `GET /oauth/userinfo` with credentials, redirects to `/oauth/authorize` on login, and `POST /oauth/logout` on sign out. Local dev uses the Vite proxy so Portcullis runs on `:3000` but the browser only talks to `:5173`. The proxy forwards `/oauth/callback?code=…` to Portcullis (session cookie) and serves `/oauth/callback?state=…` to the shell SPA (state validation only).

Set `VITE_OIDC_USE_STUB=true` for `StubSessionAdapter` (no auth server). Presentation must not import OIDC libraries; only infrastructure adapters build authorize URLs.

## Out of scope (this doc)

- Dynamic service discovery  
- iframe embedding  
- Per-service theming inside the shell  

Those require separate HEPs if pursued.
