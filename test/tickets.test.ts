import { describe, it, beforeEach } from 'node:test';
import { builtinScenarios } from '../src/scenarios/builtin';
import {
  SERVICE_TICKETS,
  normalizeWorkshopProfile,
  getTicketById,
  getTicketByScenarioId,
  getCurrentRank,
  getWorkshopProfile,
  acceptTicket,
  completeTicket,
  calculateTicketScore,
  resetWorkshopProfileForTest,
  saveWorkshopProfile,
  WORKSHOP_RANKS,
} from '../src/tickets/tickets';

function assert(cond: unknown, msg = 'Assertion failed'): asserts cond {
  if (!cond) throw new Error(msg);
}

function assertEq<T>(actual: T, expected: T, msg = '') {
  if (actual !== expected) {
    throw new Error(`${msg ? msg + ': ' : ''}expected ${String(expected)}, got ${String(actual)}`);
  }
}

describe('Workshop Service Tickets & Career System', () => {
  beforeEach(() => {
    resetWorkshopProfileForTest();
  });

  it('provides complete ticket catalogue with bilingual metadata and valid scenarios', () => {
    assert(SERVICE_TICKETS.length >= 12, 'Should have rich ticket selection (>= 12 tickets)');
    for (const t of SERVICE_TICKETS) {
      assert(t.id.startsWith('TICK-'), `Valid ticket ID format: ${t.id}`);
      assert(t.scenarioId.length > 0, `Ticket has scenarioId: ${t.id}`);
      assert(t.customer.name.length > 0, `Customer name present: ${t.id}`);
      assert(t.device.model.length > 0, `Device model present: ${t.id}`);
      assert(t.faultReport.title.pl.length > 0, `Polish title present: ${t.id}`);
      assert(t.faultReport.title.en.length > 0, `English title present: ${t.id}`);
      assert(t.faultReport.symptoms.pl.length > 0, `Polish symptoms present: ${t.id}`);
      assert(t.budget > 0, `Budget must be positive: ${t.id}`);
      assert(t.laborPayout > 0, `Payout must be positive: ${t.id}`);
      assert(t.par >= 1, `Par moves must be >= 1: ${t.id}`);
    }

    // Verify presence of high-tier repair categories: laptop, gpu, mobile
    assert(SERVICE_TICKETS.some((t) => t.device.category === 'laptop'), 'Should have laptop tickets');
    assert(SERVICE_TICKETS.some((t) => t.device.category === 'gpu'), 'Should have GPU tickets');
    assert(SERVICE_TICKETS.some((t) => t.device.category === 'mobile'), 'Should have mobile phone tickets');
  });

  it('correctly retrieves tickets by ticket ID and scenario ID', () => {
    const espTicket = getTicketById('TICK-ESP32-101');
    assert(espTicket !== undefined);
    assertEq(espTicket.scenarioId, 'builtin-esp32-ldo-short');

    const macTicket = getTicketById('TICK-MAC-301');
    assert(macTicket !== undefined);
    assertEq(macTicket.scenarioId, 'builtin-laptop-ppbus-short');

    const gpuTicket = getTicketById('TICK-GPU-401');
    assert(gpuTicket !== undefined);
    assertEq(gpuTicket.scenarioId, 'builtin-gpu-vcore-short');

    const phoTicket = getTicketById('TICK-PHO-201');
    assert(phoTicket !== undefined);
    assertEq(phoTicket.scenarioId, 'builtin-phone-recovery');

    const ecuTicket = getTicketByScenarioId('builtin-diesel-ecu');
    assert(ecuTicket !== undefined);
    assertEq(ecuTicket.id, 'TICK-ECU-501');

    const missing = getTicketById('NON-EXISTENT');
    assertEq(missing, undefined);
  });

  it('maps technician reputation to progressive workshop ranks', () => {
    assertEq(getCurrentRank(0).titleEn, WORKSHOP_RANKS[0].titleEn);
    assertEq(getCurrentRank(50).titleEn, WORKSHOP_RANKS[0].titleEn);
    assertEq(getCurrentRank(130).titleEn, WORKSHOP_RANKS[1].titleEn);
    assertEq(getCurrentRank(400).titleEn, WORKSHOP_RANKS[2].titleEn);
    assertEq(getCurrentRank(999).titleEn, WORKSHOP_RANKS[3].titleEn);
  });

  it('calculates performance score, stars and payouts accurately', () => {
    const ticket = getTicketById('TICK-ESP32-101')!;

    // Perfect par run: 2 moves on par 2
    const perfect = calculateTicketScore(ticket, 2, 0);
    assertEq(perfect.stars, 5, 'Exact par moves should yield 5 stars');
    assert(perfect.payout > ticket.laborPayout, '5-star run includes perfect bonus');
    assertEq(perfect.netProfit, perfect.payout);

    // Over par by 1 move: 3 moves on par 2
    const over1 = calculateTicketScore(ticket, 3, 10);
    assertEq(over1.stars, 4, 'Par + 1 move should yield 4 stars');
    assertEq(over1.payout, ticket.laborPayout, 'No perfect bonus on 4 stars');
    assertEq(over1.netProfit, ticket.laborPayout - 10, 'Parts cost deducted from net profit');

    // Many moves: should clamp stars to minimum 1
    const overMany = calculateTicketScore(ticket, 15, 0);
    assertEq(overMany.stars, 1, 'Heavy over-par moves clamp to 1 star');
  });

  it('handles ticket acceptance and workshop career progress tracking', () => {
    const profileBefore = getWorkshopProfile();
    assertEq(profileBefore.activeTicketId, null);

    acceptTicket('TICK-UNO-201');
    const profileActive = getWorkshopProfile();
    assertEq(profileActive.activeTicketId, 'TICK-UNO-201');

    const { record, profile: profileAfter } = completeTicket('TICK-UNO-201', 2, 5);
    assertEq(record.ticketId, 'TICK-UNO-201');
    assertEq(record.scenarioId, 'builtin-arduino-polyfuse');
    assert(record.stars >= 4);
    assertEq(record.partsCost, 5);
    assert(profileAfter.totalFunds > profileBefore.totalFunds);
    assert(profileAfter.reputationScore > profileBefore.reputationScore);
    assertEq(profileAfter.activeTicketId, null, 'Active ticket should clear after completion');
    assert(profileAfter.completedTickets['TICK-UNO-201'] !== undefined);
  });

  it('links every ticket to a valid builtin scenario', async () => {
    const scenarios = new Set((await builtinScenarios()).map((s) => s.id));
    for (const ticket of SERVICE_TICKETS) {
      assert(scenarios.has(ticket.scenarioId), `Missing scenario for ${ticket.id}: ${ticket.scenarioId}`);
    }
  });
});

