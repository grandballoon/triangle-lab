// Feature flags: parts of the site built and kept working, but shown only
// when their flag is on. Each flag's default is set here, in code, so turning
// one on or off for everyone is a one-line change and a deploy.
//
// A browser can override the defaults, to try a hidden part on the real site
// or to see the site without one: open any page with `?flags=explain` to turn
// `explain` on, `?flags=-explain` to turn it off, several separated by commas.
// The override is kept in this browser (localStorage), so it lasts across
// pages and visits; `?flags=` with nothing after it clears it. Names that are
// not flags are ignored.
//
// The Worker reads the same defaults, and refuses what a flag that is off
// hides to everyone but the site's owner (worker/rules.ts `decide`), so a
// hidden part costs nothing however it is called, while the owner can still
// try it on the real site with an override.
//
// This file is pure, so the Worker can import it too; flags-browser.ts is the
// pages' shell, reading the page's address and storage.

/** Every flag, and whether it is on unless a browser overrides it. */
export const DEFAULT_FLAGS = {
  /** The Explain tab of a lesson's idea column (recall/explain-panel.ts). Hidden for now, and the Worker's /explain closed. */
  explain: false,
  /** "What is this like?", folded under a lesson's idea (lab/idea.ts). Hidden for now. */
  likes: false,
  /** A lesson's Uses tab (lab/idea.ts), and the home page's link to every lesson's uses (uses.html). Hidden for now. */
  uses: false,
} as const satisfies Record<string, boolean>;

export type Flag = keyof typeof DEFAULT_FLAGS;
export type Flags = Record<Flag, boolean>;
/** A browser's overrides: only the flags it sets. */
export type Overrides = Partial<Flags>;

/** The query parameter that sets a browser's overrides. */
export const FLAGS_PARAM = "flags";
/** Where a browser's overrides are kept, as `parseOverrides` reads them. */
export const FLAGS_STORAGE_KEY = "triangle-lab:flags";

const isFlag = (name: string): name is Flag => Object.hasOwn(DEFAULT_FLAGS, name);

/** The overrides in `text`, as `?flags=` takes it: `a,-b` turns `a` on and `b` off. Unknown names are dropped. */
export function parseOverrides(text: string): Overrides {
  const overrides: Overrides = {};
  for (const part of text.split(",")) {
    const item = part.trim();
    const off = item.startsWith("-");
    const name = off ? item.slice(1) : item;
    if (isFlag(name)) overrides[name] = !off;
  }
  return overrides;
}

/** `overrides` written as `parseOverrides` reads them. */
export function formatOverrides(overrides: Overrides): string {
  return (Object.keys(overrides) as Flag[]).map((name) => (overrides[name] ? name : `-${name}`)).join(",");
}

/**
 * The flags for a page, from the stored overrides and the page's `?flags=`
 * (null when it has none), and what to store afterwards: the address's
 * overrides replace the stored ones, and become the ones stored.
 */
export function resolveFlags(
  defaults: Flags,
  stored: string | null,
  query: string | null,
): { flags: Flags; store: string | null } {
  const text = query ?? stored ?? "";
  const overrides = parseOverrides(text);
  const store = query === null ? stored : formatOverrides(overrides) || null;
  return { flags: { ...defaults, ...overrides }, store };
}
