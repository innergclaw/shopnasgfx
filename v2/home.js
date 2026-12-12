// v2 homepage: graphics-only service menu.
// Prices for identity, graphics and agents come from ../offers.js (the single place they live).
// File fix prices match ../si-design-file-fix.html; the extra revision round matches ../faq.html.
// Websites (the Launch Package) are left out on purpose: they belong to Own Your Web.
(function () {
  'use strict';
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  var host = document.getElementById('service-groups');
  var o = window.SHOPNASGFX_OFFERS;
  if (!host || !o) return;

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var byId = {};
  o.buyToday.forEach(function (t) { byId[t.id] = t; });
  var pick = function (id, extra) {
    var t = byId[id]; if (!t) return null;
    var item = { name: t.name, price: t.price, desc: (t.deliverables || []).join(' '), example: t.example };
    for (var k in extra) item[k] = extra[k];
    return item;
  };

  var groups = [
    { title: 'Brand identity', note: 'A logo, or the full set of marks your brand needs.', service: 'Logo or brand identity',
      items: [pick('logo', { terms: 'Paid in full' }), pick('kit', { terms: 'Paid in full' })] },
    { title: 'Everyday graphics', note: 'Promotions, posts and flyers, ready to publish.', service: 'Graphics (flyers, social)',
      items: [pick('single'), pick('pack'), pick('flyer')],
      link: { href: '../quick-designs/', text: 'Order on Quick Designs' } },
    { title: 'Monthly support', note: 'Ongoing design each month, or an SI agent trained on your brand.', service: 'Monthly design retainer',
      items: [
        { name: 'Design retainer', price: 'Quoted', terms: 'to your monthly volume', desc: 'Ongoing graphics, edits and brand updates each month, designed and reviewed by me.' },
        pick('flyer-agent'), pick('brand-agent'), pick('creative-agent')
      ] },
    { title: 'Edits and updates', note: 'Changes and repairs to files you already have.', service: 'Edits, updates or a file fix',
      items: [
        { name: 'Text-only file fix', price: '$75', desc: 'Wording, layout cleanup, sizing and export quality.' },
        { name: 'Graphic file fix', price: '$125', desc: 'Logos, images, labels, shirt artwork, flyers and other visual elements.' },
        { name: 'Extra revision round', price: 'From $50', desc: 'Beyond the rounds your package includes. I confirm the fee first.' }
      ],
      link: { href: '../si-design-file-fix.html', text: 'Visit SI Design File Fix' } }
  ];

  host.innerHTML = groups.map(function (g) {
    var rows = g.items.filter(Boolean).map(function (i) {
      return '<li class="svc">' +
        '<div class="svc-main"><h4>' + esc(i.name) + '</h4><p>' + esc(i.desc) +
          (i.example ? ' <a class="text-link" href="' + esc(i.example) + '" target="_blank" rel="noopener noreferrer">See an example</a>' : '') + '</p></div>' +
        '<p class="svc-price">' + esc(i.price) + (i.terms ? '<span>' + esc(i.terms) + '</span>' : '') + '</p>' +
        '</li>';
    }).join('');
    return '<div class="svc-group">' +
      '<div class="svc-head"><h3>' + esc(g.title) + '</h3><p>' + esc(g.note) + '</p>' +
        '<div class="svc-actions"><a class="btn btn-line btn-sm" href="#start" data-service="' + esc(g.service) + '">Ask about this</a>' +
        (g.link ? '<a class="text-link" href="' + esc(g.link.href) + '">' + esc(g.link.text) + '</a>' : '') + '</div></div>' +
      '<ul class="svc-list">' + rows + '</ul>' +
      '</div>';
  }).join('');

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-service]'); if (!a) return;
    var sel = document.querySelector('#brand-intake-form select[name="serviceType"]');
    if (sel) sel.value = a.getAttribute('data-service');
  });
})();
