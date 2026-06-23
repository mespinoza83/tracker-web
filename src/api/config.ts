declare global {
  interface Window {
    __APP_CONFIG__?: {
      API_URL?: string;
    };
  }
}

const runtimeApiUrl = window.__APP_CONFIG__?.API_URL;

export const API_URL =
  runtimeApiUrl ||
  import.meta.env.VITE_API_URL ||
  "https://tracking-api-production-ea56.up.railway.app/api";
