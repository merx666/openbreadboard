/**
 * Translations for the OpenBreadboard landing page (/ and /en/).
 * All technical claims strictly match implemented modules and documentation.
 */

export interface FaqEntry {
  q: string;
  a: string;
}

export interface ComparisonRow {
  criterion: string;
  openBreadboard: string;
  desktopEdas: string;
  videoCourses: string;
}

export interface StepItem {
  num: string;
  title: string;
  desc: string;
}

export interface AudienceItem {
  tag: string;
  title: string;
  desc: string;
}

export interface LandingTranslations {
  skip: string;
  nav: {
    bench: string;
    faults: string;
    boards: string;
    challenges: string;
    docs: string;
    mods: string;
    github: string;
    cta: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    lede: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaGithub: string;
    micro: string;
    req: string;
    quickLabel: string;
    quickKicad: string;
    quickGerber: string;
    quickCreate: string;
    quickMod: string;
    frameTitle: string;
    btnOrbit: string;
    btnTop: string;
    btnBottom: string;
    btnReset: string;
    btnOpen: string;
    hint: string;
    figcaption: string;
  };
  bootlog: {
    note: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: StepItem[];
  };
  bench: {
    eyebrow: string;
    title: string;
    lede: string;
    cards: Array<{ title: string; desc: string }>;
  };
  faults: {
    eyebrow: string;
    title: string;
    lede: string;
    tags: string[];
  };
  boards: {
    eyebrow: string;
    title: string;
    lede1: string;
    lede2Prefix: string;
    honestEyebrow: string;
    honestTitle: string;
    honestDesc: string;
  };
  audience: {
    eyebrow: string;
    title: string;
    cards: AudienceItem[];
  };
  comparison: {
    eyebrow: string;
    title: string;
    lede: string;
    colFeature: string;
    colOb: string;
    colDesktop: string;
    colPassive: string;
    rows: ComparisonRow[];
  };
  challenges: {
    eyebrow: string;
    title: string;
    lede: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FaqEntry[];
  };
  final: {
    title: string;
    cta: string;
    ctaGithub: string;
  };
  footer: {
    subtitle: string;
    openBench: string;
    boardCatalog: string;
    featuresLink: string;
    docsLink: string;
    faqLink: string;
    makeMod: string;
    feedback: string;
  };
}

