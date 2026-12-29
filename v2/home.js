// v2 homepage: graphics-only service menu.
// Prices for identity, graphics and agents come from ../offers.js (the single place they live).
// Text-only file fix price is from the former SI Design File Fix page (removed 2026-12-12); the graphic file fix is half the regular logo price; the extra revision round matches ../faq.html.
// Websites (the Launch Package) are left out on purpose: they belong to Own Your Web.
// 2026-12-29: the Brand identity group shows a logo reveal example (concept work for First Impression Transport), approved by Mr G.
(function () {
  'use strict';
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn'), menu = document.getElementById('mobile-nav');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
      menu.hidden = !open;
    };
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // Scroll progress
  var bar = document.querySelector('.progress');
  if (bar) {
    var ticking = false;
    var read = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(read); } }, { passive: true });
    addEventListener('resize', read); read();
  }

  // Intro runs once per visit; then gentle reveals as sections come into view
  var rootEl = document.documentElement;
  if (rootEl.classList.contains('intro')) {
    try { sessionStorage.setItem('sng-intro', '1'); } catch (e) {}
    setTimeout(function () { rootEl.classList.remove('intro'); }, 1700);
  }
  if (rootEl.classList.contains('anim') && 'IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    // wait one tick so the service menu (rendered below) is in the page too
    setTimeout(function () {
      document.querySelectorAll('.sec-head, .svc-group, .steps li, .points li, .feats li, .project, .start-intro, .intake, .terms').forEach(function (t) { t.classList.add('reveal'); ro.observe(t); });
    }, 0);
  }

  // Hide the floating "Start a project" button while the form itself is on screen
  var cta = document.querySelector('.mobile-cta'), start = document.getElementById('start');
  if (cta && start && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { cta.classList.toggle('is-away', es[0].isIntersecting); }, { rootMargin: '0px 0px -20% 0px' }).observe(start);
  }
  var host = document.getElementById('service-groups');
  var o = window.SHOPNASGFX_OFFERS;
  if (!host || !o) return;

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var byId = {};
  o.buyToday.forEach(function (t) { byId[t.id] = t; });
  var pick = function (id, extra) {
    var t = byId[id]; if (!t) return null;
    var now = window.SHOPNASGFX_PRICE ? window.SHOPNASGFX_PRICE(t) : t.price;
    var item = { name: t.name, price: now, was: now !== t.price ? t.price : '', desc: (t.deliverables || []).join(' '), example: t.example };
    for (var k in extra) item[k] = extra[k];
    return item;
  };

  var saleOn = window.SHOPNASGFX_SALE_ON && window.SHOPNASGFX_SALE_ON();
  var paidTerms = saleOn ? 'Paid in full. ' + window.SHOPNASGFX_SALE.note + '.' : 'Paid in full';
  // The graphic file fix is half the regular logo price.
  var logoRegular = byId.logo ? Number(byId.logo.price.replace(/[^\d.]/g, '')) : 250;
  var fileFix = '$' + Math.round(logoRegular / 2);

  var groups = [
    { title: 'Brand identity', note: 'A logo, or the full set of marks your brand needs.', service: 'Logo or brand identity',
      media: { src: '/assets/video/first-impression-logo-reveal.mp4', poster: '/assets/video/first-impression-logo-reveal-poster.jpg', caption: 'Logo reveal example ~ concept work for First Impression Transport' },
      items: [pick('logo', { terms: paidTerms }), pick('kit', { terms: paidTerms })] },
    { title: 'Monthly support', note: 'Ongoing design support from me, every month.', service: 'Monthly design retainer',
      items: [
        { name: 'Design retainer', price: 'Quoted', terms: 'to your monthly volume', desc: 'Ongoing graphics, edits and brand updates each month, designed and reviewed by me.' }
      ] },
    { title: 'Edits and updates', note: 'Changes and repairs to files you already have.', service: 'Edits, updates or a file fix',
      items: [
        { name: 'Text-only file fix', price: '$75', desc: 'Wording, layout cleanup, sizing and export quality.' },
        { name: 'Graphic file fix', price: fileFix, desc: 'Logos, images, labels, shirt artwork, flyers and other visual elements.' },
        { name: 'Extra revision round', price: 'From $50', desc: 'Beyond the rounds your package includes. I confirm the fee first.' }
      ] }
  ];

  host.innerHTML = groups.map(function (g) {
    var rows = g.items.filter(Boolean).map(function (i) {
      return '<li class="svc">' +
        '<div class="svc-main"><h4>' + esc(i.name) + '</h4><p>' + esc(i.desc) +
          (i.example ? ' <a class="text-link" href="' + esc(i.example) + '" target="_blank" rel="noopener noreferrer">See an example</a>' : '') + '</p></div>' +
        '<p class="svc-price">' + (i.was ? '<s>' + esc(i.was) + '</s> ' : '') + esc(i.price) + (i.terms ? '<span>' + esc(i.terms) + '</span>' : '') + '</p>' +
        '</li>';
    }).join('');
    return '<div class="svc-group">' +
      '<div class="svc-head"><h3>' + esc(g.title) + '</h3><p>' + esc(g.note) + '</p>' +
        '<div class="svc-actions"><a class="btn btn-line btn-sm" href="#start" data-service="' + esc(g.service) + '">Ask about this</a>' +
        (g.link ? '<a class="text-link" href="' + esc(g.link.href) + '">' + esc(g.link.text) + '</a>' : '') + '</div>' +
        (g.media ? '<figure class="svc-media"><video controls playsinline preload="none" poster="' + esc(g.media.poster) + '"><source src="' + esc(g.media.src) + '" type="video/mp4"></video><figcaption>' + esc(g.media.caption) + '</figcaption></figure>' : '') + '</div>' +
      '<ul class="svc-list">' + rows + '</ul>' +
      '</div>';
  }).join('');

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-service]'); if (!a) return;
    var sel = document.querySelector('#brand-intake-form select[name="serviceType"]');
    if (sel) sel.value = a.getAttribute('data-service');
  });
})();
