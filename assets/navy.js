/* Deep navy site: phone menu, shops dropdown, open status on shop pages, course preselect. */
(function () {
  'use strict';
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  var drop = document.querySelector('.nav-drop');
  var dropBtn = document.querySelector('.nav-drop-btn');
  if (drop && dropBtn) {
    dropBtn.addEventListener('click', function () {
      var open = drop.classList.toggle('open');
      dropBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) { drop.classList.remove('open'); dropBtn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { drop.classList.remove('open'); dropBtn.setAttribute('aria-expanded', 'false'); } });
  }

  /* opening status on shop pages, UK time */
  var WEEK = [
    [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 900]],
    [null, [540, 1080], [540, 1080], [540, 1140], [540, 1140], [540, 1140], [570, 1020]],
    [null, [570, 1110], [570, 1110], [570, 1110], [570, 1110], [570, 1110], [540, 960]],
    [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 900]]
  ];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nowUK() {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function fmt(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'pm' : 'am', h12 = h % 12 === 0 ? 12 : h % 12; return h12 + (m ? ':' + (m < 10 ? '0' + m : m) : '') + ap; }
  var st = document.querySelector('[data-status]');
  if (st) {
    var week = WEEK[+st.getAttribute('data-status')], t = nowUK(), today = week[t.d], text = 'Closed', open = false;
    if (today && t.m >= today[0] && t.m < today[1]) { open = true; text = 'Open now, until ' + fmt(today[1]); }
    else if (today && t.m < today[0]) text = 'Closed · opens ' + fmt(today[0]) + ' today';
    else for (var i = 1; i <= 7; i++) { var w = week[(t.d + i) % 7]; if (w) { text = 'Closed · opens ' + fmt(w[0]) + ' ' + (i === 1 ? 'tomorrow' : DAYS[(t.d + i) % 7]); break; } }
    st.querySelector('.st-dot').className = 'st-dot' + (open ? ' open' : '');
    st.querySelector('.st-t').textContent = text;
  }

  /* homepage finder: keep the "Shop page" link on the chosen shop */
  var pageLink = document.querySelector('.f-page');
  if (pageLink) {
    var pages = pageLink.getAttribute('data-pages').split(',');
    [].forEach.call(document.querySelectorAll('[data-finder] [data-pick]'), function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-pick');
        pageLink.href = pages[i];
        pageLink.textContent = 'Visit the shop page';
      });
    });
    pageLink.textContent = 'Visit the shop page';
  }

  /* academy: "Enquire about this course" picks the course in the form */
  var sel = document.querySelector('#enquire select[name="course"]');
  if (sel) [].forEach.call(document.querySelectorAll('[data-course]'), function (a) {
    a.addEventListener('click', function () { sel.value = a.getAttribute('data-course'); });
  });
})();
