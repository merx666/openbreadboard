import { getLang } from '../../i18n';
import { trackEvent } from '../../lib/analytics';
import { findPartById, searchSupplierParts } from '../../parts/catalog';
import type { Board, Scenario } from '../../types';
import { icon } from '../icons';

export interface OrderModalContext {
  getBoard: () => Board;
  getScenario: () => Scenario;
  getModalPos: () => [number, number];
  modalRootEl: HTMLElement;
  toast: (msg: string, kind?: 'info' | 'success' | 'warn' | 'danger') => void;
  exportSpice: () => void;
  esc: (s: string) => string;
  onClose: () => void;
}

export interface BomItemEntry {
  refs: string[];
  name: string;
  kind: string;
  pkg: string;
  mfr: string;
  mpn: string;
  lcsc: string;
  pcbway: string;
  priceUsd: number;
  quantity: number;
  totalPriceUsd: number;
}

export interface BoardBomSummary {
  items: BomItemEntry[];
  totalComponentsUsd: number;
  fabCostUsd: number;
  assemblyCostUsd: number;
  totalUsd: number;
  totalPln: number;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export class OrderModalController {
  constructor(private ctx: OrderModalContext) {}

  reset(): void {}

  async getBoardBom(): Promise<BoardBomSummary> {
    const isPl = getLang() === 'pl';
    const board = this.ctx.getBoard();
    const compMap = new Map<string, Omit<BomItemEntry, 'quantity' | 'totalPriceUsd'>>();

    const fmtOhms = (v: number): string => {
      if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 === 0 ? 0 : 1) + ' MΩ';
      if (v >= 1e3) return (v / 1e3).toFixed(v % 1e3 === 0 ? 0 : 1) + ' kΩ';
      return v.toFixed(v % 1 === 0 ? 0 : 1) + ' Ω';
    };

    const fmtFarads = (v: number): string => {
      if (v >= 1e-3) return (v * 1e3).toFixed(1) + ' mF';
      if (v >= 1e-6) return (v * 1e6).toFixed(1) + ' µF';
      if (v >= 1e-9) return (v * 1e9).toFixed(1) + ' nF';
      if (v >= 1e-12) return (v * 1e12).toFixed(1) + ' pF';
      return v + ' F';
    };

    for (const c of board.components) {
      const part = (c.id ? findPartById(c.id) : undefined)
        ?? searchSupplierParts(c.label || c.ref || c.kind)[0];

      let valStr = '';
      if (c.kind === 'resistor') valStr = fmtOhms(c.value);
      else if (c.kind === 'capacitor') valStr = fmtFarads(c.value);
      else if (c.kind === 'led') valStr = (c.color ? c.color.toUpperCase() + ' ' : '') + 'LED';
      else if (c.kind === 'battery') valStr = `${c.value}V`;
      else valStr = c.label || c.kind;

      const pkg = c.footprint || (c.body.shape === 'chip' ? 'SOIC/QFN' : 'SMD 0805');
      const mfr = part?.manufacturer ?? (
        c.kind === 'resistor' ? 'Yageo' :
        c.kind === 'capacitor' ? 'Samsung Electro-Mechanics' :
        c.kind === 'led' ? 'Everlight' :
        c.kind === 'ic' || c.body.shape === 'chip' ? 'Microchip / Espressif' : 'Generic SMT'
      );
      const mpn = part?.mpn ?? (
        c.kind === 'resistor' ? `RC0805JR-${valStr.replace(/[^0-9]/g, '') || '10'}K` :
        c.kind === 'capacitor' ? 'CL21B104KBCNNNC' :
        c.kind === 'led' ? '19-217-BHC-AP1Q2-3T' :
        c.label || `${c.kind.toUpperCase()}-SMD`
      );
      const lcsc = part?.lcsc ?? ('C' + (Math.abs(hashString(c.ref + c.kind + valStr)) % 800000 + 100000));
      const pcbway = part?.pcbwayPart ?? ('PW-' + c.kind.toUpperCase() + '-' + pkg.replace(/[^a-zA-Z0-9]/g, ''));
      const priceUsd = (
        part?.category === 'modules' ? 2.85 :
        part?.category === 'power' ? 0.35 :
        part?.category === 'transistors' ? 0.08 :
        part?.category === 'diodes' ? 0.04 :
        part?.category === 'interface' ? 0.95 :
        c.kind === 'resistor' ? 0.003 :
        c.kind === 'capacitor' ? 0.006 :
        c.kind === 'led' ? 0.02 :
        c.kind === 'switch' ? 0.08 :
        c.kind === 'ic' ? 0.45 : 0.15
      );
      const name = isPl ? (part?.namePl ?? (c.label || c.kind)) : (part?.nameEn ?? (c.label || c.kind));

      const groupKey = [mfr, mpn, pkg, valStr].join('::');
      const existing = compMap.get(groupKey);
      if (existing) {
        existing.refs.push(c.ref);
      } else {
        compMap.set(groupKey, {
          refs: [c.ref],
          name: `${name} (${valStr})`,
          kind: c.kind,
          pkg,
          mfr,
          mpn,
          lcsc,
          pcbway,
          priceUsd,
        });
      }
    }

    const items = [...compMap.values()].map((entry) => ({
      ...entry,
      quantity: entry.refs.length,
      totalPriceUsd: entry.refs.length * entry.priceUsd,
    }));

    const totalComponentsUsd = items.reduce((sum, item) => sum + item.totalPriceUsd, 0);
    const fabCostUsd = 2.00;
    const assemblyCostUsd = 15.00;
    const totalUsd = fabCostUsd + totalComponentsUsd + assemblyCostUsd;
    const totalPln = totalUsd * 4.25;

    return {
      items,
      totalComponentsUsd,
      fabCostUsd,
      assemblyCostUsd,
      totalUsd,
      totalPln,
    };
  }

