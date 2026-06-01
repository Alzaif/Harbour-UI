/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HARBOUR_SHELL_URL?: string;
  readonly VITE_OIDC_ISSUER?: string;
  readonly VITE_OIDC_CLIENT_ID?: string;
  readonly VITE_OIDC_USE_STUB?: string;
  readonly VITE_PORTCULLIS_PROXY_TARGET?: string;
  readonly VITE_SERVICE_REGISTRY_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