describe('normalizeWorkshopProfile', () => {
  it('does not coerce objects, so a bad reputation value does not wipe the rest of the career', () => {
    const p = normalizeWorkshopProfile({ reputationScore: { toString: '' }, totalFunds: 900, completedTickets: {} });
    assert(p.reputationScore === 0 && p.totalFunds === 900, 'reputation defaults, funds kept');
    assert(normalizeWorkshopProfile({ reputationScore: '250' }).reputationScore === 250, 'numeric string from an old save');
  });
  it('drops markup, unknown tickets and out-of-range values from a tampered or imported profile', () => {
    const id = SERVICE_TICKETS[0].id;
    const p = normalizeWorkshopProfile({
      reputationScore: '<img src=x onerror=alert(1)>',
      totalFunds: '9e9',
      activeTicketId: '<script>',
      completedTickets: {
        [id]: { netProfit: '<img src=x onerror=alert(1)>', stars: 1e9, moves: -4, completedAt: '<b>' },
        'not-a-ticket': { netProfit: 1 },
      },
    });
    assert(p.reputationScore === 0, 'p.reputationScore');
    assert(p.totalFunds === 100, 'p.totalFunds');
    assert(p.activeTicketId === null, 'p.activeTicketId');
    const rec = p.completedTickets[id];
    assert(rec, 'expected rec');
    assert(rec.netProfit === 0, 'rec.netProfit');
    assert(rec.stars === 5, 'rec.stars');
    assert(rec.moves === 0, 'rec.moves');
    assert(rec.completedAt === new Date(0).toISOString(), 'rec.completedAt');
    assert(!('not-a-ticket' in p.completedTickets), 'unknown ticket dropped');
  });
});

describe('workshop profile and shared storage', () => {
  it('drops a cached career once storage no longer has one, unless the last save failed', () => {
    const g = globalThis as { localStorage?: Storage };
    const map = new Map<string, string>();
    let failWrites = false;
    g.localStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { if (failWrites) throw new Error('QuotaExceededError'); map.set(k, v); },
      removeItem: (k: string) => { map.delete(k); },
      clear: () => map.clear(),
      key: () => null,
      length: 0,
    } as Storage;
    try {
      resetWorkshopProfileForTest();
      saveWorkshopProfile({ reputationScore: 300, totalFunds: 900, completedTickets: {}, activeTicketId: null });
      assert(getWorkshopProfile().totalFunds === 900, 'saved career is read back');

      // another tab restored a backup without a career: this tab must not bring the old one back
      map.clear();
      assert(getWorkshopProfile().totalFunds === 100, 'cleared storage gives a fresh career');

      // a save that could not be written stays the source of truth in this tab
      failWrites = true;
      saveWorkshopProfile({ reputationScore: 50, totalFunds: 420, completedTickets: {}, activeTicketId: null });
      assert(getWorkshopProfile().totalFunds === 420, 'unsaved in-memory career kept');

      // ...even when storage still holds an older career
      map.set('openbreadboard_workshop_profile', JSON.stringify({ reputationScore: 0, totalFunds: 100, completedTickets: {}, activeTicketId: null }));
      assert(getWorkshopProfile().totalFunds === 420, 'unsaved career wins over an older stored one');
      failWrites = false;
      saveWorkshopProfile(getWorkshopProfile());
      map.set('openbreadboard_workshop_profile', JSON.stringify({ reputationScore: 0, totalFunds: 77, completedTickets: {}, activeTicketId: null }));
      assert(getWorkshopProfile().totalFunds === 77, 'after a successful save storage is read again');
    } finally {
      resetWorkshopProfileForTest();
      delete g.localStorage;
    }
  });
});
