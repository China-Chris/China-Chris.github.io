(() => {
  const carousel = document.querySelector('.spark-carousel');
  if (!carousel) return;
  const list = carousel.querySelector('.spark-list');
  const cards = [...list.children];
  const controls = carousel.querySelector('.spark-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('span');
  let current = -1;

  function fitCard() {
    list.style.height = `${Math.ceil(cards[current].getBoundingClientRect().height)}px`;
  }
  const size = new ResizeObserver(fitCard);

  function update() {
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (!step) return;
    const index = Math.max(0, Math.min(cards.length - 1, Math.round(list.scrollLeft / step)));
    if (index === current) return;
    const initial = current < 0;
    current = index;
    size.disconnect();
    size.observe(cards[index]);
    fitCard();
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    counter.textContent = `${index + 1} / ${cards.length}`;
    if (!initial && /^#(?:sparks|spark-\d+)$/.test(location.hash)) {
      const hash = '#' + cards[index].id;
      history.replaceState(null, '', hash);
      for (const link of document.querySelectorAll('.languages a')) link.hash = hash;
    }
  }

  function move(index, behavior = 'auto') {
    if (!cards[index]) return;
    list.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior });
  }

  previous.addEventListener('click', () => move(current - 1));
  next.addEventListener('click', () => move(current + 1));
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || document.body.classList.contains('open')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  controls.hidden = false;
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => move(current, 'instant'));
  move(cards.findIndex(card => '#' + card.id === location.hash), 'instant');
  update();
})();
