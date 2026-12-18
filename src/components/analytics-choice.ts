const ID = 'G-HXM22WWPKP';
const KEY = 'erliaosunrise-analytics-v1';
const DISABLE = 'ga-disable-G-HXM22WWPKP';
const root = document.querySelector<HTMLElement>('[data-analytics-controls]');
const status = root?.querySelector<HTMLElement>('[data-analytics-status]');
const prompt = root?.querySelector<HTMLElement>('[data-analytics-prompt]');
type Choice = 'allow' | 'deny' | null;
type GAWindow = Window & {dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [DISABLE]?: boolean };
const ga = window as GAWindow;
let volatile: Choice = null;
let loader: HTMLScriptElement | undefined;

function read(): Choice {
  if (volatile) return volatile;
  try {
    const v = localStorage.getItem(KEY);
    return v === 'allow' || v === 'deny' ? v : null;
  } catch { return null; }
}
function clearCookies() {
  for (const name of ['_ga', '_ga_'+ID.slice(2)]) {
    const s = name+'=; Max-Age=0; Path=/; SameSite=Lax';
    document.cookie = s;
    for (const host of [location.hostname, 'erliaosunrise.com']) document.cookie = s+'; Domain='+host;
  }
}
function refresh() {
  const choice = read();
  if (!root) return;
  if (prompt) prompt.hidden = choice !== null;
  if (status) status.textContent = choice === 'allow' ? root.dataset.on! : root.dataset.off!;
  root.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(button => {
    button.disabled = choice !== null && button.dataset.choice === choice;
    if (button.dataset.choice === 'deny') button.textContent = (choice === 'allow' ? root.dataset.withdraw : root.dataset.deny)!;
  });
  if (choice !== 'allow') {
    ga[DISABLE] = true;
    if (loader) { loader.remove(); location.reload(); }
    return;
  }
  if (loader) return;
  ga[DISABLE] = false;
  ga.dataLayer ??= [];
  ga.gtag = function () { ga.dataLayer?.push(arguments); };
  ga.gtag('js', new Date());
  ga.gtag('config', ID, {page_location: location.origin + location.pathname, allow_google_signals: false, allow_ad_personalization_signals: false});
  loader = document.createElement('script');
  loader.async = true;
  loader.referrerPolicy = 'no-referrer';
  loader.src = 'https://www.googletagmanager.com/gtag/js?id='+ID;
  document.head.append(loader);
}
root?.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b => b.addEventListener('click', () => {
  volatile = b.dataset.choice === 'allow' ? 'allow' : 'deny';
  if (volatile === 'deny') { ga[DISABLE] = true; clearCookies(); }
  try { localStorage.setItem(KEY,volatile); } catch { /* Fail closed after navigation. */ }
  refresh();
}));
addEventListener('storage', e => {
  if (e.key !== KEY && e.key !== null) return;
  volatile = null;
  if (read() !== 'allow') { ga[DISABLE] = true; clearCookies(); }
  refresh();
});
refresh();

export {};
