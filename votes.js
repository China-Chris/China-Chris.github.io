(() => {
  const endpoint = location.origin === 'http://127.0.0.1:4173'
    ? 'http://127.0.0.1:8787/votes' : document.currentScript.dataset.api;
  if (!endpoint) return;
  const english = document.documentElement.lang === 'en';
  const status = document.querySelector('.vote-status');
  const buttons = [...document.querySelectorAll('.vote[data-topic]')];
  let voter;
  try {
    const key = 'morty-voter-v1';
    if (!localStorage.getItem(key)) localStorage.setItem(key, crypto.randomUUID());
    voter = localStorage.getItem(key);
  } catch {
    status.textContent = english ? 'Enable browser storage to vote.' : '开启浏览器本地存储后即可投票。';
    return;
  }

  async function request(method, slug = '') {
    const response = await fetch(endpoint + (slug ? '/' + encodeURIComponent(slug) : ''), {
      method, headers: { 'X-Voter': voter }, credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }

  function render(button, row) {
    if (!row || row.slug !== button.dataset.topic || !Number.isSafeInteger(row.total)) return;
    const pressed = Boolean(row.mine);
    const initial = Number(button.dataset.initial) || 0;
    const hearts = initial + row.total;
    button.setAttribute('aria-pressed', String(pressed));
    button.querySelector('strong').textContent = hearts > 0 ? hearts : '';
    button.title = pressed ? (english ? 'Undo vote' : '取消想看') : (english ? 'Vote for this topic' : '我想看这篇');
    if (initial) button.title += english ? ' · Hearts include a starting balance and reader votes' : ' · 爱心总数包含初始爱心和读者投票';
    button.setAttribute('aria-description', `${hearts} ${english ? 'hearts' : '颗爱心'} · ${button.title}`);
    button.hidden = false;
    button.disabled = false;
  }

  function showError(error) {
    status.textContent = error.message === '429'
      ? (english ? 'Too many votes. Wait a minute. ' : '操作太频繁，请稍等一分钟。')
      : (english ? 'Couldn’t sync votes. ' : '票数未能同步。');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = english ? 'Refresh votes' : '刷新票数';
    retry.onclick = load;
    status.append(retry);
  }

  async function load() {
    status.replaceChildren();
    try {
      const rows = await request('GET');
      for (const button of buttons) render(button, rows.find(row => row.slug === button.dataset.topic));
    } catch (error) {
      showError(error);
    }
  }

  for (const button of buttons) {
    button.onclick = async () => {
      button.disabled = true;
      status.replaceChildren();
      try {
        const method = button.getAttribute('aria-pressed') === 'true' ? 'DELETE' : 'PUT';
        render(button, await request(method, button.dataset.topic));
      } catch (error) {
        showError(error);
      } finally {
        button.disabled = false;
      }
    };
  }
  load();
})();
