// v2 homepage: package cards rendered from ../offers.js (the single place prices live).
(function () {
  'use strict';
  var o = window.SHOPNASGFX_OFFERS;
  var host = document.getElementById('package-cards');
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  if (!o || !host) return;

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var terms = { logo: 'Paid in full', kit: 'Paid in full', launch: '50% deposit to start' };

  host.innerHTML = o.buyToday.filter(function (t) { return ['logo', 'kit', 'launch'].indexOf(t.id) !== -1; }).map(function (t) {
    var links = '';
    if (t.example) links += '<a class="text-link" href="' + esc(t.example) + '" target="_blank" rel="noopener noreferrer">See an example</a>';
    if (t.demo) links += '<a class="text-link" href="' + esc(t.demo) + '" target="_blank" rel="noopener noreferrer">View a live demo</a>';
    return '<article class="pkg' + (t.id === 'kit' ? ' pkg-feature' : '') + '">' +
      '<p class="pkg-for">' + esc(t.for) + '</p>' +
      '<h3>' + esc(t.name) + '</h3>' +
      '<p class="pkg-price">' + esc(t.price) + '<span>' + esc(terms[t.id] || '') + '</span></p>' +
      '<p class="pkg-desc">' + (t.deliverables || []).map(esc).join(' ') + '</p>' +
      (links ? '<p class="pkg-links">' + links + '</p>' : '') +
      '<button class="btn btn-line btn-block" type="button" data-add="' + esc(t.id) + '">Add to estimate</button>' +
      '</article>';
  }).join('');

  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    var input = document.getElementById('calc-' + b.getAttribute('data-add'));
    if (!input) return;
    var plus = input.parentNode.querySelector('button:last-child');
    if (plus && !plus.disabled) plus.click();
    var panel = document.getElementById('calculator');
    if (panel) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    var status = document.getElementById('calculator-status');
    if (status) status.textContent = b.closest('.pkg').querySelector('h3').textContent + ' added to your estimate.';
  });
})();