export const LANDING_PL: LandingTranslations = {
  skip: 'Przejdź do treści',
  nav: {
    bench: 'Warsztat',
    faults: 'Usterki',
    boards: 'Płytki',
    challenges: 'Wyzwania',
    docs: 'Dokumentacja',
    mods: 'Mody',
    github: 'GitHub',
    cta: 'Otwórz warsztat',
  },
  hero: {
    eyebrow: '> studio pcb & symulator napraw elektroniki w przeglądarce',
    title: 'Projektuj PCB, Symuluj SPICE i Naprawiaj Usterki w 3D.',
    lede: 'Otwarte środowisko inżynierskie w przeglądarce: nieliniowy solver SPICE/MNA, kamera termowizyjna, multimetr i oscyloskop oraz import KiCad (.kicad_pcb) i eksport paczek Gerber RS-274X z BOM i CPL.',
    ctaPrimary: 'Otwórz warsztat naprawczy',
    ctaSecondary: 'Rozpocznij wyzwanie naprawcze',
    ctaGithub: 'Wesprzyj projekt gwiazdką na GitHub',
    micro: 'Darmowy i open-source (Apache-2.0) · Działa lokalnie w przeglądarce (WebGPU) · Zero rejestracji',
    req: 'Wymagane WebGPU: Chrome / Edge 113+, Safari 26+ lub Firefox 141+ (Windows) / 145+ (Apple Silicon). Podgląd 3D powyżej działa w Canvas2D w każdej przeglądarce.',
    quickLabel: 'Szybkie akcje:',
    quickKicad: 'Importuj projekt KiCad',
    quickGerber: 'Eksportuj Gerber i BOM',
    quickCreate: 'Stwórz własną płytkę',
    quickMod: 'Przewodnik po modach',
    frameTitle: 'OpenBreadboard — podgląd 3D PCB',
    btnOrbit: '⟳ Obrót 3D',
    btnTop: 'Góra (Top)',
    btnBottom: 'Spód (Bottom)',
    btnReset: 'Reset',
    btnOpen: '▶ Warsztat',
    hint: '🖱️ Przeciągnij myszą lub palcem, aby obracać płytkę w 3D · Kółko: zoom · Najedź na element',
    figcaption: 'Interaktywny model 3D otwartych płytek (ESP32, Pico, Arduino, MNT Reform 2, Jetson Nano) — obracaj laminat i sprawdzaj numery części LCSC przed wejściem do warsztatu.',
  },
  bootlog: {
    note: 'Sekwencja rozruchu płyty głównej w silniku SPICE + PWR OpenBreadboard: pobór prądu na liniach G3H → S5 → S0 w czasie rzeczywistym.',
  },
  howItWorks: {
    eyebrow: '> od pomiaru do gotowej płytki',
    title: 'Jak działa warsztat w trzech krokach.',
    steps: [
      {
        num: '01',
        title: 'Wybierz płytkę lub wgraj KiCad / .brd',
        desc: 'Uruchom gotowe płytki edukacyjne (ESP32, Pico, Arduino, TPS54302, ECU), realny laptop MNT Reform 2 (529 elementów) albo zaimportuj własny projekt .kicad_pcb lub .brd.',
      },
      {
        num: '02',
        title: 'Mierz, termowizuj i naprawiaj w fizyce SPICE',
        desc: 'Użyj multimetru 6000 zliczeń, oscyloskopu, zasilacza z OCP, kamery IR, zamrażacza i stacji hot-air, aby znaleźć zwarcia MLCC, zimne luty lub mikropęknięcia laminatu.',
      },
      {
        num: '03',
        title: 'Zweryfikuj naprawę lub wyeksportuj do fabryki',
        desc: 'Przejdź kryptograficzne testy CTF topologii obwodu lub pobierz kompletną paczkę produkcyjną: Gerber RS-274X + Excellon (.zip), BOM (.csv), Centroid CPL (.csv) oraz netlistę SPICE (.cir).',
      },
    ],
  },
  bench: {
    eyebrow: '> wirtualne laboratorium pomiarowe',
    title: 'Przyrządy serwisowe podłączone do realnego solvera.',
    lede: 'Multimetr, oscyloskop, zasilacz i termowizja reagują bezpośrednio na topologię połączeń, spadki napięć, moc traconą I²R i ruch laminatu.',
    cards: [
      {
        title: 'Multimetr cyfrowy (6000 zliczeń)',
        desc: 'Impedancja wejściowa 10 MΩ, rezystancja przejścia sond, test diody w układzie i poza nim oraz zakres prądowy 10 A działający wyłącznie w szeregu.',
      },
      {
        title: 'Zasilacz laboratoryjny & OCP',
        desc: 'Monitoruj prąd rozruchu na kolejnych stanach S5–S0, ustawiaj próg ograniczenia prądowego (100 mA / 500 mA) i wstrzykuj 1 V / 3.3 V / 5 V na podejrzaną gałąź.',
      },
      {
        title: 'Oscyloskop cyfrowy (Roll / Auto)',
        desc: 'Obserwuj narastanie napięć przy starcie regulatorów, kluczowanie przetwornic buck TPS54302, tętnienia szyn zasilania i linie zegarowe.',
      },
      {
        title: 'Kamera termowizyjna 2D & IPA',
        desc: 'Obliczanie nagrzewania Joule’a (I²R) z emisyjnością IR (goła cyna odbija chłód otoczenia), parowanie alkoholu IPA, kalafonia i zamrażacz w sprayu.',
      },
      {
        title: 'Lutownica, Hot-Air i Podgrzewacz',
        desc: 'Profile 350 °C / 400 °C (z topnikiem lub na sucho), dolny podgrzewacz 120–150 °C, wymiana części z katalogu LCSC, cięcie ścieżek skalpelem i mostkowanie drucikiem.',
      },
      {
        title: 'Boardview 2D/3D, X-Ray & Mody',
        desc: 'Widok Top/Bottom/Both w WebGPU, podświetlanie całych sieci netlisty, warstwa X-Ray, paczki modów społecznościowych ZIP oraz generator własnych płytek PCB.',
      },
    ],
  },
  faults: {
    eyebrow: '> diagnostyka usterek z fizyką',
    title: 'Usterki, które zachowują się jak na prawdziwym laminacie.',
    lede: 'Każde uszkodzenie wpływa na rozpływ prądów, mapę cieplną i zachowanie pod naciskiem mechanicznym lub po zmianie temperatury.',
    tags: [
      'zwarty kondensator MLCC',
      'upływność kondensatora',
      'osad po zalaniu cieczą',
      'utleniona ścieżka miedzi',
      'przebity układ scalony',
      'uszkodzony stabilizator LDO',
      'rozjechana rezystancja',
      'oporowy zimny lut',
      'przerwa po nagrzaniu',
      'przewodzi tylko po dociśnięciu',
      'upływność termiczna',
      'zerwany pad lutowniczy',
      'pęknięcie od szoku termicznego',
      'odwrotna polaryzacja',
    ],
  },
  boards: {
    eyebrow: '> otwarty sprzęt & własne projekty',
    title: 'Pracuj na znanych płytkach lub wgraj swój KiCad.',
    lede1: 'Wbudowana biblioteka obejmuje układy ESP32 DevKit V1, Arduino Uno R3, Raspberry Pi Pico, Pi Zero 2 W, przetwornicę TPS54302, ECU 12V oraz realne otwarte konstrukcje: laptop MNT Reform 2 (529 elementów) i Antmicro Jetson Nano Baseboard (392 elementy).',
    lede2Prefix: 'Stwórz płytkę od zera w kreatorze z katalogiem LCSC/PCBWay, wyeksportuj pliki Gerber/BOM/CPL lub zapakuj własny przypadek serwisowy jako',
    honestEyebrow: '> rzetelna symulacja spice / mna',
    honestTitle: 'Jawne modele zamiast marketingowej magii.',
    honestDesc: 'Szybki solver MNA rozwiązuje duże płytki w czasie rzeczywistym, a tryb SPICE + PWR modeluje regulatory, diody i stany przejściowe z eksportem do ngspice (.cir). Elementy bez pełnego modelu są wyraźnie oznaczane jako hi-Z stub.',
  },
  audience: {
    eyebrow: '> dla kogo jest openbreadboard',
    title: 'Praktyczny warsztat dla nauki, serwisu i open hardware.',
    cards: [
      {
        tag: 'STUDENCI & HOBBYŚCI',
        title: 'Nauka diagnostyki bez palenia drogiego sprzętu',
        desc: 'Przećwicz obsługę multimetru w układzie, lokalizowanie zwarć na liniach 3.3 V i podstawy lutowania SMD przed pierwszym podejściem z fizyczną stacją hot-air.',
      },
      {
        tag: 'SERWISANCI & INŻYNIEROWIE',
        title: 'Podgląd .kicad_pcb / .brd i szybka analiza szyn',
        desc: 'Sprawdź połączenia sieciowe na obu stronach laminatu, prześledź sekwencję zasilania w SPICE i przygotuj czyste pliki produkcyjne Gerber RS-274X + BOM + CPL.',
      },
      {
        tag: 'WYKŁADOWCY & AUTORZY CTF',
        title: 'Wyzwania naprawcze chronione topologią SHA-256',
        desc: 'Wstrzyknij kontrolowane usterki w projekt i zablokuj flagę PCB{...} kryptograficznie na wzorcu sprawnej płytki — uczniowie rozwiązują zadania prosto w linku URL.',
      },
    ],
  },
  comparison: {
    eyebrow: '> uczciwe porównanie',
    title: 'Gdzie OpenBreadboard wygrywa, a gdzie sięgasz po KiCad.',
    lede: 'OpenBreadboard nie zastępuje pełnego schematu i wielowarstwowego routingu dużego CAD-a desktopowego — uzupełnia go jako interaktywne laboratorium pomiarowe i generator szybkich prototypów.',
    colFeature: 'Możliwość',
    colOb: 'OpenBreadboard',
    colDesktop: 'Klasyczny EDA (KiCad)',
    colPassive: 'Kursy wideo / artykuły',
    rows: [
      {
        criterion: 'Start w przeglądarce bez instalacji',
        openBreadboard: 'Tak (WebGPU + lokalny zapis)',
        desktopEdas: 'Wymaga instalacji desktopowej',
        videoCourses: 'Tak, ale wyłącznie bierny odbiór',
      },
      {
        criterion: 'Interaktywne zwarcia, zimne luty i termowizja IR',
        openBreadboard: 'Tak — z fizyką I²R, IPA i hot-air',
        desktopEdas: 'Brak symulacji usterek serwisowych',
        videoCourses: 'Brak możliwości pomiaru na własnej ręce',
      },
      {
        criterion: 'Import .kicad_pcb i eksport Gerber + BOM + CPL + .cir',
        openBreadboard: 'Tak (2-warstwowe płytki i CAM)',
        desktopEdas: 'Pełne wielowarstwowe EDA + DRC',
        videoCourses: 'Nie dotyczy',
      },
      {
        criterion: 'Kryptograficzna weryfikacja zadań naprawczych (CTF)',
        openBreadboard: 'Tak — deterministyczna flaga SHA-256',
        desktopEdas: 'Brak',
        videoCourses: 'Quizy tekstowe bez weryfikacji obwodu',
      },
    ],
  },
  challenges: {
    eyebrow: '> wyzwania inżynieryjne & ctf',
    title: 'Zaprojektuj zagadkę. Zablokuj flagę. Wyślij link.',
    lede: 'Każda zagadka weryfikuje realny stan obwodu i porównuje topologię z płytką wzorcową — pominięcie zwarcia lub zostawienie resztek topnika zostanie wykryte przez testy końcowe.',
  },
  faq: {
    eyebrow: '> najczęstsze pytania',
    title: 'FAQ — wymagania, prywatność i formaty plików.',
    items: [
      {
        q: 'Czy OpenBreadboard jest całkowicie darmowy i open-source?',
        a: 'Tak. OpenBreadboard jest oprogramowaniem open-source wydanym na licencji Apache-2.0. Wszystkie funkcje projektowania, symulacji MNA/SPICE, importu KiCad oraz eksportu Gerber RS-274X, BOM i CPL są darmowe i dostępne bez zakładania konta.',
      },
      {
        q: 'Jakiej przeglądarki potrzebuje warsztat 3D?',
        a: 'Interaktywny warsztat (/app.html) wykorzystuje WebGPU — działa natywnie w Google Chrome i Microsoft Edge od wersji 113+, Safari 26+ (macOS/iOS 26+) oraz Firefox 141+ (Windows) i 145+ (Mac Apple Silicon). Interaktywny podgląd 3D na stronie głównej działa w Canvas2D w każdej przeglądarce.',
      },
      {
        q: 'Jakie pliki można zaimportować i wyeksportować w OpenBreadboard?',
        a: 'Możesz importować projekty KiCad (.kicad_pcb), pliki boardview (.brd), własne scenariusze (.pcbfix.json) i paczki modów (.zip). Wyeksportujesz kompletną paczkę produkcyjną Gerber RS-274X + Excellon (.zip), zestawienie części BOM (.csv z numerami LCSC), współrzędne montażowe SMT CPL (.csv) oraz netlistę SPICE (.cir) zgodną z ngspice.',
      },
      {
        q: 'Czy moje projekty płytek są wysyłane na serwer?',
        a: 'Nie. Zarówno renderer WebGPU, solvery MNA i SPICE, jak i generator plików Gerber/BOM/CPL działają lokalnie w pamięci Twojej przeglądarki. Żadne pliki .kicad_pcb ani wyniki symulacji nie są przesyłane na zewnętrzne serwery.',
      },
      {
        q: 'Czy wygenerowana paczka Gerber nadaje się do zamówienia w JLCPCB lub PCBWay?',
        a: 'Tak. Eksport generuje warstwy miedzi Top/Bottom, soldermaskę, sitodruk, obrys płytki (Edge Cuts) i pliki wierceń Excellon zgodnie ze standardem RS-274X, wraz z dopasowanymi arkuszami BOM i CPL gotowymi do wgrania bezpośrednio w formularzach wyceny JLCPCB i PCBWay.',
      },
    ],
  },
  final: {
    title: 'Uruchom wirtualny stół pomiarowy i sprawdź pierwszą płytkę.',
    cta: 'Otwórz warsztat naprawczy',
    ctaGithub: 'Kod źródłowy na GitHub',
  },
  footer: {
    subtitle: 'OpenBreadboard · Open-Source Studio PCB & Symulator Napraw · Apache-2.0 ·',
    openBench: 'Warsztat 3D',
    boardCatalog: 'Katalog płytek',
    featuresLink: 'Funkcje',
    docsLink: 'Dokumentacja',
    faqLink: 'FAQ',
    makeMod: 'Modyfikacje',
    feedback: 'Zgłoś błąd',
  },
};

