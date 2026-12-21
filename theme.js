(() => {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const mobile = window.matchMedia('(max-width: 1023px)');
  let preference;
  try { preference = localStorage.getItem('ed-theme'); } catch {}
  function paint() {
    root.dataset.theme = preference || (dark.matches ? 'dark' : 'light');
  }
  paint();
  dark.addEventListener('change', paint);
  document.addEventListener('DOMContentLoaded', () => {
    const languageLinks = document.querySelectorAll('.languages a');
    function syncSection() {
      for (const link of languageLinks) link.hash = location.hash;
    }
    syncSection();
    window.addEventListener('hashchange', syncSection);

    for (const button of document.querySelectorAll('.theme')) {
      button.addEventListener('click', () => {
        preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
        paint();
        try { localStorage.setItem('ed-theme', preference); } catch {}
      });
    }

    const menu = document.querySelector('#menu');
    const rail = document.querySelector('#rail');
    const shade = document.querySelector('.shade');
    const sections = [...document.querySelectorAll('main > section')];
    const links = document.querySelectorAll('nav [data-section]');
    function drawer(open) {
      document.body.classList.toggle('open', open);
      shade.hidden = !open;
      document.querySelector('.column').inert = open;
      document.querySelector('.mobile').inert = open;
      menu.setAttribute('aria-expanded', String(open));
      if (open) rail.querySelector('nav a').focus();
      else if (mobile.matches) menu.focus({preventScroll:true});
    }
    menu.addEventListener('click', () => drawer(true));
    shade.addEventListener('click', () => drawer(false));
    rail.addEventListener('click', e => {
      if (mobile.matches && e.target.closest('a')) drawer(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !shade.hidden) drawer(false);
    });
    mobile.addEventListener('change', () => drawer(false));

    if (!sections.length) return;
    function highlight() {
      const bottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2;
      const target = sections.find(s => '#' + s.id === location.hash && s.getBoundingClientRect().top >= 0);
      const active = root.scrollHeight <= window.innerHeight ? target || sections[0]
        : bottom ? target || sections.at(-1)
        : sections.filter(s => s.getBoundingClientRect().top <= 115).at(-1) || sections[0];
      for (const link of links) {
        if (link.dataset.section === active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    highlight();
    window.addEventListener('hashchange', highlight);
    window.addEventListener('scroll', highlight, {passive:true});
    window.addEventListener('resize', highlight);
  });
})();
