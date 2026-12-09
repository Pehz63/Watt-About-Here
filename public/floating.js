// Page shortcuts: the section list, the jump to the data center list, and the jump back to the top.
(() => {
  const down = document.getElementById('jump_dc');
  const up = document.getElementById('jump_top');
  const list = document.getElementById('dc_list');
  const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

  const links = [...document.querySelectorAll('#sections a')];

  // Marks the last section that has reached the upper part of the screen.
  function markCurrent() {
    const shown = links.filter((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      link.hidden = !target || (link.getAttribute('href') === '#dc' && list.hidden);
      return !link.hidden;
    });
    const reached = shown.filter((link) =>
      document.querySelector(link.getAttribute('href')).getBoundingClientRect().top < window.innerHeight * 0.4);
    const current = window.scrollY > 0 && atBottom() ? shown.at(-1) : reached.at(-1) ?? shown[0];
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function update() {
    markCurrent();
    // Each shortcut hides only at its own end of the page.
    down.hidden = list.hidden || atBottom();
    up.hidden = window.scrollY < 1;
  }

  // Goes to the data center list, or on to the end of the page if the list is already reached.
  down.addEventListener('click', () => {
    const section = document.getElementById('dc');
    if (section.getBoundingClientRect().top > 100) section.scrollIntoView({ behavior: smooth() });
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: smooth() });
  });
  up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: smooth() }));
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  // Catches new results and sections opening or closing.
  new ResizeObserver(update).observe(document.body);
  update();
})();
