// Style (editorial, survey, control room or basic) and mode (light or dark). Loaded in the page head so the page never flashes the wrong theme.
(() => {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const read = (key) => {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); } catch (e) { /* the choice only lasts for this visit */ }
  };

  const STYLES = ['control', 'editorial', 'survey', 'basic'];
  let style = STYLES.includes(read('wah_style')) ? read('wah_style') : 'control';
  // With no saved choice, the mode follows the device setting.
  let mode = ['light', 'dark'].includes(read('wah_mode')) ? read('wah_mode') : null;

  const switches = (name) => document.querySelectorAll(`[data-switch="${name}"]`);
  const pickers = () => document.querySelectorAll('[data-style-select]');

  function apply() {
    root.dataset.style = style;
    root.dataset.mode = mode ?? (dark.matches ? 'dark' : 'light');
    // The visible label names the current state, to match the symbol on the knob.
    const label = (b, on, off, isOn) => {
      b.setAttribute('aria-checked', String(isOn));
      b.querySelector('.text').textContent = isOn ? on : off;
    };
    pickers().forEach((select) => { select.value = style; });
    switches('mode').forEach((b) => label(b, 'Dark', 'Light', root.dataset.mode === 'dark'));
  }

  apply();
  dark.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    // A second copy of the switches sits in the left margin on wide screens, where the header is crowded.
    const bar = document.querySelector('.theme.in-bar');
    const rail = bar.cloneNode(true);
    rail.classList.replace('in-bar', 'in-rail');
    document.body.appendChild(rail);

    pickers().forEach((select) => select.addEventListener('change', () => {
      style = select.value;
      write('wah_style', style);
      apply();
    }));
    switches('mode').forEach((b) => b.addEventListener('click', () => {
      mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
      write('wah_mode', mode);
      apply();
    }));
    apply();
  });
})();
