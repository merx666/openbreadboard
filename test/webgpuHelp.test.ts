// WebGPU help text: picks the advice that fits the visitor's browser, in Polish or English.
import { webGpuHelp } from '../src/ui/webgpuHelp';

function assert(c: unknown, m: string): asserts c {
  if (!c) throw new Error(m);
}

const env = (userAgent: string, hasGpuApi = false, maxTouchPoints = 0) => ({ userAgent, hasGpuApi, maxTouchPoints });
const FF_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0';
const FF_LINUX = 'Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0';
const CHROME_LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const ANDROID_FF = 'Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0';
const ELECTRON_LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/138.0 Electron/37.0 Safari/537.36';

assert(webGpuHelp(env(FF_WIN), 'en').includes('Firefox 128 has no WebGPU yet'), 'old Firefox on Windows: update advice');
assert(webGpuHelp(env(FF_WIN), 'pl').includes('Firefox 128 nie ma jeszcze WebGPU'), 'old Firefox on Windows: Polish');
assert(webGpuHelp(env(FF_LINUX), 'en').includes('dom.webgpu.enabled'), 'Firefox on Linux: about:config advice');
assert(webGpuHelp(env(FF_LINUX, true), 'en').includes('about:support'), 'Firefox with the API but no adapter: driver advice');
assert(webGpuHelp(env(CHROME_LINUX), 'pl').includes('chrome://flags'), 'Chrome on Linux: flags advice');
assert(webGpuHelp(env(IPAD, false, 5), 'en').includes('iPadOS 26'), 'iPad reporting as Mac: iOS advice');
assert(webGpuHelp(env(IPAD, false, 0), 'en').includes('Safari 26+'), 'desktop Safari: general advice');
assert(webGpuHelp(env(ANDROID_FF), 'pl').includes('Firefox na Androida nie obsługuje'), 'Firefox for Android: use Chrome');
assert(webGpuHelp(env(ELECTRON_LINUX), 'en').includes('Vulkan driver'), 'desktop app on Linux: Vulkan driver advice');

console.log('webgpuHelp: browser-specific WebGPU advice in PL and EN — ok');
