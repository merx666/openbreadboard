import { getLang } from '../../i18n';
import {
  SERVICE_TICKETS,
  getWorkshopProfile,
  getCurrentRank,
  acceptTicket,
  type ServiceTicket,
  type WorkshopProfile,
} from '../../tickets/tickets';
import { exportProgress, importProgress } from '../../progress';
import { icon } from '../icons';

export interface TicketsModalContext {
  getModalPos: () => [number, number];
  modalRootEl: HTMLElement;
  openScenarioById: (scenarioId: string) => Promise<void> | void;
  esc: (s: string) => string;
  onClose: () => void;
  toast: (msg: string, kind?: 'info' | 'success' | 'warn' | 'danger') => void;
  isSuppressModalBgClose?: () => boolean;
  resetSuppressModalBgClose?: () => void;
}

export class TicketsModalController {
  private filter: 'all' | 'active' | 'automotive' | 'embedded' | 'maker' | 'laptop' | 'gpu' | 'mobile' = 'all';

  constructor(private ctx: TicketsModalContext) {}

  public render(): void {
    const isPl = getLang() === 'pl';
    const profile = getWorkshopProfile();
    const rank = getCurrentRank(profile.reputationScore);
    const completedCount = Object.keys(profile.completedTickets).length;

    const filteredTickets = SERVICE_TICKETS.filter((t) => {
      if (this.filter === 'active') return profile.activeTicketId === t.id;
      if (this.filter === 'automotive') return t.device.category === 'automotive';
      if (this.filter === 'embedded') return t.device.category === 'embedded';
      if (this.filter === 'maker') return t.device.category === 'maker';
      if (this.filter === 'laptop') return t.device.category === 'laptop';
      if (this.filter === 'gpu') return t.device.category === 'gpu';
      if (this.filter === 'mobile') return t.device.category === 'mobile';
      return true;
    });

    const pos = this.ctx.getModalPos();
    const style = pos[0] !== 0 || pos[1] !== 0 ? `style="transform: translate(${pos[0]}px, ${pos[1]}px)"` : '';

    this.ctx.modalRootEl.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal tickets-modal" ${style} role="dialog" aria-modal="true" aria-labelledby="tickets-title">
          <div class="modal-head" title="${isPl ? 'Przeciągnij okno' : 'Drag to move window'}">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="color:var(--accent);display:flex;">${icon('ticket', 22)}</span>
              <div>
                <h2 id="tickets-title" style="margin:0;font-size:1.15rem;font-weight:700;">
                  ${isPl ? 'Biuro Zleceń Serwisowych' : 'Electronics Repair Service Desk'}
                </h2>
                <div class="sub" style="font-size:0.75rem;color:var(--muted);">
                  ${isPl ? 'Zlecenia diagnostyki i naprawy urządzeń komercyjnych' : 'Commercial device diagnostics & repair workshop contracts'}
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="btn sm ghost" id="progress-export" title="${isPl ? 'Zapisz rozwiązane płytki, karierę i ustawienia do pliku JSON' : 'Save solved boards, career and settings to a JSON file'}">${icon('download', 13)}<span>${isPl ? 'Kopia postępu' : 'Back up progress'}</span></button>
              <button class="btn sm ghost" id="progress-import" title="${isPl ? 'Wczytaj postęp z pliku kopii (zastępuje bieżący)' : 'Restore progress from a backup file (replaces the current one)'}">${icon('upload', 13)}<span>${isPl ? 'Przywróć' : 'Restore'}</span></button>
              <input type="file" id="progress-file" accept=".json,application/json" hidden />
              <button class="btn ghost icon" id="modal-close" aria-label="${isPl ? 'Zamknij' : 'Close'}">${icon('x', 18)}</button>
            </div>
          </div>

          <!-- Workshop Career Bar -->
          <div class="workshop-career-bar" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:10px;padding:12px 16px;background:var(--bg-elevated, #16181d);border-bottom:1px solid var(--border);">
            <div class="stat-box">
              <span class="sub" style="font-size:0.7rem;text-transform:uppercase;color:var(--muted);">${isPl ? 'Ranga serwisanta' : 'Technician Rank'}</span>
              <div style="font-weight:700;font-size:0.85rem;color:var(--text);display:flex;align-items:center;gap:6px;">
                <span>${rank.badge}</span>
                <span>${this.ctx.esc(isPl ? rank.titlePl : rank.titleEn)}</span>
              </div>
            </div>
            <div class="stat-box">
              <span class="sub" style="font-size:0.7rem;text-transform:uppercase;color:var(--muted);">${isPl ? 'Reputacja' : 'Reputation'}</span>
              <div style="font-weight:700;font-size:0.9rem;color:var(--accent);">${profile.reputationScore} <span style="font-size:0.75rem">pkt</span></div>
            </div>
            <div class="stat-box">
              <span class="sub" style="font-size:0.7rem;text-transform:uppercase;color:var(--muted);">${isPl ? 'Saldo warsztatu' : 'Workshop Funds'}</span>
              <div style="font-weight:700;font-size:0.9rem;color:var(--ok);">${profile.totalFunds} <span style="font-size:0.75rem">${isPl ? 'PLN' : 'CR'}</span></div>
            </div>
            <div class="stat-box">
              <span class="sub" style="font-size:0.7rem;text-transform:uppercase;color:var(--muted);">${isPl ? 'Wykonane naprawy' : 'Completed Repairs'}</span>
              <div style="font-weight:700;font-size:0.9rem;color:var(--text);">${completedCount} / ${SERVICE_TICKETS.length}</div>
            </div>
          </div>

          <!-- Category filter tabs -->
          <div class="filter-tabs" style="display:flex;gap:6px;padding:10px 16px;background:var(--bg-panel);border-bottom:1px solid var(--border);overflow-x:auto;">
            <button class="btn sm ${this.filter === 'all' ? 'active' : 'ghost'}" data-tab="all">${isPl ? 'Wszystkie zlecenia' : 'All Tickets'}</button>
            <button class="btn sm ${this.filter === 'active' ? 'active' : 'ghost'}" data-tab="active">${isPl ? '⚡ Przyjęte na stół' : '⚡ On Bench'}</button>
            <button class="btn sm ${this.filter === 'laptop' ? 'active' : 'ghost'}" data-tab="laptop">${isPl ? '💻 Laptopy / Mac' : '💻 Laptops & Mac'}</button>
            <button class="btn sm ${this.filter === 'gpu' ? 'active' : 'ghost'}" data-tab="gpu">${isPl ? '🎮 Karty GPU' : '🎮 GPU & Graphics'}</button>
            <button class="btn sm ${this.filter === 'mobile' ? 'active' : 'ghost'}" data-tab="mobile">${isPl ? '📱 Smartfony' : '📱 Mobile Phones'}</button>
            <button class="btn sm ${this.filter === 'automotive' ? 'active' : 'ghost'}" data-tab="automotive">${isPl ? '🚗 Automotive / ECU' : '🚗 Automotive'}</button>
            <button class="btn sm ${this.filter === 'embedded' ? 'active' : 'ghost'}" data-tab="embedded">${isPl ? '📟 Embedded & IoT' : '📟 Embedded & IoT'}</button>
            <button class="btn sm ${this.filter === 'maker' ? 'active' : 'ghost'}" data-tab="maker">${isPl ? '💡 Maker & DIY' : '💡 Maker & DIY'}</button>
          </div>

          <!-- Tickets List -->
          <div class="modal-body tickets-list" style="padding:16px;overflow-y:auto;max-height:60vh;display:flex;flex-direction:column;gap:12px;">
            ${filteredTickets.map((t) => this.renderTicketCard(t, profile, isPl)).join('')}
            ${filteredTickets.length === 0 ? `
              <div style="text-align:center;padding:32px 16px;color:var(--muted);">
                ${isPl ? 'Brak zleceń w wybranej kategorii.' : 'No service tickets match this filter.'}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  private renderTicketCard(t: ServiceTicket, profile: WorkshopProfile, isPl: boolean): string {
    const completed = profile.completedTickets[t.id];
    const isActive = profile.activeTicketId === t.id;
    const repStars = '★'.repeat(t.difficulty) + '☆'.repeat(5 - t.difficulty);

    const title = isPl ? t.faultReport.title.pl : t.faultReport.title.en;
    const desc = isPl ? t.faultReport.description.pl : t.faultReport.description.en;
    const symptoms = isPl ? t.faultReport.symptoms.pl : t.faultReport.symptoms.en;

    const statusBadge = completed
      ? `<span class="badge pass" style="font-weight:700;">✓ ${isPl ? 'NAPRAWIONO' : 'REPAIRED'} (${'★'.repeat(completed.stars)} +${completed.netProfit} ${isPl ? 'PLN' : 'CR'})</span>`
      : isActive
      ? `<span class="badge warn" style="font-weight:700;">⚡ ${isPl ? 'W TOKU DIAGNOZY' : 'ON BENCH'}</span>`
      : `<span class="badge info">${isPl ? 'NOWE ZLECENIE' : 'OPEN TICKET'}</span>`;

    return `
      <div class="card ticket-card" style="border:1px solid ${isActive ? 'var(--accent)' : completed ? 'var(--border-ok, #234e35)' : 'var(--border)'};background:var(--bg-card, #1c1f26);border-radius:6px;padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span style="font-family:monospace;font-size:0.75rem;font-weight:700;color:var(--accent);">${this.ctx.esc(t.id)}</span>
              <span style="color:#f59e0b;font-size:0.8rem;" title="Difficulty: ${t.difficulty}/5">${repStars}</span>
              ${statusBadge}
            </div>
            <h3 style="margin:0 0 4px 0;font-size:0.95rem;font-weight:700;color:var(--text);">${this.ctx.esc(title)}</h3>
            <div style="font-size:0.8rem;color:var(--muted);">
              <b>${this.ctx.esc(t.device.model)}</b> · SN: ${this.ctx.esc(t.device.serialNumber)} · ${this.ctx.esc(t.customer.name)}${t.customer.organization ? ` (${this.ctx.esc(t.customer.organization)})` : ''}
            </div>
          </div>
          <div style="text-align:right;min-width:110px;">
            <div style="font-size:0.75rem;color:var(--muted);">${isPl ? 'Wynagrodzenie' : 'Payout'}</div>
            <div style="font-size:1.1rem;font-weight:700;color:var(--ok);">+${t.laborPayout} <span style="font-size:0.75rem">${isPl ? 'PLN' : 'CR'}</span></div>
            <div style="font-size:0.7rem;color:var(--muted);">${isPl ? 'Budżet części' : 'Parts budget'}: ${t.budget} ${isPl ? 'PLN' : 'CR'}</div>
          </div>
        </div>

        <p style="font-size:0.82rem;color:var(--text-dim, #c0c6d0);line-height:1.4;margin:6px 0 10px 0;">
          ${this.ctx.esc(desc)}
        </p>

        <!-- Symptoms list -->
        <div style="background:var(--bg-elevated, #16181d);border-radius:4px;padding:8px 10px;margin-bottom:12px;font-size:0.78rem;">
          <div style="font-weight:700;margin-bottom:4px;color:var(--muted);text-transform:uppercase;font-size:0.7rem;">
            ${isPl ? 'Zgłoszone objawy usterki:' : 'Reported Fault Symptoms:'}
          </div>
          <ul style="margin:0;padding-left:18px;color:var(--text-dim, #c0c6d0);">
            ${symptoms.map((s) => `<li>${this.ctx.esc(s)}</li>`).join('')}
          </ul>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border);">
          <span style="font-size:0.75rem;color:var(--muted);">
            ${isPl ? 'Oczekiwane operacje (Par)' : 'Expected Moves (Par)'}: <b>${t.par}</b>
          </span>
          <button class="btn sm ${isActive ? 'primary' : completed ? 'ghost' : 'primary'} btn-accept-ticket" data-ticket-id="${t.id}" data-scenario-id="${t.scenarioId}">
            ${isActive
              ? (isPl ? 'Rozpocznij / Przejdź na stół →' : 'Continue on Bench →')
              : completed
              ? (isPl ? 'Napraw ponownie' : 'Repair Again')
              : (isPl ? 'Przyjmij zlecenie na stół' : 'Accept Ticket')}
          </button>
        </div>
      </div>
    `;
  }

  /** Player progress lives only in localStorage: let the player keep a copy. */
  private downloadProgress(): void {
    const file = exportProgress(localStorage);
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2) + '\n'], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `openbreadboard-progress-${file.exportedAt.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private async restoreProgress(f: File): Promise<void> {
    const isPl = getLang() === 'pl';
    if (!confirm(isPl ? 'Przywrócić postęp z tego pliku? Bieżący postęp zostanie zastąpiony, a strona przeładowana.' : 'Restore progress from this file? Your current progress is replaced and the page reloads.')) return;
    try {
      importProgress(localStorage, await f.text());
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      this.ctx.toast(isPl ? `Nie udało się wczytać kopii postępu: ${why}` : `Could not restore progress: ${why}`, 'danger');
      return;
    }
    // the bench keeps solved boards and the career in memory: reload so everything reads the restored data
    location.reload();
  }

  private bindEvents(): void {
    const root = this.ctx.modalRootEl;

    root.querySelector('#modal-close')?.addEventListener('click', () => this.ctx.onClose());
    root.querySelector('#progress-export')?.addEventListener('click', () => this.downloadProgress());
    const fileEl = root.querySelector<HTMLInputElement>('#progress-file');
    root.querySelector('#progress-import')?.addEventListener('click', () => fileEl?.click());
    fileEl?.addEventListener('change', () => {
      const f = fileEl.files?.[0];
      if (f) void this.restoreProgress(f);
    });
    root.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
      if (this.ctx.isSuppressModalBgClose?.()) {
        this.ctx.resetSuppressModalBgClose?.();
        return;
      }
      if (e.target === root.querySelector('#modal-backdrop')) {
        this.ctx.onClose();
      }
    });

    root.querySelectorAll<HTMLButtonElement>('.filter-tabs button[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filter = (btn.dataset.tab as typeof this.filter) || 'all';
        this.render();
      });
    });

    root.querySelectorAll<HTMLButtonElement>('.btn-accept-ticket').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ticketId = btn.dataset.ticketId!;
        const scenarioId = btn.dataset.scenarioId!;
        acceptTicket(ticketId);
        const isPl = getLang() === 'pl';
        this.ctx.toast(
          isPl
            ? `Przyjęto zlecenie ${ticketId}. Płytka trafiła na stół serwisowy!`
            : `Accepted ticket ${ticketId}. Board placed on repair bench!`,
          'success',
        );
        this.ctx.onClose();
        void this.ctx.openScenarioById(scenarioId);
      });
    });
  }
}
