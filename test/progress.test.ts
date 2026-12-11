// Progress backup: export of solved boards / career / preferences and a validated import.
import { exportProgress, importProgress, PROGRESS_FORMAT, ProgressImportError, recordSolved } from '../src/progress';

function assert(c: unknown, m: string): asserts c {
  if (!c) throw new Error(m);
}
function throws(fn: () => unknown, m: string) {
  try {
    fn();
  } catch {
    return;
  }
  throw new Error(m);
}

class MemStorage {
  map = new Map<string, string>();
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
}

const src = new MemStorage();
src.setItem('pcbfix_solved', JSON.stringify(['builtin-first-light', 'builtin-bridge-troll']));
src.setItem('deadboard_workshop_profile', JSON.stringify({ reputationScore: 120, totalFunds: 340, completedTickets: {}, activeTicketId: null }));
src.setItem('openbreadboard_lang', 'en');
src.setItem('unrelated_key', 'x');

const file = exportProgress(src, new Date('2026-12-11T12:00:00Z'));
assert(file.format === PROGRESS_FORMAT && file.exportedAt === '2026-12-11T12:00:00.000Z', 'export header');
assert(file.data.pcbfix_solved && file.data.openbreadboard_lang === 'en', 'export carries progress keys');
assert(file.data.openbreadboard_workshop_profile?.includes('"reputationScore":120'), 'legacy career profile exported under the current key');
assert(!('unrelated_key' in file.data), 'unrelated keys are not exported');

// round trip into an empty browser
const dst = new MemStorage();
assert(importProgress(dst, JSON.stringify(file)) === 3, 'three entries restored');
assert(dst.getItem('pcbfix_solved') === src.getItem('pcbfix_solved'), 'solved boards restored');
assert(JSON.parse(dst.getItem('openbreadboard_workshop_profile')!).totalFunds === 340, 'career restored');

// unknown keys from a newer version are skipped
const newer = { ...file, data: { ...file.data, some_future_key: '1' } };
assert(importProgress(new MemStorage(), JSON.stringify(newer)) === 3, 'unknown keys ignored');

// invalid files are refused and write nothing
const bad = new MemStorage();
throws(() => importProgress(bad, 'not json'), 'garbage refused');
throws(() => importProgress(bad, JSON.stringify({ format: 'other/1', data: {} })), 'wrong format refused');
throws(() => importProgress(bad, JSON.stringify({ ...file, data: { ...file.data, pcbfix_solved: '{"a":1}' } })), 'wrong shape refused');
throws(() => importProgress(bad, JSON.stringify({ ...file, data: { ...file.data, pcbfix_solver: 42 } })), 'non-string value refused');
assert(bad.map.size === 0, 'a refused import writes nothing');

// a restore replaces the progress: keys missing from the file (and legacy names) are cleared
const old = new MemStorage();
old.setItem('pcbfix_solver', 'legacy');
old.setItem('deadboard_lang', 'pl');
old.setItem('pcbfix_solved', '["builtin-other"]');
importProgress(old, JSON.stringify({ ...file, data: { pcbfix_solved: '["builtin-first-light"]' } }));
assert(old.getItem('pcbfix_solver') === null && old.getItem('deadboard_lang') === null, 'omitted keys cleared');
assert(old.getItem('pcbfix_solved') === '["builtin-first-light"]', 'restored value written');

// a failing write rolls back to the previous progress
class QuotaStorage extends MemStorage {
  override setItem(k: string, v: string) {
    if (k === 'openbreadboard_lang') throw new Error('QuotaExceededError');
    super.setItem(k, v);
  }
}
const full = new QuotaStorage();
full.map.set('pcbfix_solved', '["builtin-other"]');
full.map.set('pcbfix_solver', 'legacy');
throws(() => importProgress(full, JSON.stringify(file)), 'write failure reported');
assert(full.getItem('pcbfix_solved') === '["builtin-other"]' && full.getItem('pcbfix_solver') === 'legacy', 'previous progress restored after a failed write');

// quota-limited storage: the rollback frees the partial import before restoring the old values
class CapacityStorage extends MemStorage {
  constructor(private capacity: number) { super(); }
  private used(except?: string) { let n = 0; for (const [k, v] of this.map) if (k !== except) n += k.length + v.length; return n; }
  override setItem(k: string, v: string) {
    if (this.used(k) + k.length + v.length > this.capacity) throw new Error('QuotaExceededError');
    super.setItem(k, v);
  }
}
const oldSolved = JSON.stringify(Array.from({ length: 20 }, (_, i) => `builtin-old-${i}`));
const cap = new CapacityStorage('pcbfix_solved'.length + oldSolved.length + 40);
cap.setItem('pcbfix_solved', oldSolved);
const big = { ...file, data: { openbreadboard_workshop_profile: JSON.stringify({ notes: 'x'.repeat(300) }), pcbfix_solved: JSON.stringify(['y'.repeat(200)]) } };
throws(() => importProgress(cap, JSON.stringify(big)), 'over-quota import reported');
assert(cap.getItem('pcbfix_solved') === oldSolved, 'previous progress restored after running out of space');
assert(cap.getItem('openbreadboard_workshop_profile') === null, 'partial import removed');

// recordSolved: re-reads storage and keeps solves whose write failed until one succeeds
{
  const s = new MemStorage();
  s.setItem('pcbfix_solved', '["restored-elsewhere"]');
  const pending = new Set<string>();
  let failing = true;
  const flaky = { getItem: (k: string) => s.getItem(k), removeItem: (k: string) => s.removeItem(k), setItem: (k: string, v: string) => { if (failing) throw new Error('QuotaExceededError'); s.setItem(k, v); } };
  const a = recordSolved(flaky, 'a', pending);
  assert(a.has('a') && a.has('restored-elsewhere'), 'solve shown in this tab');
  assert(pending.has('a') && s.getItem('pcbfix_solved') === '["restored-elsewhere"]', 'failed write kept pending');
  failing = false;
  const b = recordSolved(flaky, 'b', pending);
  const stored = JSON.parse(s.getItem('pcbfix_solved') ?? '[]') as string[];
  assert(['restored-elsewhere', 'a', 'b'].every((x) => stored.includes(x) && b.has(x)), 'earlier failed solve written with the next one');
  assert(pending.size === 0, 'pending cleared after a successful write');
}

// refused imports carry a code the UI translates
try {
  importProgress(new MemStorage(), JSON.stringify({ ...file, data: { pcbfix_solved: '{"a":1}' } }));
  throw new Error('expected a refusal');
} catch (e) {
  assert(e instanceof ProgressImportError && e.code === 'bad-value' && e.key === 'pcbfix_solved', 'refusal code and key');
}

// a backup includes what this tab could not write yet
{
  const s = new MemStorage();
  s.setItem('pcbfix_solved', '["stored"]');
  s.setItem('openbreadboard_workshop_profile', '{"totalFunds":100}');
  const f = exportProgress(s, new Date(), { openbreadboard_workshop_profile: '{"totalFunds":420}' }, new Set(['pending']));
  assert(f.data.pcbfix_solved === '["stored","pending"]', 'pending solves exported');
  assert(f.data.openbreadboard_workshop_profile === '{"totalFunds":420}', 'unsaved career exported');
}

console.log('progress: export / import of player progress — ok');
