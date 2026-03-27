/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CANADA_POST_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}