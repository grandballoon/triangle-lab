// Feature flags as a page reads them (flags.ts): the defaults, overridden by
// this browser's stored overrides or the page's `?flags=`, read once per page.

import { DEFAULT_FLAGS, FLAGS_PARAM, FLAGS_STORAGE_KEY, resolveFlags, type Flag, type Flags } from "./flags.ts";

let resolved: Flags | null = null;

/** Whether `name` is on for this page. */
export function flag(name: Flag): boolean {
  resolved ??= readFlags();
  return resolved[name];
}

function readFlags(): Flags {
  const query = new URLSearchParams(location.search).get(FLAGS_PARAM);
  const stored = readStored();
  const { flags, store } = resolveFlags(DEFAULT_FLAGS, stored, query);
  if (store !== stored) writeStored(store);
  return flags;
}

function readStored(): string | null {
  try {
    return localStorage.getItem(FLAGS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStored(value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(FLAGS_STORAGE_KEY);
    else localStorage.setItem(FLAGS_STORAGE_KEY, value);
  } catch {
    // Storage blocked: the override lasts for this page only.
  }
}
