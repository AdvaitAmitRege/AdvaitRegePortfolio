// Public pages share one keyboard-accessible menu and native fragment navigation.
(() => {
  const header = document.querySelector('.header');
  const menu = header.querySelector('.navigation');
  const button = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 768px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const setOpen = open => {
    menu.classList.toggle('active', open);
    button.classList.toggle('active', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', event => {
    const opening = !menu.classList.contains('active');
    setOpen(opening);
    if (opening && event.detail === 0) menu.querySelector('a')?.focus();
  });
  mobile.addEventListener('change', () => setOpen(false));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('active')) {
      setOpen(false);
      button.focus();
    }
  });
  const anchors = [...menu.querySelectorAll('a[href^="#"]')].filter(a => a.hash);
  const targets = anchors.map(a => document.getElementById(a.hash.slice(1)));
  const topLink = document.querySelector('.back-top');
  let current = -1, pending = false;
  function update() {
    pending = false;
    header.classList.toggle('scrolled', scrollY > 20);
    topLink.hidden = scrollY < innerHeight;
    const active = targets.findLastIndex(el => el && el.getBoundingClientRect().top <= 130);
    if (active === current) return;
    current = active;
    anchors.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', () => {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }, {passive:true});
  update();
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        seen.unobserve(entry.target);
        if (!reduced.matches) entry.target.animate(
          [{opacity:.5, transform:'translateY(12px)'},{opacity:1, transform:'translateY(0)'}],
          {duration:380,easing:'cubic-bezier(.2,.65,.3,1)'});
      }
    });
    const observe = () => document.querySelectorAll('.project-card,.journal-entry,.sr-block-carousel,.folio-strip,.folio-about').forEach(el => seen.observe(el));
    document.addEventListener('portfolio-ready', observe);
    observe();
  }
})();

// Keep enlarged screenshots keyboard accessible with native dialog focus handling.
(() => {
  const viewer = document.createElement('dialog');
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', 'Expanded screenshot');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close ×';
  close.onclick = () => viewer.close();
  const image = new Image();
  const caption = document.createElement('p');
  viewer.append(close, caption);
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  document.body.append(viewer);
  document.addEventListener('portfolio-ready', () => {
    document.querySelectorAll('.sr-photo-carousel').forEach(carousel => {
      if (carousel.querySelector('.expand-shot')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'expand-shot';
      button.textContent = 'Enlarge image';
      button.addEventListener('click', () => {
        const slide = carousel.querySelector('.sr-carousel-slide.is-active');
        const img = slide?.querySelector('img');
        if (!img) return;
        carousel.querySelector('.sr-carousel-autoplay[aria-pressed="true"]')?.click();
        caption.before(image);
        image.src = img.currentSrc || img.src;
        image.alt = img.alt;
        caption.textContent = slide.querySelector('figcaption')?.textContent || img.alt;
        viewer.showModal();
      });
      carousel.append(button);
    });
  });
})();
