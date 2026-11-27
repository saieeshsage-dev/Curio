import { Capacitor } from '@capacitor/core';

// Where the Curio server lives. The website talks to the server that served
// it (relative URLs). The Android app has no server of its own, so it uses the
// address saved in Settings, falling back to the one baked in at build time.

const API_BASE_KEY = 'curio-api-base';

export const isNativeApp = Capacitor.isNativePlatform();

function trimSlash(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export function getApiBase(): string {
  try {
    const saved = localStorage.getItem(API_BASE_KEY);
    if (saved && saved.trim()) return trimSlash(saved);
  } catch {
    // storage unavailable — fall through to the build default
  }
  return trimSlash((import.meta.env.VITE_API_BASE as string | undefined) || '');
}

export function setApiBase(url: string): void {
  const clean = trimSlash(url);
  try {
    if (clean) localStorage.setItem(API_BASE_KEY, clean);
    else localStorage.removeItem(API_BASE_KEY);
  } catch {
    // ignore — the address simply won't persist
  }
}

export function apiUrl(path: string): string {
  return getApiBase() + path;
}

// True when this build can reach a server at all (always on the web).
export function hasServerAddress(): boolean {
  return !isNativeApp || getApiBase().length > 0;
}