export const LANDING_EN: LandingTranslations = {
  skip: 'Skip to content',
  nav: {
    bench: 'Workbench',
    faults: 'Faults',
    boards: 'Boards',
    challenges: 'Challenges',
    docs: 'Docs',
    mods: 'Mods',
    github: 'GitHub',
    cta: 'Open Workbench',
  },
  hero: {
    eyebrow: '> open-source pcb studio & repair simulator in the browser',
    title: 'Design PCBs, Simulate SPICE & Debug Hardware Faults in 3D.',
    lede: 'Browser-based engineering lab with a non-linear SPICE/MNA circuit solver, IR thermal camera, multimeter, oscilloscope, KiCad (.kicad_pcb) import, and local Gerber RS-274X + BOM + CPL export.',
    ctaPrimary: 'Open Repair Workbench',
    ctaSecondary: 'Start Repair Challenge',
    ctaGithub: 'Star on GitHub',
    micro: 'Free & Open-Source (Apache-2.0) · Runs locally in your browser (WebGPU) · No sign-up required',
    req: 'Workbench requires WebGPU: Chrome or Edge 113+, Safari 26+, or Firefox 141+ (Windows) / 145+ (Apple Silicon). The 3D hero preview above runs on Canvas2D everywhere.',
    quickLabel: 'Quick start:',
    quickKicad: 'Import KiCad PCB',
    quickGerber: 'Export Gerber & BOM',
    quickCreate: 'Create Custom PCB',
    quickMod: 'Modding Guide',
    frameTitle: 'OpenBreadboard — 3D PCB Preview',
    btnOrbit: '⟳ 3D Orbit',
    btnTop: 'Top Side',
    btnBottom: 'Bottom Side',
    btnReset: 'Reset',
    btnOpen: '▶ Open Bench',
    hint: '🖱️ Drag to orbit in 3D · Scroll to zoom · Hover any component for LCSC info',
    figcaption: 'Interactive 3D view of bundled boards (ESP32, Pico, Arduino, MNT Reform 2, Jetson Nano) — inspect copper traces, pads and parts before opening the repair bench.',
  },
  bootlog: {
    note: 'Real power-up sequencing inside OpenBreadboard’s SPICE + PWR solver: watching standby-to-S0 current draw in real time.',
  },
  howItWorks: {
    eyebrow: '> from probing to fabrication',
    title: 'How the browser repair bench works.',
    steps: [
      {
        num: '01',
        title: 'Pick a board or import KiCad / .brd',
        desc: 'Load bundled boards (ESP32, Pico, Arduino, TPS54302 Buck, Automotive ECU), real MNT Reform 2 hardware (529 parts), or drop in your own .kicad_pcb or .brd layout.',
      },
      {
        num: '02',
        title: 'Probe, image thermals & rework in SPICE',
        desc: 'Hunt shorted MLCCs, leaky caps, cold joints, and board-flex micro-cracks using the 6000-count DMM, scope, OCP bench supply, IR thermal camera, IPA, freeze spray, and hot air.',
      },
      {
        num: '03',
        title: 'Verify fixes or export fabrication files',
        desc: 'Pass deterministic SHA-256 CTF verification on fixed hardware, or export Gerber RS-274X + Excellon (.zip), LCSC BOM (.csv), Pick & Place CPL (.csv), and ngspice netlists (.cir).',
      },
    ],
  },
  bench: {
    eyebrow: '> virtual diagnostic bench',
    title: 'Real lab instruments coupled to circuit physics.',
    lede: 'Every probe contact, current limit, thermal hotspot, and iron pass feeds directly into the active nodal & thermal simulation.',
    cards: [
      {
        title: 'Digital Multimeter (6000 counts)',
        desc: '10 MΩ input impedance, realistic probe contact resistance, in-circuit diode & capacitance readings, and series-only 10 A ammeter behavior.',
      },
      {
        title: 'Bench Power Supply & OCP',
        desc: 'Track boot current across power states, configure current limits (100 mA / 500 mA), and inject 1 V / 3.3 V / 5 V safely into suspect nets.',
      },
      {
        title: 'Digital Oscilloscope (Roll / Auto)',
        desc: 'Inspect rail rise ramps, buck converter switching waveforms on TPS54302 regulators, ripple voltage, and clock outputs.',
      },
      {
        title: '2D IR Thermal Camera & IPA',
        desc: 'Joule I²R heating with realistic copper/solder emissivity (bare tin reflects cool surroundings), evaporative IPA cooling, rosin, and freeze spray.',
      },
      {
        title: 'Soldering Iron, Hot Air & Preheater',
        desc: 'Choose 350 °C / 400 °C iron tips with flux or dry, bottom preheat (120–150 °C), swap LCSC catalog components, cut traces, and solder jumper wires.',
      },
      {
        title: '2D/3D Boardview, X-Ray & Mods',
        desc: 'Flip seamlessly between Top, Bottom, and side-by-side Both views in WebGPU, highlight nets across layers, inspect X-ray, and load community ZIP mods.',
      },
    ],
  },
  faults: {
    eyebrow: '> physical fault engine',
    title: 'Faults with heat, resistance, and mechanical state.',
    lede: 'Components fail the way real PCBs fail on a repair desk — reacting to probe voltage, iron heat, IPA cooling, and hairline flex on the laminate.',
    tags: [
      'shorted MLCC capacitor',
      'capacitor leakage',
      'liquid-damage residue',
      'corroded copper trace',
      'internal IC short',
      'failed LDO regulator',
      'drifted resistor value',
      'resistive cold joint',
      'thermal open when hot',
      'conducts under board flex',
      'thermal leakage runaway',
      'ripped solder pad',
      'thermal-shock fracture',
      'reversed polarity part',
    ],
  },
  boards: {
    eyebrow: '> open hardware & custom layouts',
    title: 'Debug iconic open hardware or bring your own KiCad.',
    lede1: 'Includes guided tutorials, ESP32 DevKit V1, Arduino Uno R3, Raspberry Pi Pico, Pi Zero 2 W, TPS54302 Buck Converter, Automotive ECU, plus real multi-hundred-part designs: MNT Reform 2 Motherboard (529 parts) and Antmicro Jetson Nano Baseboard (392 parts).',
    lede2Prefix: 'Design boards from scratch using LCSC/PCBWay footprints, export manufacturing ZIPs, or package your own fault scenario as a',
    honestEyebrow: '> transparent spice & mna engine',
    honestTitle: 'Real engineering math, honest boundaries.',
    honestDesc: 'Fast piecewise-linear MNA runs huge boards smoothly, while SPICE + PWR handles non-linear regulators, transient ripple, and ngspice (.cir) export. Unmodeled complex ICs are flagged honestly as hi-Z stubs.',
  },
  audience: {
    eyebrow: '> built for learners, technicians & teachers',
    title: 'Hands-on PCB troubleshooting without risking hardware.',
    cards: [
      {
        tag: 'STUDENTS & MAKERS',
        title: 'Learn board-level repair before touching hot air',
        desc: 'Master diode-mode probing, short injection, and schematic/netlist correlation safely before working on real laptops or microcontrollers.',
      },
      {
        tag: 'ENGINEERS & REPAIR LABS',
        title: 'Inspect .kicad_pcb / .brd & validate CAM outputs',
        desc: 'Navigate top/bottom nets in 3D, check SPICE power trees, and generate Gerber RS-274X, LCSC BOM, and SMT Centroid CPL files directly in the browser.',
      },
      {
        tag: 'EDUCATORS & CTF AUTHORS',
        title: 'Embed Shareable Hardware Repair Challenges',
        desc: 'Plant controlled faults, lock a cryptographic SHA-256 PCB{...} flag onto the reference topology, and share a single URL challenge with students.',
      },
    ],
  },
  comparison: {
    eyebrow: '> honest positioning',
    title: 'Where OpenBreadboard fits alongside KiCad.',
    lede: 'OpenBreadboard does not replace full desktop multi-layer schematic capture and high-speed routing in KiCad — it fills the gap for browser-based fault diagnostics, hands-on repair training, and quick 2-layer CAM prototyping.',
    colFeature: 'Capability',
    colOb: 'OpenBreadboard',
    colDesktop: 'Desktop EDA (KiCad)',
    colPassive: 'Videos / Written Guides',
    rows: [
      {
        criterion: 'Instant launch in browser (no install)',
        openBreadboard: 'Yes (WebGPU + local client execution)',
        desktopEdas: 'Requires desktop installation',
        videoCourses: 'Yes, but passive viewing only',
      },
      {
        criterion: 'Interactive shorts, cold joints & IR thermals',
        openBreadboard: 'Yes — I²R heating, IPA & rework',
        desktopEdas: 'No fault-injection repair lab',
        videoCourses: 'Cannot probe or measure custom nets',
      },
      {
        criterion: 'KiCad import + Gerber/BOM/CPL/.cir export',
        openBreadboard: 'Yes (2-layer boards & CAM pack)',
        desktopEdas: 'Full multi-layer EDA & DRC suite',
        videoCourses: 'Not applicable',
      },
      {
        criterion: 'Cryptographic repair challenge verification',
        openBreadboard: 'Yes — deterministic SHA-256 flags',
        desktopEdas: 'No',
        videoCourses: 'Text quizzes without circuit checks',
      },
    ],
  },
  challenges: {
    eyebrow: '> engineering puzzles & hardware ctf',
    title: 'Plant a fault. Lock a flag. Share the URL.',
    lede: 'Every challenge checks both target node physics and full repaired board topology — leaving a jumper missing or flux residue uncleaned shows up cleanly in verification.',
  },
  faq: {
    eyebrow: '> frequently asked questions',
    title: 'FAQ — requirements, privacy & supported formats.',
    items: [
      {
        q: 'Is OpenBreadboard completely free and open-source?',
        a: 'Yes. OpenBreadboard is released under the Apache-2.0 open-source license. PCB design, MNA/SPICE simulation, KiCad import, repair training challenges, and Gerber RS-274X/BOM/CPL export are free with no account required.',
      },
      {
        q: 'Which browsers support the WebGPU 3D workbench?',
        a: 'The interactive workbench (/app.html) uses WebGPU: Chrome or Edge 113+, Safari 26+ (macOS/iOS 26+), and Firefox 141+ (Windows) or 145+ (macOS Apple Silicon). The landing page 3D board preview uses Canvas2D and works in all modern browsers.',
      },
      {
        q: 'Which CAD formats can I import and export?',
        a: 'You can import KiCad boards (.kicad_pcb), OpenBoardView files (.brd), scenario files (.pcbfix.json), and mod archives (.zip). You can export Gerber RS-274X + Excellon drill ZIPs, LCSC/PCBWay BOM CSVs, SMT Centroid CPL CSVs, and ngspice-compatible .cir netlists.',
      },
      {
        q: 'Are my imported PCBs uploaded to a remote server?',
        a: 'No. WebGPU rendering, MNA/SPICE simulation, and Gerber/BOM/CPL archive generation run strictly locally inside your browser.',
      },
      {
        q: 'Can I upload exported Gerbers directly to JLCPCB or PCBWay?',
        a: 'Yes. The Fabrication Export modal packages RS-274X copper, soldermask, silkscreen, board outline, Excellon drill files, BOM CSV, and CPL CSV ready to upload to JLCPCB or PCBWay quote portals.',
      },
    ],
  },
  final: {
    title: 'Open the virtual bench and inspect your first board.',
    cta: 'Open Repair Workbench',
    ctaGithub: 'Browse Source on GitHub',
  },
  footer: {
    subtitle: 'OpenBreadboard · Open-Source PCB Studio & Repair Simulator · Apache-2.0 ·',
    openBench: '3D Workbench',
    boardCatalog: 'Board Catalog',
    featuresLink: 'Features',
    docsLink: 'Docs',
    faqLink: 'FAQ',
    makeMod: 'Modding',
    feedback: 'Report Issue',
  },
};
