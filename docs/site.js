'use strict';

function selectPanel(buttons, panelClass, attribute, selected) {
  for (const button of buttons) {
    const active = button === selected;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    const panel = document.getElementById(button.getAttribute(attribute));
    if (panel && panel.classList.contains(panelClass)) panel.hidden = !active;
  }
}

for (const [attribute, panelClass] of [['data-demo', 'demo-panel'], ['data-install', 'install-panel']]) {
  const buttons = [...document.querySelectorAll(`button[${attribute}]`)];
  if (buttons.length) {
    selectPanel(buttons, panelClass, attribute, buttons[0]);
    for (const button of buttons) {
      button.addEventListener('click', () => selectPanel(buttons, panelClass, attribute, button));
    }
  }
}

if (navigator.clipboard && window.isSecureContext) {
  for (const button of document.querySelectorAll('[data-copy]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const command = document.getElementById(button.getAttribute('data-copy'));
      const status = document.getElementById('copy-status');
      if (!command || !status) return;
      try {
        await navigator.clipboard.writeText(command.textContent.trim());
        status.textContent = 'Command copied. Review it before running it in your terminal.';
        document.dispatchEvent(new CustomEvent('uqa-command-copied', { detail: button.getAttribute('data-copy') }));
      } catch {
        status.textContent = 'Clipboard access is unavailable. Select and copy the command above.';
      }
    });
  }
}
