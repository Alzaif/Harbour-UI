# Presentation

React UI, routes, and view-specific hooks.

- `components/` — reusable UI (sidebar Channels/Overview nav, channel panels, shell chrome)
- `pages/` — route-level screens (channel-grid home + Overview toggle, errors)
- `hooks/` — thin wrappers that invoke use cases

Do not call HTTP or OIDC libraries directly — go through application ports wired in `bootstrap/`.
