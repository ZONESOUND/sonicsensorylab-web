// Keep the catalogue readable as native details if scripting or dialogs are unavailable.
(() => {
  const root = document.currentScript.closest('.archive-guide');
  const dialog = root.querySelector('.archive-viewer');
  if (!dialog.showModal) return;

  const records = [...root.querySelectorAll('.archive-record')];
  const documents = records.filter(item => item.dataset.kind === 'document');
  const series = item => records.filter(row => row.dataset.kind === item.dataset.kind && !row.hidden);
  const filters = root.querySelector('.record-filters');
  const buttons = [...filters.querySelectorAll('button')];
  const stage = dialog.querySelector('.viewer-page');
  const pictures = dialog.querySelector('.viewer-images');
  const counter = dialog.querySelector('output');
  const arrows = dialog.querySelectorAll('[data-step]');
  let selection = [];
  let index = 0;
  let origin;
  let finger;

  function filter(value) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
    for (const item of documents) item.hidden = value !== 'all' && item.dataset.group !== value;
  }
  for (const button of buttons) button.addEventListener('click', () => filter(button.dataset.filter));
  filters.hidden = false;

  function show(n) {
    index = (n + selection.length) % selection.length;
    const item = selection[index];
    const files = [...item.querySelectorAll('.record-files a')];
    const frames = files.map(file => {
      const link = file.cloneNode(false);
      const img = new Image(Number(file.dataset.width), Number(file.dataset.height));
      img.alt = file.dataset.alt;
      img.src = file.href;
      link.append(img);
      return link;
    });
    pictures.replaceChildren(...frames);
    pictures.classList.toggle('pair', frames.length > 1);
    pictures.classList.toggle('horizontal', Number(files[0].dataset.width) > Number(files[0].dataset.height));
    const title = item.querySelector('.record-name').cloneNode(true);
    dialog.querySelector('#record-title').replaceChildren(...title.childNodes);
    dialog.querySelector('.record-label').textContent = item.querySelector('.record-label').textContent;
    dialog.querySelector('.record-text').replaceChildren(
      ...[...item.querySelector('.record-text').children].map(node => node.cloneNode(true))
    );
    counter.value = (index + 1) + ' / ' + selection.length;
    arrows.forEach(button => { button.disabled = selection.length < 2; });
    stage.scrollTop = 0;
    dialog.querySelector('.viewer-caption').scrollTop = 0;
  }

  function open(item, list, trigger) {
    origin = trigger;
    selection = list;
    show(list.indexOf(item));
    dialog.showModal();
  }
  // The wall always opens the complete set. Inside a filtered group, browsing stays in that group.
  for (const item of records) {
    const summary = item.querySelector('summary');
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.addEventListener('click', event => {
      event.preventDefault();
      open(item, series(item), summary);
    });
  }
  for (const link of document.querySelectorAll('.archive-posters a')) {
    const item = document.getElementById(link.hash.slice(1));
    if (!documents.includes(item)) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open(item, documents, link);
    });
  }
  for (const button of arrows) button.addEventListener('click', () => show(index + Number(button.dataset.step)));
  dialog.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    // Closing queues this event. Another poster may already be on display.
    if (dialog.open) return;
    pictures.replaceChildren();
    origin?.focus({ preventScroll: true });
  });

  // Only a deliberate horizontal drag on an image changes pages. Leave pinch and scrolling alone.
  pictures.addEventListener('touchstart', event => {
    finger = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  pictures.addEventListener('touchcancel', () => { finger = undefined; });
  pictures.addEventListener('touchend', event => {
    if (!finger) return;
    const dx = event.changedTouches[0].clientX - finger.clientX;
    const dy = event.changedTouches[0].clientY - finger.clientY;
    finger = undefined;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy) && (window.visualViewport?.scale ?? 1) <= 1.01) {
      if (event.cancelable) event.preventDefault();
      show(index + (dx < 0 ? 1 : -1));
    }
  }, { passive: false });

  // Shared item URLs also work when opened in a new tab.
  function followHash() {
    const item = document.getElementById(location.hash.slice(1));
    if (!records.includes(item)) return;
    if (item.hidden) filter('all');
    const summary = item.querySelector('summary');
    if (!dialog.open) open(item, series(item), summary);
  }
  window.addEventListener('hashchange', followHash);
  followHash();
})();
