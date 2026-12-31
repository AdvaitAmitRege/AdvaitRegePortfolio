(() => {
  const viewer = document.getElementById('preview');
  const links = [...document.querySelectorAll('[data-preview]')];
  function show(role, focus) {
    const selected = links.find(a => a.dataset.preview === role) || links[0];
    const title = selected.closest('section').querySelector('h2').textContent;
    links.forEach(a => a.setAttribute('aria-current', String(a === selected)));
    viewer.querySelector('h2').textContent = title;
    viewer.querySelectorAll('a').forEach(a => { a.href = selected.href; });
    const sheet = viewer.querySelector('img');
    sheet.alt = 'Open the ' + title.toLowerCase() + ' résumé as a selectable PDF';
    sheet.src = selected.href.replace(/\.pdf$/, '.png');
    if (focus) {
      viewer.focus({preventScroll:true});
      viewer.scrollIntoView();
    }
  }
  links.forEach(a => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const hash = '#' + a.dataset.preview;
    if (location.hash !== hash) history.pushState(null, '', hash);
    show(a.dataset.preview, true);
  }));
  addEventListener('popstate', () => show(location.hash.slice(1), false));
  show(location.hash.slice(1), Boolean(location.hash));
})();
