/// <reference types="vite/client" />

declare global {
  interface Window {
    __HK_BGM?: unknown;
    __KAI_QA__?: Record<string, unknown>;
  }
}

export {};
