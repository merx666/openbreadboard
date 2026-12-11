// Player progress backup: solved boards, the workshop career profile and bench preferences live in
// localStorage only, so clearing site data loses them. These helpers move them to / from a JSON file.
// Installed mods (IndexedDB) are not included: they are reinstalled from their .zip files.

export const PROGRESS_FORMAT = 'openbreadboard-progress/1';

/** Keys that make up the player's progress and preferences, in storage order. */
export const PROGRESS_KEYS = [
  'pcbfix_solved',
  'openbreadboard_workshop_profile',
  'openbreadboard_lang',
  'pcbfix_solver',
  'pcbfix_invert_orbit',
  'pcbfix_tut_dismissed',
  'pcbfix_portrait_ok',
] as const;

/** Older builds stored these under another name; exported under the current one. */
const LEGACY_KEYS: Partial<Record<(typeof PROGRESS_KEYS)[number], string[]>> = {
  openbreadboard_workshop_profile: ['deadboard_workshop_profile'],
  openbreadboard_lang: ['liveboard_lang', 'deadboard_lang'],
};

/** Values stored as JSON must still parse to the right shape, or the import is refused. */
const JSON_SHAPES: Partial<Record<(typeof PROGRESS_KEYS)[number], (v: unknown) => boolean>> = {
  pcbfix_solved: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  openbreadboard_workshop_profile: (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
};

const MAX_VALUE_LENGTH = 1_000_000;

export interface ProgressFile {
  format: typeof PROGRESS_FORMAT;
  exportedAt: string;
  data: Record<string, string>;
}

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type ProgressImportErrorCode = 'not-json' | 'wrong-format' | 'no-data' | 'bad-value' | 'storage';

/** An import that was refused; `code` (and `key`) let the UI explain it in the player's language. */
export class ProgressImportError extends Error {
  constructor(
    readonly code: ProgressImportErrorCode,
    message: string,
    readonly key?: string,
  ) {
    super(message);
    this.name = 'ProgressImportError';
  }
}

/** Solves this tab could not write to storage yet (see recordSolved); shared so a backup includes them. */
export const pendingSolves = new Set<string>();

/**
 * Collects the progress keys into a backup. `unsaved` holds values this tab keeps only in memory
 * because a write failed (e.g. the career); they take the place of the older stored ones.
 */
export function exportProgress(storage: KV, now = new Date(), unsaved: Partial<Record<(typeof PROGRESS_KEYS)[number], string>> = {}, pending: ReadonlySet<string> = pendingSolves): ProgressFile {
  const data: Record<string, string> = {};
  for (const key of PROGRESS_KEYS) {
    const value = unsaved[key] ?? storage.getItem(key) ?? (LEGACY_KEYS[key] ?? []).map((k) => storage.getItem(k)).find((v) => v !== null) ?? null;
    if (value !== null) data[key] = value;
  }
  if (pending.size) {
    let solved: unknown = [];
    try {
      solved = JSON.parse(data.pcbfix_solved ?? '[]');
    } catch {
      // unreadable list: the pending solves alone
    }
    const list = Array.isArray(solved) ? solved.filter((x): x is string => typeof x === 'string') : [];
    data.pcbfix_solved = JSON.stringify([...new Set([...list, ...pending])]);
  }
  return { format: PROGRESS_FORMAT, exportedAt: now.toISOString(), data };
}

/**
 * Checks a progress file and makes it the current progress: every progress key (and its legacy
 * names) not in the file is cleared, so nothing from the old progress mixes in. Throws with a
 * readable reason, leaving storage as it was, if the file is invalid or a write fails.
 * Returns how many entries were restored.
 */
export function importProgress(storage: KV, text: string): number {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ProgressImportError('not-json', 'not a JSON file');
  }
  const file = parsed as Partial<ProgressFile> | null;
  if (!file || typeof file !== 'object' || file.format !== PROGRESS_FORMAT) throw new ProgressImportError('wrong-format', `not an ${PROGRESS_FORMAT} file`);
  if (!file.data || typeof file.data !== 'object' || Array.isArray(file.data)) throw new ProgressImportError('no-data', 'missing data');

  const known = new Set<string>(PROGRESS_KEYS);
  const entries: [string, string][] = [];
  for (const [key, value] of Object.entries(file.data)) {
    if (!known.has(key)) continue; // ignore keys from newer versions
    if (typeof value !== 'string' || value.length > MAX_VALUE_LENGTH) throw new ProgressImportError('bad-value', `invalid value for ${key}`, key);
    const shape = JSON_SHAPES[key as (typeof PROGRESS_KEYS)[number]];
    if (shape) {
      let v: unknown;
      try {
        v = JSON.parse(value);
      } catch {
        throw new ProgressImportError('bad-value', `invalid value for ${key}`, key);
      }
      if (!shape(v)) throw new ProgressImportError('bad-value', `invalid value for ${key}`, key);
    }
    entries.push([key, value]);
  }
  const allKeys = [...PROGRESS_KEYS, ...Object.values(LEGACY_KEYS).flat()];
  const before = new Map(allKeys.map((k) => [k, storage.getItem(k)]));
  try {
    for (const key of allKeys) storage.removeItem(key);
    for (const [key, value] of entries) storage.setItem(key, value);
  } catch (e) {
    // e.g. storage quota: drop the partial import first (it may hold the space), then put the previous progress back
    for (const key of allKeys) {
      try {
        storage.removeItem(key);
      } catch {
        // best effort
      }
    }
    for (const [key, value] of before) {
      if (value === null) continue;
      try {
        storage.setItem(key, value);
      } catch {
        // best effort
      }
    }
    throw new ProgressImportError('storage', `could not write to browser storage (${e instanceof Error ? e.message : String(e)})`);
  }
  return entries.length;
}

/**
 * Marks a scenario as solved. Storage is the source of truth (another tab may have restored a
 * backup since this one loaded), so the list is re-read first. Solves whose earlier write failed
 * are kept in `pending` and included in the next write that succeeds.
 */
export function recordSolved(storage: KV, id: string, pending: Set<string> = pendingSolves): Set<string> {
  let solved: Set<string> | null = null;
  try {
    const stored: unknown = JSON.parse(storage.getItem('pcbfix_solved') ?? '[]');
    if (Array.isArray(stored)) solved = new Set(stored.filter((x): x is string => typeof x === 'string'));
  } catch {
    // unreadable storage: rely on what this tab knows
  }
  pending.add(id);
  const next = new Set([...(solved ?? []), ...pending]);
  try {
    storage.setItem('pcbfix_solved', JSON.stringify([...next]));
    pending.clear();
  } catch {
    // keep the solve in `pending` and retry it with the next one
  }
  return next;
}
