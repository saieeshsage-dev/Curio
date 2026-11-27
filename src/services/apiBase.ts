import { Capacitor } from '@capacitor/core';

// Where the Curio backend lives. By default both the website and the Android
// app use the Supabase Edge Function, so no computer needs to be running.
//   - VITE_API_BASE at build time overrides it; set it to an empty value
//     (VITE_API_BASE=) to use the local dev server that `pnpm dev` starts.
//   - An address saved in the app's Sync & Devices screen overrides both.

export const SUPABASE_API_BASE = 'https://rlbncjvtovriadyagwqs.supabase.co/functions/v1/curio-api';

const API_BASE_KEY = 'curio-api-base';

export const isNativeApp = Capacitor.isNativePlatform();

function trimSlash(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function buildDefault(): string {
  const configured = import.meta.env.VITE_API_BASE as string | undefined;
  return configured === undefined ? SUPABASE_API_BASE : trimSlash(configured);
}

export function getApiBase(): string {
  try {
    const saved = localStorage.getItem(API_BASE_KEY);
    if (saved && saved.trim()) return trimSlash(saved);
  } catch {
    // storage unavailable — fall through to the build default
  }
  return buildDefault();
}

// Saving an empty value returns to the default server.
export function setApiBase(url: string): void {
  const clean = trimSlash(url);
  try {
    if (clean && clean !== buildDefault()) localStorage.setItem(API_BASE_KEY, clean);
    else localStorage.removeItem(API_BASE_KEY);
  } catch {
    // ignore — the address simply won't persist
  }
}

export function apiUrl(path: string): string {
  return getApiBase() + path;
}

// True when this build can reach a server at all.
export function hasServerAddress(): boolean {
  return !isNativeApp || getApiBase().length > 0;
}
