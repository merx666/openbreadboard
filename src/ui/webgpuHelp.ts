// What a visitor without WebGPU can do about it, tuned to their browser (most reports come from Firefox).
// Pure function of the environment so it can be tested and reused by any UI.
import type { Lang } from '../i18n';

export interface WebGpuEnv {
  userAgent: string;
  /** `'gpu' in navigator` */
  hasGpuApi: boolean;
  maxTouchPoints: number;
}

type Msg = { pl: string; en: string };

export function webGpuHelp(env: WebGpuEnv, lang: Lang): string {
  const pick = (m: Msg) => m[lang];
  const ua = env.userAgent;
  const ff = /Firefox\/(\d+)/.exec(ua);
  const general: Msg = {
    pl: 'OpenBreadboard renderuje stół warsztatowy przez WebGPU: użyj Chrome lub Edge 113+, Safari 26+ albo Firefoksa 141+ (Windows) / 145+ (Mac z Apple silicon).',
    en: 'OpenBreadboard renders the bench with WebGPU: use Chrome or Edge 113+, Safari 26+, or Firefox 141+ (Windows) / 145+ (Mac with Apple silicon).',
  };
  // desktop build: the browser is built in, so only the GPU driver can be the problem
  if (/Electron\//.test(ua)) {
    if (/Linux/.test(ua)) return pick({
      pl: 'Aplikacja desktopowa renderuje przez WebGPU na Vulkanie. Zainstaluj lub zaktualizuj sterownik Vulkan dla swojej karty graficznej (vulkaninfo powinno ją wyświetlić), a potem uruchom OpenBreadboard ponownie.',
      en: 'The desktop app renders with WebGPU on Vulkan. Install or update the Vulkan driver for your graphics card (vulkaninfo should list it), then restart OpenBreadboard.',
    });
    return pick({
      pl: 'Aplikacja desktopowa renderuje przez WebGPU, które wymaga karty graficznej i sterownika z obsługą DirectX 12 (Windows) lub Metal (macOS). Zaktualizuj sterownik karty graficznej i uruchom OpenBreadboard ponownie.',
      en: 'The desktop app renders with WebGPU, which needs a graphics card and driver that support DirectX 12 (Windows) or Metal (macOS). Update the graphics driver and restart OpenBreadboard.',
    });
  }
  // phones and tablets
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.maxTouchPoints > 1)) {
    return pick({
      pl: 'Na iPhonie i iPadzie WebGPU wymaga iOS / iPadOS 26 lub nowszego (w Safari i w każdej innej przeglądarce). Zaktualizuj system w Ustawienia → Ogólne → Uaktualnienia. Na iOS 18 można je włączyć w Ustawienia → Aplikacje → Safari → Zaawansowane → Flagi funkcji → WebGPU.',
      en: 'On iPhone and iPad, WebGPU needs iOS / iPadOS 26 or later (Safari, and every other browser there). Update in Settings → General → Software Update. On iOS 18 it can be switched on in Settings → Apps → Safari → Advanced → Feature Flags → WebGPU.',
    });
  }
  if (/Android/.test(ua)) {
    return pick(ff
      ? { pl: 'Firefox na Androida nie obsługuje jeszcze WebGPU: otwórz OpenBreadboard w Chrome.', en: 'Firefox for Android has no WebGPU yet: open OpenBreadboard in Chrome instead.' }
      : {
        pl: 'Na Androidzie WebGPU wymaga Chrome 121 lub nowszego na Androidzie 12+ z obsługiwanym GPU (większość telefonów z Qualcomm Adreno i ARM Mali). Zaktualizuj Chrome w Sklepie Play i spróbuj ponownie.',
        en: 'On Android, WebGPU needs Chrome 121 or later on Android 12+ with a supported GPU (most Qualcomm Adreno and ARM Mali phones). Update Chrome from the Play Store and try again.',
      });
  }
  // Chromium on Linux still enables WebGPU only for some GPU / driver combinations
  if (!ff && /Linux/.test(ua) && !/Android|CrOS/.test(ua)) {
    return pick({
      pl: 'Na Linuksie Chrome i Edge włączają WebGPU tylko dla niektórych sterowników graficznych. Otwórz chrome://flags, włącz „Unsafe WebGPU Support” i „Vulkan”, a następnie uruchom przeglądarkę ponownie; albo użyj Firefoksa z dom.webgpu.enabled ustawionym na true w about:config. Upewnij się, że masz zainstalowany sterownik Vulkan (vulkaninfo powinno wyświetlić Twoje GPU).',
      en: 'On Linux, Chrome and Edge turn WebGPU on only for some graphics drivers. Open chrome://flags, enable "Unsafe WebGPU Support" and "Vulkan", and restart the browser; or use Firefox with dom.webgpu.enabled set to true in about:config. Make sure your Vulkan driver is installed (vulkaninfo should list your GPU).',
    });
  }
  if (!ff) return pick(general);
  const ver = Number(ff[1]);
  if (!env.hasGpuApi) {
    if (/Windows/.test(ua) && ver < 141) return pick({
      pl: `Firefox ${ver} nie ma jeszcze WebGPU: zaktualizuj Firefoksa (od wersji 141 jest włączone na Windows) albo użyj Chrome / Edge.`,
      en: `Firefox ${ver} has no WebGPU yet: update Firefox (141+ enables it on Windows), or use Chrome / Edge.`,
    });
    if (/Mac OS X/.test(ua) && ver < 145) return pick({
      pl: `Firefox ${ver} nie ma jeszcze WebGPU na macOS: zaktualizuj Firefoksa (od wersji 145 jest włączone na Macach z Apple silicon) albo użyj Chrome / Safari.`,
      en: `Firefox ${ver} has no WebGPU yet on macOS: update Firefox (145+ enables it on Apple-silicon Macs), or use Chrome / Safari.`,
    });
    return pick({
      pl: `Firefox ${ver} ma WebGPU wyłączone na tym systemie (na razie Linux i Maki z procesorem Intel). Użyj Chrome albo włącz je: otwórz about:config, ustaw dom.webgpu.enabled na true i przeładuj stronę.`,
      en: `Firefox ${ver} ships WebGPU switched off on this system (Linux and Intel Macs, for now). Use Chrome, or turn it on: open about:config, set dom.webgpu.enabled to true, and reload.`,
    });
  }
  return pick({
    pl: 'Firefox ma WebGPU, ale nie udostępnił go dla tej karty graficznej lub sterownika. Zaktualizuj sterownik i upewnij się, że akceleracja sprzętowa jest włączona (Ustawienia → Wydajność), albo użyj Chrome. Przyczynę pokazuje about:support → WebGPU.',
    en: 'Firefox has WebGPU, but did not offer it for this graphics card or driver. Update the graphics driver and make sure hardware acceleration is on (Settings → Performance), or use Chrome. about:support → WebGPU shows the reason.',
  });
}
