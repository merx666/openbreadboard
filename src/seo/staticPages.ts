/**
 * Build-time static HTML generator for OpenBreadboard SEO pages, /en/ locale mirror, and sitemap.xml.
 * Runs in Vite closeBundle() using the already-compiled CSS/JS bundle paths from dist/index.html.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LANDING_EN } from '../home/translations.ts';

const BASE_URL = 'https://openbreadboard.online';
const BUILD_DATE = '2026-12-06';

interface SeoPageDef {
  slug: string;
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  breadcrumb: string;
  schemaType: 'WebPage' | 'TechArticle' | 'FAQPage';
  datePublished?: string;
  faq?: Array<{ q: string; a: string }>;
  ctaHref?: string;
  ctaLabel?: string;
  bodyHtml: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/');
}

const STATIC_PL_PAGES: SeoPageDef[] = [
  {
    slug: 'features',
    title: 'Funkcje OpenBreadboard — SPICE, Termowizja 2D, KiCad, Gerber RS-274X',
    description: 'Przegląd wszystkich możliwości OpenBreadboard: solvery MNA i SPICE, termowizja I²R, import .kicad_pcb/.brd, eksport Gerber RS-274X, BOM, CPL i wyzwania CTF.',
    h1: 'Wszystkie funkcje OpenBreadboard w jednym warsztacie.',
    eyebrow: '> architektura i moduły openbreadboard',
    breadcrumb: 'Funkcje',
    schemaType: 'WebPage',
    ctaHref: '/app.html',
    ctaLabel: 'Uruchom warsztat WebGPU',
    bodyHtml: `
      <p>OpenBreadboard łączy w jednym środowisku przeglądarkowym narzędzia do projektowania płytek drukowanych PCB, nieliniową symulację obwodów oraz wirtualne laboratorium diagnostyki usterek sprzętowych. Wszystkie obliczenia wykonują się lokalnie po stronie klienta bez wysyłania plików na serwer.</p>
      <h2>1. Silniki symulacji i fizyki obwodu</h2>
      <ul>
        <li><strong>Fast MNA DC Solver:</strong> szybka analiza węzłowa BFS z detekcją odłączonych gałęzi oraz zwarć do masy — idealna do wielusetczęściowych płytek takich jak MNT Reform 2 (529 elementów).</li>
        <li><strong>Nieliniowy Solver SPICE + PWR:</strong> stany przejściowe, tętnienia przetwornic impulsowych (buck TPS54302), automatyczne odkrywanie drzewa zasilania i eksport netlisty <code>.cir</code> zgodnej z ngspice.</li>
        <li><strong>Model termiczny I²R i mechaniczny:</strong> obliczanie mocy wydzielanej na uszkodzonych elementach, realistyczna emisyjność cyny w podczerwieni, parowanie IPA, zamrażacz oraz zależne od wygięcia laminatu mikropęknięcia ścieżek i BGA.</li>
      </ul>
      <h2>2. Laboratorium pomiarowe i rework SMD</h2>
      <ul>
        <li>Multimetr cyfrowy 6000 zliczeń (V DC, rezystancja Ω, test diody, pojemność, amperomierz 10 A wyłącznie w szeregu).</li>
        <li>Oscyloskop cyfrowy w trybie Roll / Auto z pauzą RUN/STOP do analizy narastania szyn i kluczowania przetwornic.</li>
        <li>Zasilacz warsztatowy z ograniczeniem prądowym OCP (100 mA / 500 mA) i wstrzykiwaniem napięcia (1 V / 3.3 V / 5 V) na podejrzaną linię.</li>
        <li>Kolba lutownicza 350 °C / 400 °C (z topnikiem lub na sucho), stacja hot-air, dolny podgrzewacz 120–150 °C, skalpel do cięcia ścieżek, zworki z drutu i katalog podzespołów LCSC/PCBWay.</li>
      </ul>
      <h2>3. CAD, import KiCad i eksport fabryczny CAM</h2>
      <p>Przeczytaj szczegóły o poszczególnych modułach:</p>
      <div class="seo-cards">
        <a class="seo-card" href="/kicad-import/"><h3>Import KiCad i Boardview</h3><p>Wczytywanie .kicad_pcb oraz .brd z automatycznym mapowaniem netlisty i padów.</p></a>
        <a class="seo-card" href="/gerber-export/"><h3>Eksport Gerber RS-274X</h3><p>Lokalne paczki produkcyjne .zip z warstwami miedzi, soldermaski, sitodruku i wierceń Excellon.</p></a>
        <a class="seo-card" href="/bom-cpl-generator/"><h3>Generator BOM i CPL</h3><p>Arkusze CSV z numerami LCSC/MPN i pozycjami SMT do wgrania w JLCPCB oraz PCBWay.</p></a>
        <a class="seo-card" href="/ctf-challenges/"><h3>Wyzwania naprawcze CTF</h3><p>Zagadki sprzętowe chronione deterministycznym skrótem SHA-256 topologii obwodu.</p></a>
      </div>
    `,
  },
  {
    slug: 'pcb-repair-simulator',
    title: 'Symulator naprawy elektroniki i PCB 3D — OpenBreadboard',
    description: 'Przeglądarkowy symulator naprawy płytek PCB i elektroniki SMD. Diagnozuj zwarcia, przerwy i zimne luty multimetrem, kamerą termowizyjną i stacją hot-air.',
    h1: 'Symulator naprawy elektroniki i PCB w przeglądarce.',
    eyebrow: '> board-level repair simulator',
    breadcrumb: 'Symulator naprawy PCB',
    schemaType: 'WebPage',
    ctaHref: '/app.html?boards=1',
    ctaLabel: 'Wybierz płytkę do naprawy',
    bodyHtml: `
      <p>Nauka naprawy elektroniki na poziomie płyty głównej (board-level repair) na prawdziwym sprzęcie wiąże się z ryzykiem trwałego przegrzania laminatu lub uszkodzenia drogiego układu SoC. OpenBreadboard odtwarza realny proces diagnostyczny w przeglądarce dzięki WebGPU i fizyce SPICE.</p>
      <h2>Realne scenariusze serwisowe zamiast klikanych animacji</h2>
      <p>W przeciwieństwie do statycznych kursów wideo lub prostych quizów, tutaj usterki nie są przypisane do skryptu kliknięć. Zwarty kondensator MLCC obciąża szynę zasilania zgodnie z prawem Ohma, uruchamia ograniczenie prądowe zasilacza (OCP) i rozgrzewa punkt zwarcia w modelu cieplnym I²R.</p>
      <ul>
        <li><strong>Zwarcia i upływności:</strong> lokalizuj uszkodzony kondensator wstrzykując niskie napięcie 1 V i obserwując kamerę IR albo nakładając IPA / zamrażacz.</li>
        <li><strong>Zimne luty i pęknięcia laminatu:</strong> wykrywaj przerywane połączenia naciskając płytkę sondą mechaniczną i sprawdzając poprawę przewodzenia pod hot-airem z topnikiem.</li>
        <li><strong>Prawdziwe otwarte płyty:</strong> trenuj na projektach takich jak <a href="/ctf-challenges/">MNT Reform 2 (529 elementów) oraz Antmicro Jetson Nano Baseboard</a>.</li>
      </ul>
      <p>Zobacz też poradnik praktyczny: <a href="/blog/diagnostyka-zwarc-pcb-termowizja-spice/">Jak zdiagnozować zwarcie na szynie zasilania PCB za pomocą termowizji i zasilacza OCP</a>.</p>
    `,
  },
  {
    slug: 'spice-circuit-simulation',
    title: 'Symulator SPICE i solver MNA w przeglądarce — OpenBreadboard',
    description: 'Nieliniowa symulacja SPICE i szybka analiza węzłowa MNA bezpośrednio na układzie PCB w przeglądarce, z oscyloskopem i eksportem netlisty .cir dla ngspice.',
    h1: 'Symulator obwodów SPICE i szybki solver MNA na żywej płytce PCB.',
    eyebrow: '> spice & modified nodal analysis',
    breadcrumb: 'Symulacja SPICE i MNA',
    schemaType: 'WebPage',
    ctaHref: '/app.html?board=buck',
    ctaLabel: 'Otwórz przetwornicę TPS54302 w SPICE',
    bodyHtml: `
      <p>OpenBreadboard łączy topologię fizycznego laminatu (ścieżki, przelotki, pady, przerwy i mostki) z dwoma uzupełniającymi się silnikami obliczeniowymi.</p>
      <h2>Dwa tryby pracy solvera</h2>
      <ul>
        <li><strong>Fast DC (MNA):</strong> deterministyczna analiza węzłowa z wykrywaniem pływających wysp miedzi (0.000 V na niepodłączonych węzłach) oraz błyskawiczną odpowiedzią podczas lutowania na dużych płytach.</li>
        <li><strong>SPICE oraz SPICE + PWR:</strong> nieliniowe modele diod, regulatorów LDO, przetwornic DC-DC (np. TPS54302), sekwencjonowania zasilania G3H → S5 → S0 oraz symulacja stanów nieustalonych dla oscyloskopu.</li>
      </ul>
      <h2>Eksport netlisty .cir do ngspice</h2>
      <p>W każdej chwili możesz wyeksportować aktualny stan płytki — wraz z wykonanymi cięciami ścieżek i przylutowanymi zworkami — do pliku tekstowego <code>.cir</code> kompatybilnego z ngspice, aby zweryfikować przebiegi poza przeglądarką.</p>
      <div class="callout-box"><p>Transparentność symulacji: układy scalone nieposiadające pełnego modelu SPICE w bibliotece są jawnie raportowane w eksporcie jako stuby wysokiej impedancji (hi-Z), bez ukrytych przybliżeń.</p></div>
    `,
  },
  {
    slug: 'kicad-import',
    title: 'Import KiCad (.kicad_pcb) i Boardview (.brd) online — OpenBreadboard',
    description: 'Wczytaj projekt KiCad .kicad_pcb lub plik OpenBoardView .brd prosto w przeglądarce. Podgląd 3D, śledzenie netlisty, symulacja SPICE i eksport fabryczny.',
    h1: 'Import projektów KiCad (.kicad_pcb) i Boardview (.brd) w przeglądarce.',
    eyebrow: '> kicad & openboardview importer',
    breadcrumb: 'Import KiCad i .brd',
    schemaType: 'WebPage',
    ctaHref: '/app.html',
    ctaLabel: 'Zaimportuj własną płytkę',
    bodyHtml: `
      <p>Przeciągnij plik <code>.kicad_pcb</code> (KiCad 6/7/8) lub <code>.brd</code> (format OpenBoardView) bezpośrednio na obszar roboczy w OpenBreadboard, aby zamienić projekt CAD w interaktywną płytkę testową 2D/3D.</p>
      <h2>Co wykonuje parser lokalnie w przeglądarce</h2>
      <ul>
        <li>Odczyt obrysu płytki, padów SMD/THT na obu warstwach miedzi, przelotek i ścieżek.</li>
        <li>Zbudowanie grafu połączeń elektrycznych (netlisty) umożliwiającego podświetlenie całych linii sygnałowych kliknięciem.</li>
        <li>Automatyczne rozpoznawanie pasywów oraz popularnych układów z bazy katalogowej LCSC/PCBWay do symulacji MNA/SPICE i wyceny BOM.</li>
      </ul>
      <p>Po wczytaniu płytki możesz użyć jej do sprawdzenia połączeń zasilania, zasymulowania zwarcia przed oddaniem do prototypowni lub wygenerowania paczki <a href="/gerber-export/">Gerber RS-274X + BOM + CPL</a>.</p>
    `,
  },
  {
    slug: 'gerber-export',
    title: 'Eksport Gerber RS-274X i wierceń Excellon online — OpenBreadboard',
    description: 'Generuj paczkę Gerber RS-274X oraz pliki wierceń Excellon (.zip) w przeglądarce bez instalowania ciężkich pakietów CAD. Gotowe do JLCPCB i PCBWay.',
    h1: 'Lokalny generator Gerber RS-274X i wierceń Excellon (.zip).',
    eyebrow: '> cam fabrication pipeline',
    breadcrumb: 'Eksport Gerber RS-274X',
    schemaType: 'WebPage',
    ctaHref: '/app.html?action=new-board',
    ctaLabel: 'Otwórz kreator PCB i eksport CAM',
    bodyHtml: `
      <p>OpenBreadboard generuje kompletną paczkę plików produkcyjnych CAM dla dwuwarstwowych płytek FR4 bez wysyłania projektu na żaden serwer zewnętrzny.</p>
      <h2>Zawartość pobieranego archiwum ZIP</h2>
      <ul>
        <li>Warstwy miedzi Top Copper i Bottom Copper (standard Gerber RS-274X).</li>
        <li>Maska lutownicza Top/Bottom Soldermask oraz sitodruk Top/Bottom Silkscreen.</li>
        <li>Obrys frezowania krawędzi (Board Outline / Edge Cuts).</li>
        <li>Plik wierceń CNC Excellon oraz czytelna specyfikacja <code>FABRICATION-SPEC.txt</code> (grubość laminatu 1.6 mm FR4, miedź 1 oz / 35 µm, minimalna ścieżka 0.15 mm).</li>
      </ul>
      <p>W tym samym oknie eksportu wygenerujesz także arkusze <a href="/bom-cpl-generator/">BOM (.csv) oraz Centroid CPL (.csv)</a> do montażu automatycznego SMT.</p>
    `,
  },
  {
    slug: 'bom-cpl-generator',
    title: 'Generator BOM i Centroid CPL (SMT) dla JLCPCB i PCBWay — OpenBreadboard',
    description: 'Automatyczne zestawienie komponentów BOM z kodami LCSC/PCBWay oraz plik pozycji montażowych Centroid CPL (.csv) prosto z edytora PCB w przeglądarce.',
    h1: 'Generator listy BOM (LCSC) i współrzędnych montażowych CPL (.csv).',
    eyebrow: '> bom & pick-and-place smt',
    breadcrumb: 'Generator BOM i CPL',
    schemaType: 'WebPage',
    ctaHref: '/app.html?action=new-board',
    ctaLabel: 'Uruchom kreator BOM i CPL',
    bodyHtml: `
      <p>Przygotowując prototypową serię SMT w JLCPCB lub PCBWay, oprócz plików Gerber potrzebujesz poprawnie sformatowanego zestawienia części (Bill of Materials) oraz pliku Pick &amp; Place (Component Placement List).</p>
      <h2>Format wyjściowych plików CSV</h2>
      <ul>
        <li><strong>BOM (<code>OpenBreadboard-*-BOM.csv</code>):</strong> grupuje komponenty według wartości i obudowy, zawiera kolumny <code>Designators</code>, <code>Quantity</code>, <code>Package</code>, <code>Manufacturer</code>, <code>MPN</code>, dopasowany numer <code>LCSC Part #</code>, numer <code>PCBWay Part #</code> oraz orientacyjną cenę jednostkową z katalogu.</li>
        <li><strong>CPL (<code>OpenBreadboard-*-CPL.csv</code>):</strong> eksportuje współrzędne środka <code>Mid X(mm)</code>, <code>Mid Y(mm)</code>, kąt rotacji i warstwę (Top/Bottom) dla każdego elementu SMD/THT.</li>
      </ul>
      <p>Po wyeksportowaniu pełnej paczki wgrywasz pobrane pliki bezpośrednio w kreatorze wyceny wybranej fabryki PCB.</p>
    `,
  },
  {
    slug: 'electronics-repair-training',
    title: 'Darmowy trening naprawy elektroniki i diagnostyki PCB — OpenBreadboard',
    description: 'Praktyczna nauka szukania usterek na płytkach PCB: pomiary w trybie diody, lokalizowanie zwarć, próba zwarciowa i praca ze stacją hot-air w przeglądarce.',
    h1: 'Nauka diagnostyki usterek elektroniki krok po kroku w przeglądarce.',
    eyebrow: '> training & lab exercises',
    breadcrumb: 'Trening naprawy elektroniki',
    schemaType: 'WebPage',
    ctaHref: '/app.html?tutorial=1',
    ctaLabel: 'Uruchom interaktywny samouczek',
    bodyHtml: `
      <p>Największym problemem początkujących adeptów serwisu elektroniki jest moment między otwarciem obudowy a podjęciem decyzji, gdzie przyłożyć pierwszą sondę multimetru. Wbudowana seria samouczków w OpenBreadboard uczy uporządkowanej metody diagnostycznej.</p>
      <h2>Czego nauczysz się w samouczkach i scenariuszach</h2>
      <ol>
        <li>Pomiary napięć względem masy oraz sprawdzanie spadków w trybie testu diody przed włączeniem zasilania.</li>
        <li>Bezpieczne ograniczanie prądu na zasilaczu warsztatowym (OCP) i próba zwarciowa na szynie 3.3 V.</li>
        <li>Odróżnianie odbić podczerwieni na gołym lucie od realnego źródła ciepła w kamerze IR oraz test z alkoholem IPA i zamrażaczem.</li>
        <li>Prawidłowe wygrzewanie i wymiana uszkodzonych elementów z użyciem dolnego podgrzewacza oraz mycie resztek topnika przed testem końcowym.</li>
      </ol>
    `,
  },
  {
    slug: 'ctf-challenges',
    title: 'Wyzwania CTF naprawy sprzętu i MNT Reform 2 — OpenBreadboard',
    description: 'Rozwiązuj realistyczne awarie na płycie laptopa MNT Reform 2 (529 części) oraz Jetson Nano Baseboard i zdobywaj deterministyczne flagi PCB{...}.',
    h1: 'Sprzętowe wyzwania naprawcze CTF na realnych płytach Open Hardware.',
    eyebrow: '> hardware ctf & open boards',
    breadcrumb: 'Wyzwania CTF',
    schemaType: 'WebPage',
    ctaHref: '/app.html?board=reform',
    ctaLabel: 'Otwórz MNT Reform 2 (529 części)',
    bodyHtml: `
      <p>Każde wyzwanie naprawcze w OpenBreadboard weryfikuje zarówno napięcia na punktach pomiarowych po uruchomieniu płyty, jak i zgodność topologii połączeń ze sprawnym projektem wzorcowym.</p>
      <h2>Wbudowane konstrukcje Open Hardware</h2>
      <ul>
        <li><strong>MNT Reform 2 Motherboard rev 3.0 (CERN-OHL-S-2.0, 529 części):</strong> płyta główna otwartego laptopa wraca z serwisu z martwą szyną 3.3 V przy sprawnym zasilaniu wejściowym. Znajdź przyczynę i usuń usterkę bez pozostawiania zwory czy zabrudzeń.</li>
        <li><strong>Antmicro Jetson Nano / Xavier NX Baseboard (Apache-2.0, 392 części):</strong> płyta nośna zasilana 12 V bez szyny 3.3 V oraz z niestabilnym 5 V zanikającym pod naciskiem laminatu.</li>
        <li><strong>Własne zagadki przez URL (<code>#s=…</code>):</strong> w trybie Author Studio zasiej dowolne usterki na swojej płytce i zablokuj kryptograficzną flagę <code>PCB{…}</code> (SHA-256) w linku gotowym do wysłania studentom lub społeczności.</li>
      </ul>
      <p>Zobacz także dokumentację tworzenia paczek modyfikacji z własnymi zadaniami: <a href="/modding.html">Przewodnik po modach</a>.</p>
    `,
  },
  {
    slug: 'docs',
    title: 'Dokumentacja OpenBreadboard — skróty, przyrządy i solvery',
    description: 'Dokumentacja użytkownika OpenBreadboard: obsługa multimetru, oscyloskopu, kamery termowizyjnej, skróty klawiszowe oraz różnice między solverami Fast DC i SPICE.',
    h1: 'Dokumentacja warsztatu OpenBreadboard.',
    eyebrow: '> handbook & keyboard shortcuts',
    breadcrumb: 'Dokumentacja',
    schemaType: 'WebPage',
    ctaHref: '/app.html',
    ctaLabel: 'Przejdź do stołu warsztatowego',
    bodyHtml: `
      <h2>Podstawowe skróty klawiszowe</h2>
      <ul>
        <li><code>Tab</code> — przełączanie widoku 2D / 3D (WebGPU)</li>
        <li><code>F</code> — obrót strony płytki (Top / Bottom / Both)</li>
        <li><code>C</code> — dopasowanie płytki do rozmiaru ekranu</li>
        <li><code>P</code> — włączenie / wyłączenie zasilacza warsztatowego</li>
        <li><code>K</code> — otwarcie kreatora płytek CAD i bazy części LCSC</li>
        <li><code>L</code> — przełączenie języka interfejsu PL / EN</li>
        <li><code>?</code> — pełna lista skrótów w aplikacji</li>
      </ul>
      <h2>Zasoby techniczne projektu</h2>
      <ul>
        <li><a href="/modding.html">Tworzenie własnych płytek i paczek mod.zip</a> — format <code>openbreadboard-mod/1</code>, starter-kit i schematy.</li>
        <li><a href="/spice-circuit-simulation/">Solvery Fast MNA vs SPICE + PWR</a> — kiedy stosować który silnik i jak eksportować <code>.cir</code>.</li>
        <li><a href="/kicad-import/">Import KiCad i OpenBoardView</a> — wspierane warstwy i mapowanie komponentów.</li>
        <li><a href="/faq/">FAQ</a> — wymagania WebGPU, prywatność i zgodność z fabrykami PCB.</li>
        <li><a href="https://github.com/merx666/openbreadboard" target="_blank" rel="noopener noreferrer" data-analytics="github-repo" data-placement="docs">Kod źródłowy i zgłoszenia błędów na GitHub ↗</a></li>
      </ul>
    `,
  },
  {
    slug: 'faq',
    title: 'FAQ OpenBreadboard — wymagania, prywatność i formaty plików',
    description: 'Najczęstsze pytania o OpenBreadboard: wymagania WebGPU, bezpieczeństwo plików KiCad, dokładność symulatora SPICE, licencja Apache-2.0 i eksport do JLCPCB.',
    h1: 'Często zadawane pytania (FAQ) — OpenBreadboard.',
    eyebrow: '> pytania i odpowiedzi',
    breadcrumb: 'FAQ',
    schemaType: 'FAQPage',
    ctaHref: '/app.html',
    ctaLabel: 'Wypróbuj OpenBreadboard w przeglądarce',
    faq: [
      {
        q: 'Czy OpenBreadboard jest całkowicie darmowy i open-source?',
        a: 'Tak. OpenBreadboard jest oprogramowaniem open-source wydanym na licencji Apache-2.0. Wszystkie funkcje projektowania, symulacji MNA/SPICE, importu KiCad oraz eksportu Gerber RS-274X, BOM i CPL są darmowe i dostępne bez zakładania konta.',
      },
      {
        q: 'Jakiej przeglądarki potrzebuje warsztat 3D?',
        a: 'Interaktywny warsztat (/app.html) wykorzystuje WebGPU — działa natywnie w Google Chrome i Microsoft Edge od wersji 113+, Safari 26+ (macOS/iOS 26+) oraz Firefox 141+ (Windows) i 145+ (Mac Apple Silicon).',
      },
      {
        q: 'Jakie formaty plików są obsługiwane?',
        a: 'Import: .kicad_pcb (KiCad), .brd (OpenBoardView), .pcbfix.json oraz paczki modów .zip. Eksport: Gerber RS-274X + Excellon (.zip), BOM (.csv), Centroid CPL (.csv) oraz netlisty SPICE (.cir).',
      },
      {
        q: 'Czy moje projekty są wysyłane na serwer?',
        a: 'Nie. Cała symulacja obwodów, rendering WebGPU oraz generowanie plików produkcyjnych wykonuje się lokalnie w pamięci przeglądarki.',
      },
      {
        q: 'Dlaczego niektóre skomplikowane układy scalone nie mają pełnej symulacji wewnętrznej?',
        a: 'Otwarty projekt nie dysponuje tajnymi modelami SPICE układów SoC ani zastrzeżonych sterowników. Elementy bez znanego modelu są rzetelnie oznaczane w eksporcie jako stuby wysokiej impedancji (hi-Z), podczas gdy regulatory, przetwornice buck, diody i pasywy posiadają jawne modele fizyczne.',
      },
    ],
    bodyHtml: `
      <div class="faq-list">
        <details class="faq-item" open>
          <summary>Czy OpenBreadboard jest całkowicie darmowy i open-source?</summary>
          <p>Tak. OpenBreadboard jest oprogramowaniem open-source wydanym na licencji Apache-2.0. Wszystkie funkcje projektowania, symulacji MNA/SPICE, importu KiCad oraz eksportu Gerber RS-274X, BOM i CPL są darmowe i dostępne bez zakładania konta.</p>
        </details>
        <details class="faq-item" open>
          <summary>Jakiej przeglądarki potrzebuje warsztat 3D?</summary>
          <p>Interaktywny warsztat (/app.html) wykorzystuje WebGPU — działa natywnie w Google Chrome i Microsoft Edge od wersji 113+, Safari 26+ (macOS/iOS 26+) oraz Firefox 141+ (Windows) i 145+ (Mac Apple Silicon).</p>
        </details>
        <details class="faq-item" open>
          <summary>Jakie formaty plików są obsługiwane?</summary>
          <p>Import: .kicad_pcb (KiCad), .brd (OpenBoardView), .pcbfix.json oraz paczki modów .zip. Eksport: Gerber RS-274X + Excellon (.zip), BOM (.csv), Centroid CPL (.csv) oraz netlisty SPICE (.cir).</p>
        </details>
        <details class="faq-item" open>
          <summary>Czy moje projekty są wysyłane na serwer?</summary>
          <p>Nie. Cała symulacja obwodów, rendering WebGPU oraz generowanie plików produkcyjnych wykonuje się lokalnie w pamięci przeglądarki.</p>
        </details>
        <details class="faq-item" open>
          <summary>Dlaczego niektóre skomplikowane układy scalone nie mają pełnej symulacji wewnętrznej?</summary>
          <p>Otwarty projekt nie dysponuje tajnymi modelami SPICE układów SoC ani zastrzeżonych sterowników. Elementy bez znanego modelu są rzetelnie oznaczane w eksporcie jako stuby wysokiej impedancji (hi-Z), podczas gdy regulatory, przetwornice buck, diody i pasywy posiadają jawne modele fizyczne.</p>
        </details>
      </div>
    `,
  },
  {
    slug: 'changelog',
    title: 'Changelog OpenBreadboard — wydanie v0.1.0 i historia zmian',
    description: 'Dziennik zmian OpenBreadboard: wydanie v0.1.0, generator Gerber RS-274X, interaktywny podgląd 3D płytek ESP32/MNT Reform 2 i optymalizacje SEO/WebGPU.',
    h1: 'Historia zmian i wydania OpenBreadboard.',
    eyebrow: '> release notes & changelog',
    breadcrumb: 'Changelog',
    schemaType: 'WebPage',
    ctaHref: 'https://github.com/merx666/openbreadboard/releases',
    ctaLabel: 'Zobacz wydania na GitHub',
    bodyHtml: `
      <h2>v0.1.0 — Publiczne wydanie produkcyjne (2026-12-06)</h2>
      <ul>
        <li><strong>Kamień milowy warsztatu 3D:</strong> renderer WebGPU z widokiem Top/Bottom/Both, X-Ray, mapą napięć i mapą cieplną I²R w czasie rzeczywistym.</li>
        <li><strong>Solvery MNA + SPICE:</strong> analiza zasilania, oscyloskop Roll/Auto, multimetr 6000 zliczeń, zasilacz z OCP i wstrzykiwaniem napięcia oraz eksport <code>.cir</code>.</li>
        <li><strong>Otwarte płyty i CTF:</strong> ESP32 DevKit, Arduino Uno, Raspberry Pi Pico, Pi Zero 2 W, przetwornica TPS54302, ECU 12V, MNT Reform 2 (529 elementów) oraz Antmicro Jetson Nano Baseboard (392 elementy).</li>
        <li><strong>Pakiet CAM:</strong> generator Gerber RS-274X + Excellon (.zip), kalkulator BOM z kodami LCSC/PCBWay oraz eksport SMT Centroid CPL (.csv).</li>
        <li><strong>Architektura wielojęzyczna PL/EN:</strong> dedykowana wersja polska (<code>/</code>), lustro angielskie (<code>/en/</code>) oraz podstrony dokumentacji i poradników diagnostycznych.</li>
      </ul>
    `,
  },
  {
    slug: 'blog/diagnostyka-zwarc-pcb-termowizja-spice',
    title: 'Jak zdiagnozować zwarcie na szynie zasilania PCB — termowizja i SPICE',
    description: 'Praktyczny poradnik diagnostyki zwarć na płytkach drukowanych: pomiar rezystancji względem masy, próba zwarciowa OCP, pułapka emisyjności cyny w kamerze IR i test IPA.',
    h1: 'Jak zdiagnozować zwarcie na szynie zasilania PCB: termowizja, IPA i wstrzykiwanie napięcia.',
    eyebrow: '> poradnik inżynierski · diagnostyka usterek',
    breadcrumb: 'Diagnostyka zwarć PCB',
    schemaType: 'TechArticle',
    datePublished: BUILD_DATE,
    ctaHref: '/app.html?board=reform',
    ctaLabel: 'Przećwicz na płycie MNT Reform 2',
    bodyHtml: `
      <p class="article-meta"><span>Autor: Zespół OpenBreadboard</span> · <span>Data: ${BUILD_DATE}</span> · <span>Czas czytania: 6 min</span></p>
      <p>Martwa płyta główna, która nie podnosi głównej szyny <code>3.3V</code> lub <code>5V</code>, to jeden z najczęstszych przypadków trafiających na biurko serwisowe. Zanim wylutujesz regulator lub sięgniesz po stację hot-air, przejdź przez bezpieczną, powtarzalną sekwencję pomiarów.</p>
      <h2>Krok 1: Pomiar rezystancji do masy na odłączonym zasilaniu</h2>
      <p>Przełącz multimetr na zakres rezystancji (<code>Ω</code>) lub tryb testu diody, przyłóż czarną sondę do sprawdzonej masy (GND), a czerwoną do dławika wyjściowego przetwornicy lub padu kondensatora odsprzęgającego. Odczyt poniżej kilku omów świadczy o twardym zwarciu na gałęzi.</p>
      <h2>Krok 2: Dlaczego zwarcie MLCC trudno wykryć samym multimetrem</h2>
      <p>Na pojedynczej szynie zasilania bywa połączonych równolegle kilkadziesiąt kondensatorów ceramicznych MLCC. Każdy zdrowy kondensator widoczny jest w obwodzie równolegle z tym samym zwarciem — miernik pokaże niemal identyczną, niską rezystancję na całej płytce.</p>
      <h2>Krok 3: Kontrolowane wstrzykiwanie napięcia i fizyka I²R</h2>
      <p>Podłącz zasilacz laboratoryjny z ustawionym bezpiecznym limitem prądu (OCP) oraz napięciem niższym lub równym nominalnemu napięciu danej linii (w OpenBreadboard zacznij od <code>Inject 1 V · 3 A</code>). Ciepło wydzielane w uszkodzonym komponencie rośnie z kwadratem prądu ($P = I^2 R$), dlatego to właśnie element zwierający zacznie oddawać ciepło do laminatu i sąsiednich płaszczyzn miedzi.</p>
      <h2>Krok 4: Pułapka emisyjności w kamerze IR i test alkoholem IPA</h2>
      <p>Goła cyna oraz czyste pady SMD mają bardzo niską emisyjność podczerwieni i na kamerze termowizyjnej odbijają chłód otoczenia — potrafią wyglądać na zimniejsze niż ciemna soldermaska obok. Dlatego na podejrzanym obszarze użyj kalafonii, cienkiej warstwy alkoholu izopropylowego (IPA) lub zamrażacza: punkt o najwyższej temperaturze jako pierwszy odparuje alkohol lub roztopi szron.</p>
      <div class="callout-box"><p>Chcesz przećwiczyć pełną procedurę w bezpiecznych warunkach? Otwórz <a href="/app.html?board=reform">scenariusz naprawczy MNT Reform 2</a> lub uruchom wbudowany <a href="/app.html?tutorial=1">samouczek krok po kroku</a>.</p></div>
    `,
  },
  {
    slug: 'blog/zimne-luty-mikropekniecia-rework-pcb',
    title: 'Zimne luty i mikropęknięcia laminatu PCB — detekcja i rework',
    description: 'Dlaczego niektóre usterki PCB znikają po naciśnięciu płytki lub nagrzaniu? Wykrywanie oporowych zimnych lutów, pęknięć padów QFN i bezpieczny rework z podgrzewaczem.',
    h1: 'Zimne luty i mikropęknięcia laminatu: dlaczego usterki zależą od temperatury i nacisku.',
    eyebrow: '> poradnik inżynierski · rework smd',
    breadcrumb: 'Zimne luty i mikropęknięcia',
    schemaType: 'TechArticle',
    datePublished: BUILD_DATE,
    ctaHref: '/app.html?board=jetson',
    ctaLabel: 'Zbadaj płytę Jetson Nano z niestabilną linią 5V',
    bodyHtml: `
      <p class="article-meta"><span>Autor: Zespół OpenBreadboard</span> · <span>Data: ${BUILD_DATE}</span> · <span>Czas czytania: 5 min</span></p>
      <p>Usterki przerywane (intermittent faults) potrafią frustrować bardziej niż twarde zwarcie: na biurku urządzenie wstaje, ale po zamknięciu obudowy albo po dziesięciu minutach pracy szyna zasilania zanika.</p>
      <h2>Skąd biorą się pęknięcia po naprężeniach mechanicznych i szoku termicznym</h2>
      <p>Duże obudowy ceramiczne MLCC oraz układy QFN/BGA umieszczone blisko krawędzi PCB lub śrub montażowych przenoszą naprężenia zginające laminatu FR4 prosto na spoinę lutowniczą. Mikropęknięcie potrafi przewodzić prąd przy lekkim dociśnięciu płytki i otwierać obwód po odpuszczeniu nacisku.</p>
      <h2>Diagnostyka pod naciskiem i zamrażaczem w OpenBreadboard</h2>
      <ul>
        <li>Uruchom symulację zasilania w trybie <strong>SPICE + PWR</strong> i obserwuj wykres oscyloskopu lub stabilność napięcia na szynie.</li>
        <li>Narzędziem <strong>nacisku mechanicznego (Flex / Press)</strong> wyginaj delikatnie okolice przetwornic i większych dławików — w modelu mechanicznym mikropęknięcie zmieni przewodność.</li>
        <li>Porównaj zachowanie obwodu po schłodzeniu zamrażaczem oraz podczas podgrzewania dolnym preheaterem (<code>120 °C / 150 °C</code>).</li>
      </ul>
      <h2>Rework bez uszkadzania sąsiednich komponentów</h2>
      <p>Przed przelutowaniem wadliwego złącza nałóż topnik (flux) i rozgrzej laminat od spodu podgrzewaczem — płaszczyzny masy błyskawicznie odprowadzają ciepło, więc próba grzania samej nogi suchą kolbą sprzyja wyrwaniu padu. Na koniec zmyj resztki topnika alkoholem IPA, ponieważ testy końcowe sprawdzają również czystość laminatu.</p>
      <div class="callout-box"><p>Sprawdź w praktyce płytkę z niestabilną linią zasilania: <a href="/app.html?board=jetson">Antmicro Jetson Nano Baseboard w OpenBreadboard</a>.</p></div>
    `,
  },
];

function extractBuiltHomeAssets(distDir: string): { cssLinks: string; jsScript: string } {
  const indexHtmlPath = join(distDir, 'index.html');
  const html = readFileSync(indexHtmlPath, 'utf-8');
  const cssMatches = html.match(/<link rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"[^>]*>/g) ?? [];
  const jsMatch = html.match(/<script type="module"[^>]+src="\/assets\/[^"]+\.js"[^>]*><\/script>/)?.[0] ?? '';
  return {
    cssLinks: cssMatches.join('\n    '),
    jsScript: jsMatch,
  };
}

function buildPlSubpageHtml(page: SeoPageDef, cssLinks: string, jsScript: string): string {
  const canonical = `${BASE_URL}/${page.slug}/`;
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'OpenBreadboard', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: canonical },
      ],
    },
  ];

  if (page.schemaType === 'TechArticle') {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${canonical}#article`,
      headline: page.title,
      description: page.description,
      inLanguage: 'pl',
      url: canonical,
      mainEntityOfPage: canonical,
      datePublished: page.datePublished ?? BUILD_DATE,
      dateModified: BUILD_DATE,
      image: `${BASE_URL}/og-openbreadboard.png`,
      author: { '@type': 'Person', name: 'merx666', url: 'https://github.com/merx666' },
      publisher: { '@type': 'Organization', name: 'OpenBreadboard', url: `${BASE_URL}/` },
    });
  } else if (page.schemaType === 'FAQPage' && page.faq) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: page.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  } else {
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: page.title,
      description: page.description,
      inLanguage: 'pl',
      isPartOf: { '@id': `${BASE_URL}/#website` },
    });
  }

  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="index, follow" />
    <meta name="theme-color" content="#070709" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="${page.schemaType === 'TechArticle' ? 'article' : 'website'}" />
    <meta property="og:site_name" content="OpenBreadboard" />
    <meta property="og:locale" content="pl_PL" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:image" content="${BASE_URL}/og-openbreadboard.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${BASE_URL}/og-openbreadboard.png" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-180.png" />
    <link rel="manifest" href="/app.webmanifest" />
    ${cssLinks}
    <script type="application/ld+json">
${safeJsonLd({ '@context': 'https://schema.org', '@graph': graph })}
    </script>
  </head>
  <body>
    <a class="skip" href="#main">Przejdź do treści</a>
    <header class="nav">
      <a class="logo" href="/" aria-label="OpenBreadboard — strona główna"><span data-mark></span><span class="wordmark">OpenBreadboard</span></a>
      <nav aria-label="Nawigacja">
        <a href="/features/">Funkcje</a>
        <a href="/pcb-repair-simulator/">Symulator napraw</a>
        <a href="/spice-circuit-simulation/">Symulacja SPICE</a>
        <a href="/docs/">Dokumentacja</a>
        <a href="/faq/">FAQ</a>
        <a href="/modding.html">Mody</a>
      </nav>
      <div class="nav-actions">
        <a class="nav-util lang-link" href="/en/" hreflang="en" title="English version">EN</a>
        <a class="nav-util" href="https://github.com/merx666/openbreadboard" target="_blank" rel="noopener noreferrer" data-analytics="github-repo" data-placement="header">★ GitHub</a>
        <a class="btn primary small" href="/app.html">Otwórz warsztat</a>
      </div>
    </header>

    <main id="main">
      <article class="article-wrap">
        <nav class="breadcrumb" aria-label="Ścieżka nawigacji">
          <a href="/">OpenBreadboard</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${escapeHtml(page.breadcrumb)}</span>
        </nav>
        <p class="eyebrow">${escapeHtml(page.eyebrow)}</p>
        <h1>${escapeHtml(page.h1)}</h1>
        <div class="article-body">
          ${page.bodyHtml}
          <div class="cta" style="margin-top: 32px;">
            <a class="btn primary" href="${escapeHtml(page.ctaHref ?? '/app.html')}">${escapeHtml(page.ctaLabel ?? 'Otwórz warsztat naprawczy')} <span aria-hidden="true">→</span></a>
            <a class="btn ghost" href="https://github.com/merx666/openbreadboard" target="_blank" rel="noopener noreferrer" data-analytics="github-star" data-placement="${escapeHtml(page.slug)}">★ Gwiazdka na GitHub</a>
            <a class="btn ghost" href="/">Wróć na stronę główną</a>
          </div>
        </div>
      </article>
    </main>

    <footer class="foot">
      <span class="logo small"><span data-mark></span><span class="wordmark">OpenBreadboard</span></span>
      <span class="muted">OpenBreadboard · Open-Source Studio PCB &amp; Symulator Napraw · Apache-2.0 · <span data-year></span></span>
      <div class="foot-links">
        <a href="/">Strona główna</a>
        <a href="/features/">Funkcje</a>
        <a href="/pcb-repair-simulator/">Symulator napraw</a>
        <a href="/kicad-import/">Import KiCad</a>
        <a href="/gerber-export/">Eksport Gerber</a>
        <a href="/bom-cpl-generator/">BOM &amp; CPL</a>
        <a href="/ctf-challenges/">Wyzwania CTF</a>
        <a href="/docs/">Dokumentacja</a>
        <a href="/faq/">FAQ</a>
        <a href="/en/" hreflang="en">English</a>
        <a href="https://github.com/merx666/openbreadboard" target="_blank" rel="noopener noreferrer" data-analytics="github-repo" data-placement="footer">GitHub</a>
      </div>
    </footer>
    ${jsScript}
  </body>
</html>
`;
}

function buildEnglishMirrorHtml(distIndexHtml: string): string {
  const en = LANDING_EN;
  const enFaqJsonLd = safeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        name: 'OpenBreadboard',
        url: `${BASE_URL}/`,
        inLanguage: ['pl', 'en'],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${BASE_URL}/en/#app`,
        name: 'OpenBreadboard',
        url: `${BASE_URL}/en/`,
        installUrl: `${BASE_URL}/app.html`,
        codeRepository: 'https://github.com/merx666/openbreadboard',
        inLanguage: ['en', 'pl'],
        description:
          'Open-source browser PCB studio, SPICE/MNA circuit simulator, and 3D board-level repair trainer with KiCad import and local Gerber RS-274X, BOM, and CPL export.',
        applicationCategory: 'DesignApplication',
        applicationSubCategory: 'PCB CAD & SPICE Circuit Simulator',
        operatingSystem: 'Any (WebGPU Browser)',
        browserRequirements:
          'Requires WebGPU: Chrome or Edge 113+, Safari 26+, or Firefox 141+ (Windows) / 145+ (macOS Apple silicon).',
        softwareVersion: '0.1.0',
        license: 'https://www.apache.org/licenses/LICENSE-2.0',
        isAccessibleForFree: true,
        author: { '@type': 'Person', name: 'merx666', url: 'https://github.com/merx666' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        screenshot: `${BASE_URL}/og-openbreadboard.png`,
      },
      {
        '@type': 'FAQPage',
        '@id': `${BASE_URL}/en/#faq`,
        mainEntity: en.faq.items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  });

  let html = distIndexHtml
    .replace('<html lang="pl">', '<html lang="en">')
    .replace(
      /<title>[^<]*<\/title>/,
      '<title>OpenBreadboard — Browser PCB Studio, SPICE &amp; Repair Simulator</title>',
    )
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      '<meta name="description" content="Open-source 3D PCB repair simulator and SPICE/MNA workbench in the browser. Multimeter, oscilloscope, IR thermal camera, KiCad import &amp; Gerber RS-274X, BOM, CPL export." />',
    )
    .replace(
      '<link rel="canonical" href="https://openbreadboard.online/" />',
      '<link rel="canonical" href="https://openbreadboard.online/en/" />',
    )
    .replace('<meta property="og:locale" content="pl_PL" />', '<meta property="og:locale" content="en_US" />')
    .replace('<meta property="og:locale:alternate" content="en_US" />', '<meta property="og:locale:alternate" content="pl_PL" />')
    .replace('<meta property="og:url" content="https://openbreadboard.online/" />', '<meta property="og:url" content="https://openbreadboard.online/en/" />')
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      '<meta property="og:title" content="OpenBreadboard — Browser PCB Studio, SPICE &amp; Repair Simulator" />',
    )
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      '<meta property="og:description" content="Open-source 3D PCB repair simulator and SPICE/MNA workbench in the browser. KiCad import &amp; Gerber RS-274X, BOM, CPL export." />',
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      '<meta name="twitter:title" content="OpenBreadboard — Browser PCB Studio, SPICE &amp; Repair Simulator" />',
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      '<meta name="twitter:description" content="Open-source 3D PCB repair simulator and SPICE/MNA workbench in the browser. KiCad import &amp; Gerber export." />',
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">\n${enFaqJsonLd}\n    </script>`,
    )
    .replace(
      '<a class="nav-util lang-link" href="/en/" hreflang="en" title="English version">EN</a>',
      '<a class="nav-util lang-link" href="/" hreflang="pl" title="Wersja polska">PL</a>',
    )
    .replace('<h1>Projektuj PCB, Symuluj SPICE i Naprawiaj Usterki w 3D.</h1>', `<h1>${escapeHtml(en.hero.title)}</h1>`)
    .replace(
      /<p class="lede">[\s\S]*?<\/p>/,
      `<p class="lede">\n            ${escapeHtml(en.hero.lede)}\n          </p>`,
    )
    .replace(
      'Otwórz warsztat naprawczy <span aria-hidden="true">→</span>',
      `${escapeHtml(en.hero.ctaPrimary)} <span aria-hidden="true">→</span>`,
    )
    .replace('Rozpocznij wyzwanie naprawcze', escapeHtml(en.hero.ctaSecondary))
    .replace('Wesprzyj projekt gwiazdką na GitHub', escapeHtml(en.hero.ctaGithub));

  // Replace FAQ block inside static EN HTML so visible English text matches JSON-LD 1:1 even without JS
  const enFaqHtml = en.faq.items
    .map(
      (item, idx) =>
        `          <details class="faq-item"${idx === 0 ? ' open' : ''}>\n            <summary>${escapeHtml(item.q)}</summary>\n            <p>${escapeHtml(item.a)}</p>\n          </details>`,
    )
    .join('\n');
  html = html.replace(
    /<div class="faq-list">[\s\S]*?<\/div>\s*<\/section>\s*\n\s*<!-- final CTA -->/,
    `<div class="faq-list">\n${enFaqHtml}\n        </div>\n      </section>\n\n      <!-- final CTA -->`,
  );

  return html;
}

function buildSitemapXml(): string {
  const staticUrls = STATIC_PL_PAGES.map(
    (p) => `  <url>\n    <loc>${BASE_URL}/${p.slug}/</loc>\n    <lastmod>${BUILD_DATE}</lastmod>\n  </url>`,
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${BASE_URL}/</loc>
    <xhtml:link rel="alternate" hreflang="pl" href="${BASE_URL}/" />
    <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}/en/" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/" />
    <lastmod>${BUILD_DATE}</lastmod>
  </url>
  <url>
    <loc>${BASE_URL}/en/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}/en/" />
    <xhtml:link rel="alternate" hreflang="pl" href="${BASE_URL}/" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/" />
    <lastmod>${BUILD_DATE}</lastmod>
  </url>
  <url>
    <loc>${BASE_URL}/modding.html</loc>
    <lastmod>${BUILD_DATE}</lastmod>
  </url>
${staticUrls}
</urlset>
`;
}

export function generateStaticSeoOutputs(distDir = 'dist'): void {
  const indexPath = join(distDir, 'index.html');
  if (!existsSync(indexPath)) return;

  const distIndexHtml = readFileSync(indexPath, 'utf-8');
  const { cssLinks, jsScript } = extractBuiltHomeAssets(distDir);

  // 1. /en/ English landing mirror
  const enDir = join(distDir, 'en');
  mkdirSync(enDir, { recursive: true });
  writeFileSync(join(enDir, 'index.html'), buildEnglishMirrorHtml(distIndexHtml), 'utf-8');

  // 2. All Polish SEO landing, tool, doc, FAQ & blog pages
  for (const page of STATIC_PL_PAGES) {
    const dir = join(distDir, page.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), buildPlSubpageHtml(page, cssLinks, jsScript), 'utf-8');
  }

  // 3. Complete sitemap.xml
  writeFileSync(join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
}
