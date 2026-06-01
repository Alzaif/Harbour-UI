# Harbour Platform — Technical Design Document (MVP → Iterative Expansion)

## 1. Overview

Harbour is a self-hosted personal/family application platform providing:

- Single entry-point dashboard (frontend shell)
- Central authentication (SSO)
- Reverse-proxied access to independently deployed services
- Service launcher experience (initially hardcoded registry)
- Consistent navigation and identity context across apps

Primary constraint for initial phase:
- Services are independent
- Integration is minimal and explicit (no auto-discovery yet)

---

## 2. High-Level Architecture

```
[ Browser ]
    ↓
[ Harbour UI Shell ]
    ↓
[ Reverse Proxy / Gateway ]
    ↓
[ Auth Layer (SSO) ]
    ↓
[ Individual Services ]
    ├── Notes Service
    ├── Tasks Service
    ├── Recipes Service
    └── etc
```

Core platform responsibilities:
- Authentication enforcement
- Routing to services
- Providing service entry UI
- Maintaining session state

---

## 3. Technology Assumptions

Frontend:
- React-based SPA (or equivalent component framework)

Backend/platform:
- Containerised services via Docker
- Reverse proxy (Caddy or Traefik)
- SSO provider such as Authentik or similar OIDC-compatible system

Infrastructure:
- Single host initially (Ryzen laptop)
- Optional Pi devices for DNS / VPN / auxiliary services

---

# PHASED DEVELOPMENT PLAN

---

# PHASE 0 — Foundation (Infrastructure Setup)

## Backend Phase 0.1 — Base Runtime

### Objectives
- Establish runtime environment for all services

### Components
- Docker runtime
- Docker Compose baseline stack
- Directory structure for services

### Structure
/harbour/
  /platform/
  /services/
  /infra/
  docker-compose.yml

### Deliverables
- Single machine can run multiple containers
- Services reachable internally via Docker network

---

## Backend Phase 0.2 — Reverse Proxy Setup

### Objectives
- Single ingress point for all services

### Responsibilities
- Route requests by hostname
- Terminate TLS (optional initially)
- Forward to internal containers

### Routing model (initial)
- notes.harbour.local
- tasks.harbour.local

### Deliverables
- One working reverse proxy
- At least one dummy service reachable externally

---

## Backend Phase 0.3 — DNS / Local Resolution

### Objectives
- Consistent internal domain naming

### Options
- Pi-hole (preferred if available)
- Local hosts file (temporary fallback)

### Deliverables
- *.harbour.local resolves correctly within network

---

# PHASE 1 — Authentication Core

## Backend Phase 1.1 — SSO Provider Integration

Recommended:
- Authentik (OIDC)

### Deliverables
- Login page accessible via /auth
- Successful login returns valid session/token

---

## Backend Phase 1.2 — Gateway Authentication Enforcement

### Deliverables
- No service accessible without authentication
- Identity available via headers/claims

---

# PHASE 2 — Harbour UI Shell

## Frontend Phase 2.1 — Shell Application

- Layout scaffold
- Auth-aware state
- Service launcher grid

---

## Frontend Phase 2.2 — Hardcoded Service Registry

```json
[
  {
    "name": "Notes",
    "url": "https://notes.harbour.local",
    "description": "Family notes"
  },
  {
    "name": "Tasks",
    "url": "https://tasks.harbour.local",
    "description": "Shared tasks"
  }
]
```

---

## Frontend Phase 2.3 — Navigation UX Contract

- Always return to Harbour home
- Consistent loading/error states

---

# PHASE 3 — First App Integration

## Backend
- Deploy first service (Notes or Tasks)
- Containerised + proxied + authenticated

## Frontend
- Launch service via redirect (no iframe)

---

# PHASE 4 — Platform Hardening

## Backend
- Standard service contract:
  - /health
  - /version
  - /api/*

- Structured JSON logging
- Deployment standardisation

---

# PHASE 5 — Expansion

- Dashboard enhancements
- Optional event system
- Service registry evolution

---

# DESIGN CONSTRAINTS

- Services are independent
- Platform owns auth + routing + shell
- No early over-abstraction
- No shared DB between services
- SSO enforced centrally

---

# MVP DEFINITION

- Single login
- Dashboard with hardcoded apps
- One real integrated service
- Reverse proxy routing
- Running on single host
