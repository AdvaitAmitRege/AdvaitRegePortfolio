// Public pages share one keyboard-accessible menu and native fragment navigation.
(() => {
  const header = document.querySelector('.header');
  const menu = header.querySelector('.navigation');
  const button = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 768px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const setOpen = open => {
    menu.inert = mobile.matches && !open;
    menu.classList.toggle('active', open);
    button.classList.toggle('active', open);
    button.setAttribute('aria-expanded', String(open));
  };
  setOpen(false);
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
    const active = scrollY + innerHeight >= document.documentElement.scrollHeight-3 && targets.length ? targets.length-1 : targets.findLastIndex(el => el && el.getBoundingClientRect().top <= 130);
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
  // All content starts visible. Animate once on entry, including Studio-rendered blocks.
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const played = new WeakSet();
  const running = new Set();
  const ease = 'cubic-bezier(.2,.7,.25,1)';
  function play(node, frames, duration, delay = 0) {
    if (reduced.matches || document.hidden) return;
    const animation = node.animate(frames, {duration, delay, easing:ease, fill:'backwards'});
    running.add(animation);
    animation.oncancel = animation.onfinish = () => running.delete(animation);
  }
  function settle() {
    for (const animation of running) animation.cancel();
    running.clear();
  }
  reduced.addEventListener('change', settle);
  document.addEventListener('focusin', event => {
    for (const animation of running) {
      if (animation.effect.target.contains(event.target)) animation.finish();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
  window.addEventListener('beforeprint', settle);

  const watch = new IntersectionObserver(entries => {
    const groups = new Map();
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) continue;
      watch.unobserve(el);
      played.add(el);
      if (reduced.matches || el.matches(':target, :focus-within, [data-reveal="none"]')) continue;
      const group = el.parentElement;
      const order = groups.get(group) || 0;
      groups.set(group, order+1);
      const delay = Math.min(order, 3)*50;
      const heading = el.matches('.section-title,.sr-block-heading,.folio-contact h2');
      if (heading) el.classList.add('ink-in');
      const style = el.dataset.reveal;
      const start = style === 'zoom' ? 'scale(.97)' : style === 'slide-left' ? 'translateX(-14px)' :
        heading ? 'translateY(9px)' : 'translateY(12px)';
      play(el, [{opacity:.54, transform:start}, {opacity:1, transform:'none'}], 425, delay);
    }
  }, {rootMargin:'0px 0px -4% 0px'});
  function observe() {
    document.querySelectorAll([
      '.section-title','.project-card','.journal-entry','.journal-archive-entry',
      '.timeline-item','.folio-strip','.folio-about','.folio-contact h2','.folio-contact .folio-links',
      '.study-pair','.logic-study','.sr-project-block[data-reveal]','.case-links','.implementation','.trial'
    ].join(',')).forEach(el => { if (!played.has(el)) watch.observe(el); });
  }
  document.addEventListener('portfolio-ready', () => queueMicrotask(observe));
  observe();

  // A brief scatter of dust near the desk lamp, confined to the first still.
  const still = document.querySelector('.spotlight .still');
  if (still && !reduced.matches && !location.hash) {
    const layer = document.createElement('div');
    layer.className = 'lamp-dust';
    layer.setAttribute('aria-hidden','true');
    still.append(layer);
    const count = mobile.matches ? 10 : 19;
    for (let i=0; i<count; i++) {
      const speck = document.createElement('i');
      speck.style.left = (9 + Math.random()*48)+'%';
      speck.style.top = (32 + Math.random()*53)+'%';
      const size = 1.5 + Math.random()*2;
      speck.style.width = speck.style.height = size+'px';
      speck.style.setProperty('--drift', (Math.random()*34-10)+'px');
      speck.style.animationDelay = (Math.random()*850)+'ms';
      speck.style.animationDuration = (2600+Math.random()*1350)+'ms';
      layer.append(speck);
    }
    const picker = document.querySelector('.shot-picker');
    const clearDust = () => {
      layer.remove();
      picker?.removeEventListener('click',clearDust);
      reduced.removeEventListener('change',clearDust);
    };
    picker?.addEventListener('click',clearDust);
    reduced.addEventListener('change',clearDust);
    setTimeout(clearDust, 4900);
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