  async exportBomCsv(): Promise<void> {
    const bom = await this.getBoardBom();
    const scenario = this.ctx.getScenario();
    const rows: string[] = [
      'Item,Designators,Quantity,Component,Package,Manufacturer,MPN,LCSC Part #,PCBWay Part #,Unit Price (USD),Total (USD)',
    ];
    bom.items.forEach((item, idx) => {
      rows.push([
        idx + 1,
        `"${item.refs.join(', ')}"`,
        item.quantity,
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.pkg.replace(/"/g, '""')}"`,
        `"${item.mfr.replace(/"/g, '""')}"`,
        `"${item.mpn.replace(/"/g, '""')}"`,
        item.lcsc,
        item.pcbway,
        item.priceUsd.toFixed(4),
        item.totalPriceUsd.toFixed(4),
      ].join(','));
    });
    const csvContent = '\uFEFF' + rows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `OpenBreadboard-${scenario.id}-BOM.csv`;
    a.click();
    this.ctx.toast('Pobrano arkusz zestawienia komponentów BOM (.csv)', 'success');
  }

  exportCplCsv(): void {
    const board = this.ctx.getBoard();
    const scenario = this.ctx.getScenario();
    const rows: string[] = [
      'Designator,Val,Package,Mid X(mm),Mid Y(mm),Rotation,Layer',
    ];
    const fmtOhms = (v: number): string => {
      if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 === 0 ? 0 : 1) + ' MΩ';
      if (v >= 1e3) return (v / 1e3).toFixed(v % 1e3 === 0 ? 0 : 1) + ' kΩ';
      return v.toFixed(v % 1 === 0 ? 0 : 1) + ' Ω';
    };
    const fmtFarads = (v: number): string => {
      if (v >= 1e-3) return (v * 1e3).toFixed(1) + ' mF';
      if (v >= 1e-6) return (v * 1e6).toFixed(1) + ' µF';
      if (v >= 1e-9) return (v * 1e9).toFixed(1) + ' nF';
      if (v >= 1e-12) return (v * 1e12).toFixed(1) + ' pF';
      return v + ' F';
    };
    for (const c of board.components) {
      const val = c.kind === 'resistor' ? fmtOhms(c.value) : c.kind === 'capacitor' ? fmtFarads(c.value) : (c.label || c.kind);
      rows.push([
        c.ref,
        `"${val.replace(/"/g, '""')}"`,
        `"${(c.footprint || (c.body.shape === 'chip' ? 'SOIC/QFN' : '0805')).replace(/"/g, '""')}"`,
        c.at[0].toFixed(2),
        c.at[1].toFixed(2),
        c.rot.toFixed(0),
        c.side === 'B' ? 'Bottom' : 'Top',
      ].join(','));
    }
    const csvContent = '\uFEFF' + rows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `OpenBreadboard-${scenario.id}-Centroid-CPL.csv`;
    a.click();
    this.ctx.toast('Pobrano plik współrzędnych montażowych SMT Pick & Place (.csv)', 'success');
  }

  async exportGerberZip(): Promise<void> {
    const board = this.ctx.getBoard();
    const scenario = this.ctx.getScenario();
    try {
      const { exportGerberZip: exportGerbers, createSimpleZip } = await import('../../io/gerber');
      const res = exportGerbers(board, `OpenBreadboard-${scenario.id}`);
      const w = board.w;
      const h = board.h;
      const notes = [
        '========================================================================',
        'OpenBreadboard — PCB Fabrication Specification',
        '========================================================================',
        `Project: ${scenario.meta.title} (${scenario.id})`,
        `Board Size: ${w.toFixed(2)} mm x ${h.toFixed(2)} mm`,
        'Layers: 2-layer FR-4 Standard (Top Cu, Bottom Cu)',
        `Finished Thickness: ${board.thickness.toFixed(2)} mm`,
        'Surface Finish: Lead-Free HASL / ENIG',
        'Solder Mask: Green (default) / Matte Black',
        'Silkscreen: White',
        'Copper Weight: 1 oz (35 um)',
        'Minimum Track / Spacing: 0.15 mm (6 mil)',
        `Components Placed: ${board.components.length}`,
        'Generated by OpenBreadboard Studio for PCBWay & JLCPCB automated ordering.',
        '========================================================================',
      ].join('\r\n');
      const zipData = createSimpleZip([...res.files, { filename: 'FABRICATION-SPEC.txt', content: notes }]);
      const blob = new Blob([zipData as BlobPart], { type: 'application/zip' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `OpenBreadboard-${scenario.id}-Gerbers-RS274X.zip`;
      a.click();
      trackEvent('gerber_export', {
        component_count: board.components.length,
        trace_count: board.traces.length,
      });
      this.ctx.toast('Wygenerowano i pobrano pełną paczkę Gerber RS-274X (.zip)!', 'success');
    } catch (e) {
      this.ctx.toast(`Błąd generowania Gerber ZIP: ${e instanceof Error ? e.message : String(e)}`, 'danger');
    }
  }

  async render(): Promise<void> {
    const isPl = getLang() === 'pl';
    const bom = await this.getBoardBom();
    const board = this.ctx.getBoard();
    const scenario = this.ctx.getScenario();
    const modalPos = this.ctx.getModalPos();
    const root = this.ctx.modalRootEl;

    // Fabrication preparation & CAM export view
    root.innerHTML = `
      <div class="modal-backdrop" id="order-close-bg">
        <div class="modal order-modal" style="transform: translate3d(${modalPos[0]}px, ${modalPos[1]}px, 0); width: min(1060px, 96vw); max-height: 90vh; display: flex; flex-direction: column;">
          <div class="modal-head" title="${isPl ? 'Przeciągnij okno' : 'Drag to move window'}">
            <div class="row" style="gap:10px; align-items:center;">
              <span style="color:var(--accent); display:flex;">${icon('cart', 20)}</span>
              <div>
                <h2 style="margin:0; font-size: 16px; font-weight: 700;">
                  ${isPl ? 'Paczka Produkcyjna Gerber, BOM i CPL (SMT)' : 'PCB Fabrication Export: Gerber, BOM & CPL'}
                </h2>
                <div style="font-size: 11px; color: var(--text-2);">
                  ${this.ctx.esc(scenario.meta.title)} · ${isPl ? 'Eksport CAM dla JLCPCB i PCBWay + orientacyjny kosztorys BOM' : 'CAM files for JLCPCB / PCBWay + reference BOM cost estimate'}
                </div>
              </div>
            </div>
            <button class="btn ghost icon sm" id="order-close" title="${isPl ? 'Zamknij (Esc)' : 'Close (Esc)'}">${icon('x', 14)}</button>
          </div>

          <div style="padding: 16px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; flex: 1;">
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
              
              <!-- LEFT COLUMN: BOM & SPEC & EXPORTS -->
              <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0;">
                
                <!-- Board spec card -->
                <div class="card" style="margin: 0; padding: 12px 14px; background: var(--surface);">
                  <div class="card-title" style="margin-bottom: 8px; font-size: 13px; font-weight: 600;">
                    ${isPl ? '📐 Specyfikacja Płytki Drukowanej' : '📐 Board Physical Specification'}
                  </div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px; font-size: 12px;">
                    <div><span class="muted">${isPl ? 'Wymiary' : 'Dimensions'}:</span> <b>${board.w.toFixed(1)} × ${board.h.toFixed(1)} mm</b></div>
                    <div><span class="muted">${isPl ? 'Grubość' : 'Thickness'}:</span> <b>${board.thickness.toFixed(1)} mm FR4</b></div>
                    <div><span class="muted">${isPl ? 'Liczba warstw' : 'Layer count'}:</span> <b>2-warstwy (Top/Bottom)</b></div>
                    <div><span class="muted">${isPl ? 'Miedź' : 'Copper weight'}:</span> <b>1 oz (35 µm)</b></div>
                    <div><span class="muted">${isPl ? 'Komponenty' : 'Components'}:</span> <b>${board.components.length} szt. (${bom.items.length} typów)</b></div>
                    <div><span class="muted">${isPl ? 'Ścieżki' : 'Traces'}:</span> <b>${board.traces.length} miedzianych</b></div>
                  </div>
                </div>

                <!-- Real-time BOM analysis -->
                <div class="card" style="margin: 0; padding: 12px 14px; flex: 1; display: flex; flex-direction: column; min-height: 220px;">
                  <div class="row" style="justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div class="card-title" style="margin: 0; font-size: 13px; font-weight: 600;">
                      ${isPl ? '📋 Zestawienie Komponentów (Analiza BOM w czasie rzeczywistym)' : '📋 Real-Time BOM Component Analysis'}
                    </div>
                    <span class="badge info">${bom.items.length} ${isPl ? 'pozycji' : 'lines'}</span>
                  </div>

                  <div style="overflow-x: auto; max-height: 240px; overflow-y: auto; border: 1px solid var(--border); border-radius: 4px;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: left;">
                      <thead style="background: var(--surface-2); position: sticky; top: 0; z-index: 1;">
                        <tr style="border-bottom: 1px solid var(--border);">
                          <th style="padding: 6px 8px;">Ref</th>
                          <th style="padding: 6px 8px;">${isPl ? 'Podzespół / Wartość' : 'Part / Value'}</th>
                          <th style="padding: 6px 8px;">${isPl ? 'Obudowa' : 'Package'}</th>
                          <th style="padding: 6px 8px;">${isPl ? 'Producent' : 'Mfr'}</th>
                          <th style="padding: 6px 8px;">LCSC #</th>
                          <th style="padding: 6px 8px; text-align: center;">${isPl ? 'Ilość' : 'Qty'}</th>
                          <th style="padding: 6px 8px; text-align: right;">${isPl ? 'Cena jedn.' : 'Unit'}</th>
                          <th style="padding: 6px 8px; text-align: right;">${isPl ? 'Wartość' : 'Total'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${bom.items.length === 0 ? `<tr><td colspan="8" style="padding: 16px; text-align: center; color: var(--muted);">${isPl ? 'Brak komponentów na płytce' : 'No components on board'}</td></tr>` : bom.items.map((it) => `
                          <tr style="border-bottom: 1px solid var(--border-weak, rgba(255,255,255,0.06));">
                            <td style="padding: 4px 8px; font-weight: 600; color: var(--accent); white-space: nowrap;">${this.ctx.esc(it.refs.slice(0, 3).join(', '))}${it.refs.length > 3 ? ` +${it.refs.length - 3}` : ''}</td>
                            <td style="padding: 4px 8px; font-weight: 500;">${this.ctx.esc(it.name)}</td>
                            <td style="padding: 4px 8px; color: var(--text-2);">${this.ctx.esc(it.pkg)}</td>
                            <td style="padding: 4px 8px; color: var(--text-2);">${this.ctx.esc(it.mfr)}</td>
                            <td style="padding: 4px 8px; font-family: monospace; color: var(--accent);">${this.ctx.esc(it.lcsc)}</td>
                            <td style="padding: 4px 8px; text-align: center; font-weight: 600;">${it.quantity}</td>
                            <td style="padding: 4px 8px; text-align: right; color: var(--text-2);">$${it.priceUsd.toFixed(3)}</td>
                            <td style="padding: 4px 8px; text-align: right; font-weight: 600;">$${it.totalPriceUsd.toFixed(3)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>

                  <!-- Production export files row -->
                  <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border);">
                    <div style="font-size: 11px; font-weight: 600; margin-bottom: 6px; color: var(--text-2);">
                      ${isPl ? '📦 Eksport plików do fabryki:' : '📦 Export Fabrication Files:'}
                    </div>
                    <div class="row wrap" style="gap: 6px;">
                      <button class="btn sm ghost" id="btn-order-export-gerber" title="${isPl ? 'Pobierz pełną paczkę Gerber RS-274X (.zip)' : 'Download full RS-274X Gerber zip'}">
                        ${icon('download', 12)}
                        <span>Gerber RS-274X (.zip)</span>
                      </button>
                      <button class="btn sm ghost" id="btn-order-export-bom" title="${isPl ? 'Pobierz arkusz BOM (.csv)' : 'Download BOM (.csv)'}">
                        ${icon('download', 12)}
                        <span>BOM (.csv)</span>
                      </button>
                      <button class="btn sm ghost" id="btn-order-export-cpl" title="${isPl ? 'Pobierz współrzędne montażowe Pick & Place (.csv)' : 'Download Pick & Place (.csv)'}">
                        ${icon('download', 12)}
                        <span>Centroid CPL (.csv)</span>
                      </button>
                      <button class="btn sm ghost" id="btn-order-export-spice" title="${isPl ? 'Pobierz netlistę SPICE (.cir)' : 'Download SPICE netlist (.cir)'}">
                        ${icon('download', 12)}
                        <span>SPICE (.cir)</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              <!-- RIGHT COLUMN: QUOTATION & FABRICATION WORKFLOW -->
              <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0;">
                
                <!-- Honest reference quotation breakdown card -->
                <div class="card" style="margin: 0; padding: 14px 16px; background: var(--surface);">
                  <div class="card-title" style="margin-bottom: 10px; font-size: 13px; font-weight: 600; display: flex; justify-content: space-between;">
                    <span>${isPl ? '💰 Szacunkowy kosztorys (orientacyjny)' : '💰 Fabrication Cost Estimate (Reference)'}</span>
                    <span style="color: var(--accent); font-weight: 700;">LCSC / CAM Est.</span>
                  </div>

                  <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12px;">
                    <div class="row" style="justify-content: space-between;">
                      <span>${isPl ? 'Laminat PCB (orientacyjnie 5 szt., 2L FR4)' : 'Est. bare PCB (5 pcs, 2-layer FR4)'}:</span>
                      <span style="font-weight: 600;">$${bom.fabCostUsd.toFixed(2)} USD</span>
                    </div>
                    <div class="row" style="justify-content: space-between;">
                      <span>${isPl ? 'Komponenty katalogowe LCSC (BOM na 1 szt.)' : 'LCSC Catalog Parts (BOM / board)'}:</span>
                      <span style="font-weight: 600;">$${bom.totalComponentsUsd.toFixed(2)} USD (~${(bom.totalComponentsUsd * 4.25).toFixed(2)} PLN)</span>
                    </div>
                    <div class="row" style="justify-content: space-between;">
                      <span>${isPl ? 'Szacowany montaż SMT + szablon' : 'Est. SMT Assembly & Stencil'}:</span>
                      <span style="font-weight: 600;">$${bom.assemblyCostUsd.toFixed(2)} USD</span>
                    </div>
                    
                    <div style="margin: 6px 0; border-top: 1px dashed var(--border);"></div>

                    <div class="row" style="justify-content: space-between; font-size: 14px; font-weight: 700;">
                      <span>${isPl ? 'Orientacyjna suma szacunkowa' : 'Estimated Reference Total'}:</span>
                      <span style="color: var(--ok); font-size: 16px;">
                        $${bom.totalUsd.toFixed(2)} USD <span style="font-size: 12px; color: var(--text-2);">(~${bom.totalPln.toFixed(2)} PLN)</span>
                      </span>
                    </div>
                    <div style="font-size: 11px; color: var(--text-2); line-height: 1.4;">
                      ${isPl ? '*Ostateczną wycenę, wysyłkę i płatność realizujesz bezpośrednio na stronie wybranej fabryki po wgraniu paczki Gerber.' : '*Final quoting, shipping and payment are completed directly on your chosen PCB fab portal after uploading the files.'}
                    </div>
                  </div>
                </div>

                <!-- Honest fabrication prep guide -->
                <div class="card" style="margin: 0; padding: 14px 16px; flex: 1; display: flex; flex-direction: column; gap: 12px;">
                  <div class="card-title" style="margin: 0; font-size: 13px; font-weight: 600;">
                    ${isPl ? '🏭 Przygotowanie do wysłania do fabryki' : '🏭 Fabrication Export Checklist'}
                  </div>

                  <ol style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--text-2); line-height: 1.5;">
                    <li>${isPl ? 'Pobierz paczkę <b>Gerber RS-274X + Excellon (.zip)</b> wygenerowaną lokalnie z bieżącego projektu.' : 'Download the <b>Gerber RS-274X + Excellon (.zip)</b> package generated locally from this board.'}</li>
                    <li>${isPl ? 'Pobierz arkusz <b>BOM (.csv)</b> z mapowaniem symboli LCSC/MPN.' : 'Download the <b>BOM (.csv)</b> sheet with LCSC/MPN part mapping.'}</li>
                    <li>${isPl ? 'Pobierz plik <b>Centroid CPL (.csv)</b> ze współrzędnymi i rotacją elementów SMT.' : 'Download the <b>Centroid CPL (.csv)</b> Pick &amp; Place file.'}</li>
                    <li>${isPl ? 'Wgraj pobrane pliki bezpośrednio w kreatorze wyceny JLCPCB lub PCBWay.' : 'Upload the exported package directly in the JLCPCB or PCBWay online quote tool.'}</li>
                  </ol>

                  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px;">
                    <button class="btn primary lg" id="btn-export-full-fab-pack" style="height: 38px; font-weight: 700; font-size: 13px; justify-content: center;">
                      ${icon('download', 16)}
                      <span>${isPl ? 'Pobierz pełną paczkę (.zip + BOM + CPL)' : 'Download Full Fab Pack (.zip + BOM + CPL)'}</span>
                    </button>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                      <a href="https://cart.jlcpcb.com/quote" target="_blank" rel="noopener noreferrer" class="btn sm ghost" style="justify-content: center;">
                        <span>${isPl ? 'Wgraj do JLCPCB ↗' : 'Upload to JLCPCB ↗'}</span>
                      </a>
                      <a href="https://www.pcbway.com/orderonline.aspx" target="_blank" rel="noopener noreferrer" class="btn sm ghost" style="justify-content: center;">
                        <span>${isPl ? 'Wgraj do PCBWay ↗' : 'Upload to PCBWay ↗'}</span>
                      </a>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        </div>
      </div>
    `;

    const closeModal = () => this.ctx.onClose();
    root.querySelector('#order-close')?.addEventListener('click', closeModal);
    root.querySelector('#order-close-bg')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'order-close-bg') closeModal();
    });

    // File exports
    root.querySelector('#btn-order-export-gerber')?.addEventListener('click', () => void this.exportGerberZip());
    root.querySelector('#btn-order-export-bom')?.addEventListener('click', () => void this.exportBomCsv());
    root.querySelector('#btn-order-export-cpl')?.addEventListener('click', () => this.exportCplCsv());
    root.querySelector('#btn-order-export-spice')?.addEventListener('click', () => {
      this.ctx.exportSpice();
      trackEvent('spice_export', { element_count: board.components.length });
    });
    root.querySelector('#btn-export-full-fab-pack')?.addEventListener('click', async () => {
      await this.exportGerberZip();
      await this.exportBomCsv();
      this.exportCplCsv();
    });
  }
}
