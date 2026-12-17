/* Gents of Brooklyn combined concept: the four doors, and the shop finder
   (Dark Luxury map with Modern Classic's click-a-shop card). */
(function () {
  'use strict';

  /* ---------- shop data ---------- */
  var SHOPS = [
    { name: 'City Centre', tag: 'The flagship', street: 'Charles Street', address: '42 Charles St, Cardiff CF10 2GE',
      phone: '029 2000 1266', tel: 'tel:02920001266', price: '£25', beard: '£10', offer: ['With Admiral discount', '£20'],
      book: 'https://www.fresha.com/a/gent-of-brooklyn-city-centre-cardiff-uk-charles-street-m17wo1kj?pId=593984',
      photo: 'images/gob-city-street.jpg', alt: 'The City Centre shop seen from the pavement', pos: '50% 62%',
      week: [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 900]],
      hours: [['Mon to Fri', '9am to 7pm'], ['Saturday', '9am to 3pm'], ['Sunday', 'Closed']] },
    { name: 'Cathays', tag: 'Our first shop', street: 'Crwys Road', address: '143 Crwys Rd, Cardiff CF24 4NH',
      phone: '029 2023 2008', tel: 'tel:02920232008', price: '£21', beard: '£7.50', offer: ['Students', '£12'],
      book: 'https://www.fresha.com/a/gents-of-brooklyn-cathays-cardiff-143-crwys-road-rbol2mss?pId=593984',
      photo: 'images/gob-cathays-front.jpg', alt: 'The Cathays shopfront', pos: '50% 30%',
      week: [null, [540, 1080], [540, 1080], [540, 1140], [540, 1140], [540, 1140], [570, 1020]],
      hours: [['Mon and Tue', '9am to 6pm'], ['Wed to Fri', '9am to 7pm'], ['Saturday', '9:30am to 5pm'], ['Sunday', 'Closed']] },
    { name: 'Penarth', tag: 'Across the bay', street: 'Windsor Road', address: '34 Windsor Rd, Penarth CF64 1JH',
      phone: '029 2071 2474', tel: 'tel:02920712474', price: '£18', beard: '£10', offer: ['Seniors', '£10'],
      book: 'https://www.fresha.com/a/gents-of-brooklyn-penarth-penarth-34-windsor-road-4m81bk2i?pId=593984',
      photo: 'images/gob-penarth-sign.jpg', alt: 'The Gents of Brooklyn sign above the Penarth shop', pos: '50% 50%',
      week: [null, [570, 1110], [570, 1110], [570, 1110], [570, 1110], [570, 1110], [540, 960]],
      hours: [['Mon to Fri', '9:30am to 6:30pm'], ['Saturday', '9am to 4pm'], ['Sunday', 'Closed']] },
    { name: 'David Lloyd', tag: 'At the club', street: 'Ipswich Road', address: 'David Lloyd, Ipswich Rd, Cardiff CF23 9AQ',
      phone: '029 2000 1266', tel: 'tel:02920001266', price: '£25', beard: '£10', offer: ['With Admiral discount', '£20'],
      book: 'https://www.fresha.com/a/gents-of-brooklyn-david-lloyds-cardiff-ipswich-rd-uk-ipswich-road-obe6tfyj?pId=593984',
      photo: 'images/gob-fade.jpg', alt: 'A barber finishing a fade', pos: '50% 40%',
      week: [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 900]],
      hours: [['Mon to Fri', '9am to 7pm'], ['Saturday', '9am to 3pm'], ['Sunday', 'Closed']] }
  ];

  /* ---------- live open status, in UK time ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nowUK() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function fmt(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'pm' : 'am', h12 = h % 12 === 0 ? 12 : h % 12; return h12 + (m ? ':' + (m < 10 ? '0' + m : m) : '') + ap; }
  function status(week) {
    var t = nowUK(), today = week[t.d];
    if (today && t.m >= today[0] && t.m < today[1]) return { open: true, short: 'Open until ' + fmt(today[1]), text: 'Open now, until ' + fmt(today[1]) };
    if (today && t.m < today[0]) return { open: false, short: 'Opens ' + fmt(today[0]), text: 'Closed · opens ' + fmt(today[0]) + ' today' };
    for (var i = 1; i <= 7; i++) { var w = week[(t.d + i) % 7]; if (w) return { open: false, short: 'Opens ' + (i === 1 ? 'tomorrow' : DAYS[(t.d + i) % 7].slice(0, 3)), text: 'Closed · opens ' + fmt(w[0]) + ' ' + (i === 1 ? 'tomorrow' : DAYS[(t.d + i) % 7]) }; }
    return { open: false, short: 'Closed', text: 'Closed' };
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function setText(sel, v, root) { var el = $(sel, root); if (el) el.textContent = v; }

  /* ---------- the four doors ---------- */
  var doors = $$('[data-door]');
  function openDoor(d) {
    doors.forEach(function (x) {
      var on = x === d;
      if (on) x.setAttribute('data-on', ''); else x.removeAttribute('data-on');
      var b = $('.door-btn', x); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  doors.forEach(function (d) {
    var b = $('.door-btn', d);
    if (b) b.addEventListener('click', function () { openDoor(d); });
    d.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) openDoor(d); });
  });

  /* ---------- the shop finder ---------- */
  var finder = $('[data-finder]');
  if (finder) {
    var pins = $$('[data-pick]', finder);
    var plate = $('.f-plate', finder);
    var pick = function (i, fromPin) {
      var s = SHOPS[i], st = status(s.week);
      pins.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-pick') === i ? 'true' : 'false'); });
      $('.f-medal', plate).textContent = '0' + (i + 1);
      setText('.f-tag', s.tag + ' · ' + s.street, plate);
      setText('.f-name', s.name, plate);
      var sd = $('.f-status .st-dot', plate); sd.className = 'st-dot' + (st.open ? ' open' : '');
      setText('.f-status .st-t', st.text, plate);
      setText('.f-status .addr', s.address, plate);
      var img = $('.f-photo img', plate); img.src = s.photo; img.alt = s.alt; img.style.objectPosition = s.pos;
      $('.f-hours', plate).innerHTML = '<div class="f-th">Opening hours</div>' + s.hours.map(function (h) { return '<div class="f-tr"><span>' + h[0] + '</span><span>' + h[1] + '</span></div>'; }).join('');
      $('.f-prices', plate).innerHTML = '<div class="f-th">Prices from</div>' +
        [['Haircut', s.price], ['Beard trim', s.beard], s.offer].map(function (p) { return '<div class="f-tr price"><span>' + p[0] + '</span><span>' + p[1] + '</span></div>'; }).join('');
      var bk = $('.f-book', plate); bk.href = s.book; setText('span', 'Book ' + s.name, bk);
      $('.f-dir', plate).href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Gents of Brooklyn, ' + s.address);
      var call = $('.f-call', plate); call.href = s.tel; call.textContent = 'Call ' + s.phone;
      if (fromPin && window.innerWidth < 1180) {
        var r = plate.getBoundingClientRect();
        if (r.top > window.innerHeight - 220) window.scrollBy({ top: r.top - window.innerHeight * 0.3, behavior: 'smooth' });
      }
    };
    pins.forEach(function (b) {
      b.addEventListener('click', function () { pick(+b.getAttribute('data-pick'), b.classList.contains('f-pin')); });
    });
    // short status on the index buttons
    $$('.f-ix', finder).forEach(function (b) {
      var st = status(SHOPS[+b.getAttribute('data-pick')].week);
      var dot = $('.st-dot', b); if (dot) dot.className = 'st-dot' + (st.open ? ' open' : '');
      setText('.st-t', st.short, b);
    });
    pick(0, false);
  }

  /* ---------- concept-only form ---------- */
  var form = $('[data-concept-form]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('.fine', form);
    if (msg) msg.textContent = 'This is a design concept, so the form is not connected yet. Nothing was sent.';
  });
})();
