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

    const previews = document.querySelectorAll('.post-preview');
    for (const preview of previews) {
      const summary = preview.querySelector('summary');
      const card = preview.querySelector('.preview-card');
      let hovering = false;
      function position() {
        delete preview.dataset.side;
        if (!preview.open) return;
        const { top, bottom } = summary.getBoundingClientRect();
        const above = top - (mobile.matches ? 64 : 0);
        const below = window.innerHeight - bottom;
        const height = card.offsetHeight + 8;
        if (above >= height) preview.dataset.side = 'above';
        else if (below >= height) preview.dataset.side = 'below';
      }
      preview.addEventListener('toggle', () => {
        if (!preview.open) hovering = false;
        position();
      });
      window.addEventListener('resize', position);
      summary.querySelector('.preview-title').addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || preview.open) return;
        hovering = true;
        preview.open = true;
        position();
      });
      preview.addEventListener('pointerleave', () => {
        if (hovering && !preview.contains(document.activeElement)) preview.open = false;
      });
      summary.addEventListener('focus', () => {
        if (summary.matches(':focus-visible')) preview.open = true;
      });
      summary.addEventListener('click', event => {
        // The first click keeps a hover preview open instead of collapsing it.
        if (hovering && preview.open && event.detail > 0) event.preventDefault();
        hovering = false;
      });
      preview.addEventListener('focusout', event => {
        if (!preview.contains(event.relatedTarget)) preview.open = false;
      });
    }
    document.addEventListener('pointerdown', event => {
      for (const preview of previews) {
        if (preview.open && !preview.contains(event.target)) preview.open = false;
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      for (const preview of previews) {
        if (!preview.open) continue;
        if (preview.contains(document.activeElement)) preview.querySelector('summary').focus();
        preview.open = false;
      }
    });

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
