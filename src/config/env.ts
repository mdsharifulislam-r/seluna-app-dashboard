const trimSlash = (v: string) => v.replace(/\/+$/, '');

export const API_BASE_URL = trimSlash(import.meta.env.VITE_API_BASE_URL ?? '');
export const SERVER_URL = trimSlash(import.meta.env.VITE_SERVER_URL ?? '');

if (!API_BASE_URL || !SERVER_URL) {
  console.warn('[seluna] VITE_API_BASE_URL and VITE_SERVER_URL must be set in .env');
}
