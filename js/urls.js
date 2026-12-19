// Keep bookmarks from the original site, including section links and tracking parameters.
(() => {
  if (window !== top) return;
  const url = new URL(location.href);
  const legacy = {
    '/projects.html':'/work/', '/journal.html':'/journal/',
    '/recruiter.html':'/recruiter/', '/resume.html':'/resume/'
  };
  // Also handle mixed-case legacy bookmarks on the Pages 404 document.
  const archive = url.pathname.match(/^\/projects(?:\/([\w-]+)(?:\.html)?)?(?:\/index\.html|\/)?$/i);
  if (archive) {
    let slug = (archive[1] || '').toLowerCase();
    if (slug === 'index') slug = '';
    if (slug === 'thefleshboundcurse') slug = 'the-fleshbound-curse';
    url.pathname = slug ? '/work/' + slug + '/' : '/work/';
    location.replace(url.href);
    return;
  }
  const id = url.searchParams.get('p');
  if (url.pathname === '/project.html' && id && /^[a-z0-9-]+$/.test(id)) {
    url.pathname = '/work/'+id+'/';
    url.searchParams.delete('p');
    url.searchParams.delete('clean');
  } else if (legacy[url.pathname]) {
    url.pathname = legacy[url.pathname];
  } else {
    url.pathname = url.pathname.replace(/\/index\.html$/, '/');
    if (url.pathname === '/' && url.hash === '#home') url.hash = '';
    if (url.href !== location.href) history.replaceState(null,'',url);
    return;
  }
  location.replace(url.href);
})();
