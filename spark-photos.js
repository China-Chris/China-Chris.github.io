(() => {
  const viewer = document.querySelector('.spark-viewer');
  if (!viewer?.showModal) return;
  const image = viewer.querySelector('img');

  for (const link of document.querySelectorAll('.spark-photos a')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      viewer.showModal();
    });
  }

  viewer.addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape') viewer.close();
  });
})();
