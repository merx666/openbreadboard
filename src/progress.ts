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

type KV = Pick<Storage, 'getItem' | 'setItem'>;

export function exportProgress(storage: KV, now = new Date()): ProgressFile {
  const data: Record<string, string> = {};
  for (const key of PROGRESS_KEYS) {
    const value = storage.getItem(key) ?? (LEGACY_KEYS[key] ?? []).map((k) => storage.getItem(k)).find((v) => v !== null) ?? null;
    if (value !== null) data[key] = value;
  }
  return { format: PROGRESS_FORMAT, exportedAt: now.toISOString(), data };
}

/**
 * Checks a progress file and writes it to storage. Throws with a readable reason (and writes
 * nothing) if the file is not a valid progress backup. Returns how many entries were restored.
 */
export function importProgress(storage: KV, text: string): number {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('not a JSON file');
  }
  const file = parsed as Partial<ProgressFile> | null;
  if (!file || typeof file !== 'object' || file.format !== PROGRESS_FORMAT) throw new Error(`not an ${PROGRESS_FORMAT} file`);
  if (!file.data || typeof file.data !== 'object' || Array.isArray(file.data)) throw new Error('missing data');

  const known = new Set<string>(PROGRESS_KEYS);
  const entries: [string, string][] = [];
  for (const [key, value] of Object.entries(file.data)) {
    if (!known.has(key)) continue; // ignore keys from newer versions
    if (typeof value !== 'string' || value.length > MAX_VALUE_LENGTH) throw new Error(`invalid value for ${key}`);
    const shape = JSON_SHAPES[key as (typeof PROGRESS_KEYS)[number]];
    if (shape) {
      let v: unknown;
      try {
        v = JSON.parse(value);
      } catch {
        throw new Error(`invalid value for ${key}`);
      }
      if (!shape(v)) throw new Error(`invalid value for ${key}`);
    }
    entries.push([key, value]);
  }
  for (const [key, value] of entries) storage.setItem(key, value);
  return entries.length;
}
