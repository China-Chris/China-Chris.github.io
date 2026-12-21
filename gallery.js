(() => {
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const viewers = new Map();
  for (const dialog of document.querySelectorAll('.art-viewer')) {
    const hash = '#art-' + dialog.dataset.key;
    viewers.set(hash, dialog);
    const cover = dialog.closest('.artwork').querySelector('.art-cover');
    const close = dialog.querySelector('.art-close');
    const save = dialog.querySelector('.art-save');
    const share = dialog.querySelector('.art-share');
    const status = dialog.querySelector('[role="status"]');
    const copyField = dialog.querySelector('input');
    const key = 'morty:favorite:' + dialog.dataset.key;
    let timer;
    function notify(message) {
      clearTimeout(timer);
      status.textContent = message;
      timer = setTimeout(() => { status.textContent = ''; }, 2500);
    }
    function setSaved(value) {
      save.setAttribute('aria-pressed', String(value));
      cover.classList.toggle('is-saved', value);
    }
    try { setSaved(localStorage.getItem(key) === '1'); } catch {}
    save.addEventListener('click', () => {
      const next = save.getAttribute('aria-pressed') !== 'true';
      try {
        if (next) localStorage.setItem(key, '1');
        else localStorage.removeItem(key);
        setSaved(next);
        if (next) notify(save.title);
      } catch { notify(status.dataset.error); }
    });
    share.addEventListener('click', async () => {
      const url = new URL(location.href);
      url.search = '';
      url.hash = hash;
      try {
        await navigator.clipboard.writeText(url.href);
        notify(status.dataset.copied);
      } catch {
        copyField.value = url.href;
        copyField.hidden = false;
        copyField.focus();
        copyField.select();
        notify(copyField.getAttribute('aria-label'));
      }
    });
    cover.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      location.hash = hash;
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (location.hash === hash) {
        history.replaceState(null, '', location.pathname + location.search);
        window.dispatchEvent(new Event('hashchange'));
      }
      copyField.hidden = true;
      status.textContent = '';
    });
  }
  function showSelected() {
    const selected = viewers.get(location.hash);
    const current = document.querySelector('.art-viewer[open]');
    if (current && current !== selected) current.close();
    if (selected && !selected.open) {
      selected.showModal();
      selected.scrollTop = 0;
      selected.querySelector('.art-scroll').scrollTop = 0;
    }
  }
  window.addEventListener('hashchange', showSelected);
  showSelected();
})();
