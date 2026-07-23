# Harbour Platform UI

Common shell for the Harbour platform. Default home is a **Wii-style channel grid** (no left sidebar): rounded app panels, top-bar brand/search, and a footer clock with Theme / Overview orbs. Overview is a secondary metrics view. Independent services integrate via explicit contracts, VPN/local networking, and the central gateway.

## Architecture

Hexagonal layout with message-based events where cross-boundary behaviour is needed. See [AGENTS.md](./AGENTS.md) and [harbour-technical-design.md](./harbour-technical-design.md).

## Layout

```
src/
  domain/          # Entities, domain events, port interfaces
  application/     # Use cases
  infrastructure/  # Adapters (HTTP, messaging, auth)
  presentation/    # React UI (Vite entry: presentation/main.tsx)
  contracts/       # Stable integration schemas
  bootstrap/       # Composition root (DI wiring, React providers)
```

## Prerequisites

- **Node.js 22+** and **npm** (e.g. via [fnm](https://github.com/Schniz/fnm): `fnm install 22 && fnm use 22`)

## Local development

### Shell only (stub session)

```bash
cp config/env.example .env.local
echo 'VITE_OIDC_USE_STUB=true' >> .env.local
npm install
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`). The header shows a fixed dev user with no Portcullis required.

### Shell + Portcullis (full auth)

Use two terminals. The Vite dev server proxies Portcullis auth routes to `:3000` (except the shell’s final `/oauth/callback?state=…`, which stays in the SPA). This keeps the `harbour_session` cookie on the shell origin.

**Terminal 1 — Portcullis** (from `../portcullis`):

```bash
cp config/env.example .env.local
# Issuer must match the browser-visible shell URL (Vite proxy)
PORTCULLIS_ISSUER=http://localhost:5173 npm run dev
```

**Terminal 2 — Platform UI**:

```bash
cp config/env.example .env.local
npm install
npm run dev
```

Open `http://localhost:5173`, click **Sign in**, pick a stub user (Alice or Bob), and confirm your name appears in the header.

Set `VITE_HARBOUR_SHELL_URL` in `.env.local` to match your eventual gateway host (e.g. `http://harbour.local`).

### Docker / harbour.local (full stack)

Use [harbour-infra](../harbour-infra) to run Traefik, Portcullis, and this UI behind `https://harbour.local`:

```bash
cd ../harbour-infra
./scripts/up.sh
```

Build the image alone:

```bash
docker build -t harbour/harbour-platform-ui:local \
  --build-arg VITE_OIDC_ISSUER=https://harbour.local \
  --build-arg VITE_OIDC_CLIENT_ID=harbour-shell \
  --build-arg VITE_HARBOUR_SHELL_URL=https://harbour.local \
  .
```

See [harbour-infra/docs/phase-0-setup.md](../harbour-infra/docs/phase-0-setup.md) for `/etc/hosts` entries and TLS notes.

### Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve production build locally |
| `npm test` | Run Vitest once |
| `npm run typecheck` | TypeScript project references |

### Service registry

Dev registry is served from [`public/config/services.registry.json`](public/config/services.registry.json). Copy or edit from [`config/services.registry.example.json`](config/services.registry.example.json) when adding entries.

Each entry uses:

- `id`: stable service id
- `name`: launcher label
- `url`: service origin/base URL
- `description`: card/help text
- `category` (optional): dashboard grouping label (`General` by default)
- `requiredScopes` (optional): scopes required to show the app

`requiredScopes` visibility semantics:

- omitted or empty array: visible to all signed-in users
- non-empty array: user must have **all** listed scopes

`url` is used in two places:

- launch target (`window.location.assign(url)`)
- reachability probe (`GET {url}/health`), so satellite apps should expose a `GET /health` endpoint that returns HTTP 200 when healthy

## New Harbour project

```bash
./scripts/scaffold-harbour-project.sh my-service-name
```

## Status

**Frontend Phase 2:** Vite + React shell with channel-grid home (Channels default; Overview for metrics), Portcullis session integration, and stub fallback via `VITE_OIDC_USE_STUB`. Docker image via `Dockerfile` + [harbour-infra](../harbour-infra). See [docs/design/shell-service-launcher.md](docs/design/shell-service-launcher.md).
