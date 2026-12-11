// What a visitor without WebGPU can do about it, tuned to their browser (most reports come from Firefox).
// Pure function of the environment so it can be tested and reused by any UI; the messages live in src/i18n.
import { DICT_EN, DICT_PL, type Lang } from '../i18n';

export interface WebGpuEnv {
  userAgent: string;
  /** `'gpu' in navigator` */
  hasGpuApi: boolean;
  maxTouchPoints: number;
}

export function webGpuHelp(env: WebGpuEnv, lang: Lang): string {
  const m = (lang === 'pl' ? DICT_PL : DICT_EN).webgpu;
  const ua = env.userAgent;
  const ff = /Firefox\/(\d+)/.exec(ua);
  // desktop build: the browser is built in, so only the GPU driver can be the problem
  if (/Electron\//.test(ua)) return /Linux/.test(ua) ? m.electronLinux : m.electron;
  // phones and tablets
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.maxTouchPoints > 1)) return m.ios;
  if (/Android/.test(ua)) return ff ? m.androidFirefox : m.android;
  // Chromium on Linux still enables WebGPU only for some GPU / driver combinations
  if (!ff && /Linux/.test(ua) && !/Android|CrOS/.test(ua)) return m.linuxChromium;
  if (!ff) return m.general;
  const ver = Number(ff[1]);
  if (!env.hasGpuApi) {
    if (/Windows/.test(ua) && ver < 141) return m.firefoxWindowsOld(ver);
    if (/Mac OS X/.test(ua) && ver < 145) return m.firefoxMacOld(ver);
    return m.firefoxDisabled(ver);
  }
  return m.firefoxBlocked;
}
