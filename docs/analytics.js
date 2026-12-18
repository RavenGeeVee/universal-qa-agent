'use strict';

function initializeAnalytics(win) {
  const key = 'uqa-website-analytics-v1';
  const endpoint = 'https://us.i.posthog.com/i/v0/e/';
  const token = 'phc_zVZBiyzErKGh5GWJuEgXYjxPXzFaRMQAoBbFUr4QjeGC';
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const panel = win.document.getElementById('analytics');
  if (!panel) return;
  const status = win.document.getElementById('analytics-status');
  const enable = win.document.getElementById('analytics-enable');
  const disable = win.document.getElementById('analytics-disable');
  const pending = new Set();
  let storageFailed = false;

  function restricted() {
    return win.navigator.doNotTrack === '1' || win.doNotTrack === '1'
      || win.navigator.msDoNotTrack === '1' || win.navigator.globalPrivacyControl === true;
  }

  function consent() {
    if (storageFailed || restricted()) return null;
    try {
      const saved = JSON.parse(win.localStorage.getItem(key));
      return saved?.enabled === true && saved.version === 1 && uuid.test(saved.id) ? saved : null;
    } catch {
      return null;
    }
  }

  function render(message) {
    const active = consent();
    enable.disabled = restricted();
    enable.setAttribute('aria-pressed', String(Boolean(active)));
    disable.setAttribute('aria-pressed', String(!active));
    disable.textContent = active ? 'Disable analytics' : 'Keep analytics off';
    status.textContent = message || (restricted()
      ? 'Analytics is off: your browser privacy preference is respected.'
      : active ? `Analytics is on. Your browser analytics ID: ${active.id}` : 'Analytics is off.');
  }

  function stop() {
    for (const controller of pending) controller.abort();
    pending.clear();
  }

  function capture(event, properties = {}) {
    const saved = consent();
    if (!saved || typeof win.fetch !== 'function' || !win.AbortController) return;
    const controller = new win.AbortController();
    const timeout = win.setTimeout(() => controller.abort(), 1000);
    pending.add(controller);
    try {
      Promise.resolve(win.fetch(endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
        headers: { 'Content-Type': 'application/json' }, signal: controller.signal, keepalive: true,
        body: JSON.stringify({ api_key: token, event, distinct_id: `web-${saved.id}`, properties: {
          surface: 'website', ...properties, $geoip_disable: true, $ip: null, $process_person_profile: false,
        } }),
      })).catch(() => {}).finally(() => {
        win.clearTimeout(timeout);
        pending.delete(controller);
      });
    } catch {
      win.clearTimeout(timeout);
      pending.delete(controller);
    }
  }

  function save(enabled) {
    stop();
    try {
      const saved = enabled ? { version: 1, enabled: true, id: win.crypto.randomUUID() }
        : { version: 1, enabled: false };
      win.localStorage.setItem(key, JSON.stringify(saved));
      storageFailed = false;
      render();
      if (enabled) capture('uqa_website_page_view');
    } catch {
      storageFailed = true;
      render('Analytics is off for this page. Preferences could not be saved; clear this site’s storage to remove any earlier consent.');
    }
  }

  enable.addEventListener('click', () => { if (!restricted() && !consent()) save(true); });
  disable.addEventListener('click', () => save(false));
  win.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { stop(); render(); }
  });

  const commands = {
    'command-codex': ['codex', 'install'], 'command-claude': ['claude', 'install'],
    'command-copilot': ['copilot', 'install'], 'command-npm': ['npm', 'install'],
    'upgrade-codex': ['codex', 'upgrade'], 'upgrade-claude': ['claude', 'upgrade'],
    'upgrade-copilot': ['copilot', 'upgrade'], 'upgrade-npm': ['npm', 'upgrade'],
    'upgrade-source': ['source', 'upgrade'],
  };
  win.document.addEventListener('uqa-command-copied', event => {
    if (!Object.hasOwn(commands, event.detail)) return;
    const [method, action] = commands[event.detail];
    capture('uqa_website_install_copied', { method, action });
  });
  const destinations = new Map([
    ['https://github.com/RavenGeeVee/universal-qa-agent/discussions/1', 'welcome'],
    ['https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/local-development.md', 'setup'],
    ['https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/local-development.md#npm-personal-skills', 'setup'],
  ]);
  win.document.addEventListener('click', event => {
    const destination = destinations.get(event.target.closest?.('a[href]')?.href);
    if (destination) capture(destination === 'welcome' ? 'uqa_website_community_clicked'
      : 'uqa_website_setup_guide_clicked');
  });
  panel.hidden = false;
  render();
  capture('uqa_website_page_view');
}

if (typeof module !== 'undefined') module.exports = { initializeAnalytics };
if (typeof window !== 'undefined') initializeAnalytics(window);
