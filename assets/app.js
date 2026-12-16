/* «Тағдыр» — study site. One router, one set of delegated listeners, no timers or loops. */
(function () {
  'use strict';
  var D = window.TD;
  var main = document.getElementById('main');
  var ROMAN = ['', 'I', 'II', 'III', 'IV'];
  var CH = {};
  D.chars.forEach(function (c) { CH[c.id] = c; });
  var GROUP = {};
  D.groups.forEach(function (g) { GROUP[g.id] = g; });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pages(arr, single) {
    if (single != null) arr = [single];
    if (!arr || !arr.length) return '';
    var a = arr.filter(function (v, i, s) { return typeof v === 'number' && s.indexOf(v) === i; }).sort(function (x, y) { return x - y; });
    if (!a.length) return '';
    var out = [], s = a[0], p = a[0];
    for (var i = 1; i <= a.length; i++) {
      var v = a[i];
      if (v === p + 1) { p = v; continue; }
      out.push(s === p ? String(s) : s + '–' + p);
      s = p = v;
    }
    return '<span class="pg">' + out.join(', ') + '-б.</span>';
  }
  function partLink(n) { return n === 5 ? '#epilog' : '#bolim-' + n; }
  function partName(n) { return n === 5 ? 'Эпилог' : ROMAN[n] + ' бөлім'; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function icon(name) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + D.icons[name] + '</svg>'; }
  var RIDGE = '<svg class="ridge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 50 L70 41 L120 46 L190 24 L240 35 L310 13 L370 31 L430 21 L500 39 L585 15 L650 29 L735 7 L795 27 L870 18 L945 37 L1020 23 L1090 40 L1200 28" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/>' +
    '<path d="M0 57 L90 50 L160 54 L260 42 L350 50 L470 40 L560 49 L690 37 L800 48 L900 41 L1010 51 L1110 45 L1200 52" fill="none" stroke="currentColor" stroke-width="1" opacity=".55" vector-effect="non-scaling-stroke"/></svg>';


  /* ------------------------------------------------------------ animations */
  var ANIM = {
    diorama: { w: 720, h: 540, v: 3, alt: 'Шыны қақпақ астындағы Шәуешек қаласының үлгісі баяу айналады',
      cap: 'Шәуешек, 1860-жылдар. Көркем қайта жаңғырту: қала А. Путинцевтің 1811 жылғы сипаттамасы бойынша жасалды (шаршы дуал, әр қабырғасы шамамен 320 м, ақталған күйдірілмеген кірпіш, бұрыштағы мұнаралар, ор мен талдар). Көше, үй және ғимарат орындары шартты.' },
    summer: { w: 960, h: 540, alt: 'Тарбағатай етегіндегі Шәуешек қаласы, жаз',
      cap: 'Шәуешек пен Тарбағатай етегі, жаз. Көркем қайта жаңғырту. Жер бедері SRTM биіктік деректерінен алынды, биіктігі 1,8 есе асыра көрсетілген. Қала бейнесі А. Путинцевтің 1811 жылғы сипаттамасына сүйенеді.' },
    siege: { w: 960, h: 540, alt: 'Қыс, көтерілісшілер қосы мен қоршаудағы Шәуешек бекінісі',
      cap: '1865 жылдың қысы: дүнген мен қазақ көтерілісшілері Шәуешек бекінісін қоршап тұр. А. Ходжаевтың деректері бойынша қоршау 1865 жылғы 27 қаңтарда басталып, бекініс 17 сәуірде алынды. Қамал үстіндегі Цин сегіз ту әскерінің жалаулары мен көтерілісшілердің ақ туы көркем бейне, қос орындары шартты.' },
    borders: { w: 1280, h: 720, alt: 'Ресей мен Цин империясы арасындағы шекара көрсетілген бедерлі карта',
      cap: 'Ресей мен Цин империясы арасындағы шекара. Сызық бүгінгі шекара бойынша жүргізілді, 1864 және 1881 жылдардағы шекара шамамен осы маңда өтті. Сақина Ресей әскері 1871–1881 жылдары ұстаған Іле өлкесін шамамен белгілейді. Жер бедері 8 есе асыра көрсетілген. Деректер: Natural Earth, SRTM.' },
    pillar: { w: 960, h: 540, alt: 'Тарбағатай жайлауындағы тас шекара белгісі мен теодолит',
      cap: 'Шекара белгісі мен өлшеуші теодолит: 1884 жылғы шекара комиссиясы Тарбағатай жайлауларында жүреді (I бөлім, 88-б.). Белгі мен құралдың пішіні көркем бейне.' },
    seal: { w: 960, h: 540, alt: 'Піл сүйегінен жасалған мөр мен айыр қалпақ',
      cap: 'Үкірдай белгілері: піл сүйегінен жасалған мөр мен айыр қалпақ (I бөлім, 153–154-б.). Пішіндері көркем қайта жаңғырту.' },
    canal: { w: 960, h: 540, alt: 'Талдар арасынан ағып жатқан тоған мен тақтай бөгет',
      cap: 'Тоған мен тақтай бөгет. Демежан Абдыра мен Қараүңгірден екі тоған тартуға рұқсат алады (III бөлім). Көркем бейне.' }
  };
  function anim(key, cls) {
    var a = ANIM[key], src = 'assets/anim/' + key, q = a.v ? '?v=' + a.v : '';
    return '<figure class="anim' + (cls ? ' ' + cls : '') + '" style="--ar:' + (a.w / a.h).toFixed(4) + '">' +
      '<video muted loop playsinline preload="none" poster="' + src + '.jpg' + q + '" width="' + a.w + '" height="' + a.h + '" aria-label="' + esc(a.alt) + '" data-src="' + src + '.mp4' + q + '"></video>' +
      '<figcaption>' + esc(a.cap) + '</figcaption></figure>';
  }
  var animIO = null;
  function initAnims() {
    var vids = main.querySelectorAll('figure.anim video');
    if (!vids.length) return;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var c = navigator.connection, slow = c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
    function load(v) { if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); } }
    if (still || slow || !('IntersectionObserver' in window)) {
      vids.forEach(function (v) { v.controls = true; v.addEventListener('play', function () { load(v); }, { once: true }); v.addEventListener('click', function () { load(v); }, { once: true }); });
      return;
    }
    if (animIO) animIO.disconnect();
    animIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px' });
    vids.forEach(function (v) { animIO.observe(v); });
  }
  function histAnims(h) {
    function after(html, marker, fig) { var i = html.indexOf(marker); if (i < 0) return html; i += marker.length; return html.slice(0, i) + fig + html.slice(i); }
    var si = h.indexOf('id="shaueshek"'), fe = si < 0 ? -1 : h.indexOf('</figure>', si);
    if (fe > 0) h = h.slice(0, fe + 9) + anim('summer') + h.slice(fe + 9);
    function afterFirstP(html, id, key) {
      var i = html.indexOf('id="' + id + '"'); if (i < 0) return html; var j = html.indexOf('</p>', i); if (j < 0) return html;
      return html.slice(0, j + 4) + anim(key) + html.slice(j + 4);
    }
    h = afterFirstP(h, 'shekara', 'borders');
    h = afterFirstP(h, 'bilik', 'seal');
    h = afterFirstP(h, 'otken', 'siege');
    return h;
  }

  /* ------------------------------------------------------------------ pages */
  var SURVEY_QR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 37 37" shape-rendering="crispEdges" role="img" aria-label="QR: sheinorshin.github.io/tagdyr/pikir/"><path fill="currentColor" d="M0 0h7v1h-7zM11 0h1v1h-1zM18 0h4v1h-4zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM10 1h2v1h-2zM15 1h2v1h-2zM18 1h1v1h-1zM20 1h2v1h-2zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h2v1h-2zM11 2h2v1h-2zM14 2h1v1h-1zM16 2h1v1h-1zM19 2h5v1h-5zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM18 3h1v1h-1zM21 3h1v1h-1zM23 3h2v1h-2zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h2v1h-2zM13 4h5v1h-5zM20 4h1v1h-1zM22 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h1v1h-1zM13 5h2v1h-2zM18 5h2v1h-2zM22 5h3v1h-3zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 7h3v1h-3zM12 7h1v1h-1zM14 7h1v1h-1zM16 7h1v1h-1zM19 7h5v1h-5zM0 8h1v1h-1zM2 8h5v1h-5zM9 8h2v1h-2zM13 8h2v1h-2zM17 8h1v1h-1zM19 8h1v1h-1zM22 8h3v1h-3zM26 8h5v1h-5zM1 9h2v1h-2zM9 9h1v1h-1zM11 9h4v1h-4zM16 9h2v1h-2zM19 9h2v1h-2zM22 9h2v1h-2zM26 9h2v1h-2zM29 9h2v1h-2zM32 9h1v1h-1zM1 10h3v1h-3zM6 10h2v1h-2zM13 10h5v1h-5zM22 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h2v1h-2zM1 11h2v1h-2zM4 11h1v1h-1zM9 11h2v1h-2zM13 11h1v1h-1zM15 11h1v1h-1zM17 11h4v1h-4zM24 11h2v1h-2zM28 11h5v1h-5zM2 12h1v1h-1zM4 12h5v1h-5zM11 12h1v1h-1zM14 12h1v1h-1zM16 12h1v1h-1zM19 12h7v1h-7zM27 12h3v1h-3zM31 12h1v1h-1zM0 13h1v1h-1zM2 13h2v1h-2zM8 13h2v1h-2zM11 13h2v1h-2zM15 13h1v1h-1zM18 13h1v1h-1zM21 13h1v1h-1zM24 13h1v1h-1zM26 13h1v1h-1zM29 13h4v1h-4zM0 14h1v1h-1zM3 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM12 14h1v1h-1zM15 14h2v1h-2zM20 14h1v1h-1zM25 14h3v1h-3zM30 14h2v1h-2zM1 15h2v1h-2zM4 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM13 15h1v1h-1zM15 15h1v1h-1zM18 15h1v1h-1zM21 15h1v1h-1zM23 15h1v1h-1zM25 15h3v1h-3zM29 15h2v1h-2zM4 16h1v1h-1zM6 16h2v1h-2zM15 16h1v1h-1zM17 16h1v1h-1zM22 16h4v1h-4zM27 16h3v1h-3zM32 16h1v1h-1zM2 17h1v1h-1zM5 17h1v1h-1zM13 17h1v1h-1zM16 17h1v1h-1zM18 17h2v1h-2zM21 17h3v1h-3zM25 17h3v1h-3zM29 17h2v1h-2zM32 17h1v1h-1zM1 18h1v1h-1zM6 18h4v1h-4zM11 18h3v1h-3zM15 18h1v1h-1zM18 18h1v1h-1zM21 18h1v1h-1zM26 18h3v1h-3zM30 18h2v1h-2zM5 19h1v1h-1zM8 19h1v1h-1zM10 19h3v1h-3zM14 19h1v1h-1zM16 19h1v1h-1zM19 19h4v1h-4zM25 19h7v1h-7zM0 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h2v1h-2zM12 20h2v1h-2zM18 20h2v1h-2zM21 20h1v1h-1zM24 20h2v1h-2zM28 20h2v1h-2zM0 21h1v1h-1zM2 21h1v1h-1zM5 21h1v1h-1zM7 21h1v1h-1zM13 21h1v1h-1zM15 21h3v1h-3zM20 21h5v1h-5zM26 21h1v1h-1zM32 21h1v1h-1zM0 22h1v1h-1zM6 22h3v1h-3zM10 22h1v1h-1zM12 22h1v1h-1zM18 22h2v1h-2zM24 22h1v1h-1zM28 22h4v1h-4zM0 23h1v1h-1zM2 23h1v1h-1zM4 23h2v1h-2zM7 23h1v1h-1zM12 23h1v1h-1zM16 23h1v1h-1zM18 23h9v1h-9zM28 23h5v1h-5zM0 24h1v1h-1zM2 24h5v1h-5zM8 24h1v1h-1zM10 24h2v1h-2zM13 24h2v1h-2zM17 24h1v1h-1zM19 24h1v1h-1zM22 24h1v1h-1zM24 24h6v1h-6zM32 24h1v1h-1zM8 25h2v1h-2zM12 25h2v1h-2zM17 25h1v1h-1zM19 25h2v1h-2zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM32 25h1v1h-1zM0 26h7v1h-7zM9 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM17 26h1v1h-1zM20 26h1v1h-1zM22 26h3v1h-3zM26 26h1v1h-1zM28 26h1v1h-1zM30 26h2v1h-2zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM14 27h1v1h-1zM17 27h2v1h-2zM23 27h2v1h-2zM28 27h3v1h-3zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM8 28h1v1h-1zM11 28h1v1h-1zM15 28h2v1h-2zM19 28h4v1h-4zM24 28h6v1h-6zM31 28h1v1h-1zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM8 29h5v1h-5zM14 29h2v1h-2zM18 29h1v1h-1zM24 29h2v1h-2zM28 29h1v1h-1zM30 29h1v1h-1zM32 29h1v1h-1zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM8 30h4v1h-4zM13 30h4v1h-4zM20 30h2v1h-2zM26 30h2v1h-2zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h1v1h-1zM15 31h1v1h-1zM21 31h1v1h-1zM23 31h1v1h-1zM26 31h1v1h-1zM28 31h1v1h-1zM30 31h1v1h-1zM0 32h7v1h-7zM8 32h1v1h-1zM10 32h4v1h-4zM15 32h1v1h-1zM17 32h1v1h-1zM22 32h4v1h-4zM27 32h1v1h-1zM31 32h1v1h-1z"/></svg>';

  function home() {
    var H = D.home;
    var day = Math.floor(Date.now() / 864e5);
    var deb = D.debates[day % D.debates.length];
    var di = D.debates.indexOf(deb);
    return '' +
      '<section class="hero">' +
      '<div class="hero__top"><div class="hero__text">' +
      '<p class="kicker">Қабдеш Жұмаділов · тарихи роман</p>' +
      '<p class="kicker kicker--by">Дайындаған: Айсұлу Карабаева</p>' +
      '<h1 class="hero__title">Тағдыр</h1>' +
      '<p class="lead">' + esc(H.lead) + '</p>' + RIDGE +
      '<div class="row"><a class="btn" href="#bolimder">Оқиғамен танысу</a><a class="btn btn--ghost" href="#keyipkerler">Кейіпкерлер</a></div>' +
      '</div>' + anim('diorama', 'anim--hero') + '</div>' +
      '<div class="facts">' + H.facts.map(function (f) { return '<div class="fact"><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' +
      '</section>' +
      '<div class="home-grid">' +
      '<section class="sec read"><h2>Роман не туралы?</h2>' + H.about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<p><a href="#shygarma">Шығарма туралы толығырақ →</a></p></section>' +
      '<section class="sec"><h2>Демежанның жолы</h2><ol class="path">' + H.path.map(function (s) {
        return '<li><b>' + esc(s[0]) + '</b><a href="' + partLink(s[2]) + '">' + esc(s[1]) + '<small>' + partName(s[2]) + '</small></a></li>';
      }).join('') + '</ol></section>' +
      '</div>' +
      '<section class="sec"><h2>Бөлімдер</h2><div class="cards cards--2">' + partCards() + '</div></section>' +
      '<section class="sec"><h2>Сайтта не бар?</h2><div class="cards cards--3">' + D.sections.map(function (s) {
        return '<a class="card" href="#' + s[0] + '"><p class="card__k">' + esc(s[2]) + '</p><h3>' + esc(s[1]) + '</h3><p>' + esc(s[3]) + '</p></a>';
      }).join('') + '</div></section>' +
      '<section class="sec read"><h2>Талқыға бір сұрақ</h2><blockquote class="quoteday p' + deb.part + '"><p>' + esc(deb.q) + '</p>' +
      '<a class="card__go" href="#talqy/d' + di + '">Дәлелдерді көру →</a></blockquote></section>' +
      '<section class="sec surveycard"><div class="surveycard__text"><p class="kicker">Ұстаздарға</p><h2>Сайт туралы пікіріңізді жазыңыз</h2>' +
      '<p>Роман мен сайт туралы 15 қысқа сұрақ, 3–4 минут. Аты-жөні сұралмайды. Телефон камерасымен QR кодты сканерлеңіз немесе батырманы басыңыз.</p>' +
      '<div class="row"><a class="btn" href="pikir/">Сауалнаманы ашу</a><a class="btn btn--ghost surveycard__big" href="pikir/qr.html">QR кодты үлкейту</a></div></d<p class="surveycard__res"><a href="pikir/natizhe.html">Нәтижелер панелі →</a> <small>құпия сөзбен кіріледі</small></p></div>' +
      '<a class="surveycard__qr" href="pikir/qr.html" aria-label="QR кодты үлкен экранда ашу">' + SURVEY_QR + '<span class="seal" aria-hidden="true">Т</span></a></section>';
  }

  function partCards() {
    return D.parts.map(function (p) {
      return '<a class="card partcard p' + p.n + '" href="#bolim-' + p.n + '"><p class="card__k">' + ROMAN[p.n] + ' бөлім · ' + esc(p.era) + '</p>' +
        '<h3>«' + esc(p.name) + '»</h3><p>' + esc(p.teaser) + '</p><span class="card__go">' + p.pages[0] + '–' + p.pages[1] + '-беттер →</span></a>';
    }).join('') +
      '<a class="card partcard p5" href="#epilog"><p class="card__k">Эпилог · бес-алты жылдан кейін</p><h3>Эпилог</h3><p>' +
      esc(D.epilogue.teaser) + '</p><span class="card__go">' + D.epilogue.pages[0] + '–' + D.epilogue.pages[1] + '-беттер →</span></a>';
  }

  function partsPage() {
    return '<p class="kicker">Роман құрылымы</p><h1>Бөлімдер мен оқиғалар</h1>' +
      '<p class="lead">Роман төрт бөлімнен тұрады, әр бөлімде он тарау; соңында эпилог. Әр бөлімнің қысқаша мазмұны, басты оқиғалары, тараулары мен кейіпкерлері.</p>' +
      '<div class="cards cards--2" style="margin-top:18px">' + partCards() + '</div>';
  }

  function themeItem(t) {
    var i = t.indexOf(':');
    return i > 0 && i < 90 ? '<li><b>' + esc(t.slice(0, i)) + '.</b> ' + esc(t.slice(i + 1).trim()) + '</li>' : '<li>' + esc(t) + '</li>';
  }

  function partPage(n) {
    var p = D.parts[n - 1];
    var prev = n > 1 ? '<a href="#bolim-' + (n - 1) + '"><small>← Алдыңғы</small><b>' + ROMAN[n - 1] + '. «' + esc(D.parts[n - 2].name) + '»</b></a>' : '<span></span>';
    var next = n < 4 ? '<a class="next" href="#bolim-' + (n + 1) + '"><small>Келесі →</small><b>' + ROMAN[n + 1] + '. «' + esc(D.parts[n].name) + '»</b></a>'
      : '<a class="next" href="#epilog"><small>Келесі →</small><b>Эпилог</b></a>';
    return '<div class="p' + n + '">' +
      '<nav class="crumbs" aria-label="Жол"><a href="#bolimder">Бөлімдер</a><span>›</span><span>' + ROMAN[n] + ' бөлім</span></nav>' +
      '<header class="band"><p class="band__k">' + ROMAN[n] + ' бөлім</p><h1>«' + esc(p.name) + '»</h1>' +
      '<div class="band__meta"><span>' + p.pages[0] + '–' + p.pages[1] + '-беттер</span><span>' + esc(p.era) + '</span><span>10 тарау</span></div></header>' +
      '<div class="two"><div>' +
      '<section class="sec read"><h2>Қысқаша мазмұны</h2><p>' + esc(p.summary) + '</p><p class="note"><b>Уақыты.</b> ' + esc(p.time) + '</p>' + (n === 1 ? anim('pillar') : n === 3 ? anim('canal') : '') + '</section>' +
      '<section class="sec" id="events"><h2>Басты оқиғалар</h2><ol class="timeline">' + p.events.map(function (e, i) {
        return '<li id="e' + i + '">' + (e.when ? '<span class="when">' + esc(e.when) + '</span>' : '') + '<h3>' + esc(e.title) + '</h3><p>' + esc(e.text) + ' ' + pages(e.pages) + '</p></li>';
      }).join('') + '</ol></section>' +
      '<section class="sec" id="chapters"><h2>Тараулар</h2>' + p.chapters.map(function (c, i) {
        return '<details class="acc" id="ch' + i + '"><summary><span class="rn">' + c.n + '</span>' + esc(c.label) +
          '<small>' + c.pages[0] + '–' + c.pages[1] + '-беттер</small></summary><div class="acc__b"><p>' + esc(c.summary) + '</p><ul>' +
          c.events.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
      }).join('') + '</section>' +
      '</div><aside class="side">' +
      '<section class="card"><h3>Тақырыптары</h3><ul class="themes">' + p.themes.map(themeItem).join('') + '</ul></section>' +
      '<section class="card"><h3>Бөлімдегі кейіпкерлер</h3><ul class="clist">' + p.chars.map(function (id) {
        return '<li><a href="#k-' + id + '">' + esc(CH[id].name) + '</a></li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><h3>Талқы мен тест</h3><p>Осы бөлім бойынша пікірталас сұрақтары мен 8 сұрақтық тест.</p><div class="row">' +
      '<a class="btn btn--ghost" href="#talqy/p' + n + '">Талқы</a><a class="btn btn--ghost" href="#test/p' + n + '">Тест</a></div></section>' +
      '</aside></div>' +
      '<nav class="pager" aria-label="Бөлімдер">' + prev + next + '</nav></div>';
  }

  function epiloguePage() {
    var e = D.epilogue;
    return '<div class="p5">' +
      '<nav class="crumbs" aria-label="Жол"><a href="#bolimder">Бөлімдер</a><span>›</span><span>Эпилог</span></nav>' +
      '<header class="band"><p class="band__k">Эпилог</p><h1>Бес-алты жылдан кейін</h1>' +
      '<div class="band__meta"><span>' + e.pages[0] + '–' + e.pages[1] + '-беттер</span><span>Цин әулеті құлағаннан кейін</span></div></header>' +
      '<section class="sec read"><h2>Қысқаша мазмұны</h2><p>' + esc(e.summary) + '</p></section>' +
      '<section class="sec read"><h2>Оқиғалар</h2><ol class="timeline">' + e.events.map(function (x) { return '<li><p>' + esc(x) + '</p></li>'; }).join('') + '</ol></section>' +
      '<section class="sec"><h2>Кейіпкерлердің тағдыры</h2><div class="cards cards--2">' + e.fates.map(function (f) {
        var t = f.id ? '<a href="#k-' + f.id + '">' + esc(f.name) + '</a>' : esc(f.name);
        return '<article class="card"><h3>' + t + '</h3><p>' + esc(f.fate) + '</p></article>';
      }).join('') + '</div></section>' +
      '<nav class="pager" aria-label="Бөлімдер"><a href="#bolim-4"><small>← Алдыңғы</small><b>IV. «' + esc(D.parts[3].name) + '»</b></a><a class="next" href="#talqy"><small>Ары қарай →</small><b>Талқылау клубы</b></a></nav></div>';
  }

  /* ---- characters ---- */
  function pdots(c) {
    return '<span class="pcard__parts">' + Object.keys(c.parts).map(function (k) { return '<span class="pdot p' + k + '">' + ROMAN[k] + '</span>'; }).join('') + '</span>';
  }

  /* ---- character map: carved figures, ties, a card for the chosen one ---- */
  var MAP = window.TDMAP || null;
  function fig(id) { return 'assets/figs/' + id + '.jpg'; }
  var TIE = { fam: ['Туыс', '#e6bf62', ''], fr: ['Дос, ұстаз', '#8fc08a', ''], foe: ['Қас, бәсекелес', '#d85a48', '14 10'], job: ['Қызмет, бағыну', '#9fb3c8', '4 8'], meet: ['Кездесу', '#b9a88e', '2 7'] };
  var GCOL = { otbasy: '#d39a5c', tortuyl: '#d8c38a', korshi: '#8fb58a', ulyq: '#c4574a', qala: '#6f97c4', tarih: '#a58bc4' };
  var mapSel = 'demezhan', mapOn = { fam: 1, fr: 1, foe: 1, job: 1, meet: 1 };
  function charMap() {
    if (!MAP) return '';
    var P = MAP.pos;
    return '<section class="cmap" aria-label="Кейіпкерлер картасы"><h2>Кейіпкерлер картасы</h2>' +
      '<p class="cmap__hint">Кейіпкерді басыңыз: басқалары күңгірттеніп, оның байланыстары мен қысқаша сипаттамасы шығады. Шеңбер түсі — топ, сызық түсі — байланыс түрі.</p>' +
      '<div class="cmap__bar" role="group" aria-label="Байланыс түрлері">' + Object.keys(TIE).map(function (k) {
        return '<button class="chip" data-tie="' + k + '" aria-pressed="true"><i style="border-top:3px ' + (TIE[k][2] ? 'dashed' : 'solid') + ' ' + TIE[k][1] + '"></i>' + TIE[k][0] + '</button>';
      }).join('') + '</div>' +
      '<div class="cmap__bar cmap__legend">' + D.groups.map(function (g) { return '<span><i style="border-color:' + GCOL[g.id] + '"></i>' + esc(g.name) + '</span>'; }).join('') + '</div>' +
      '<div class="cmap__wrap"><div class="cmap__map" id="cmap"><div class="cmap__zoom"><button class="chip" data-zoom="-1" aria-label="Кішірейту">−</button><button class="chip" data-zoom="1" aria-label="Үлкейту">+</button></div><div class="cmap__scroll" id="cmapscroll"><div class="cmap__stage" id="cmapstage"><svg viewBox="0 0 2080 1690" aria-hidden="true">' +
      MAP.ties.map(function (e, i) {
        var a = P[e[0]], b = P[e[1]];
        return '<line data-i="' + i + '" x1="' + a[0] * 20.8 + '" y1="' + a[1] * 16.9 + '" x2="' + b[0] * 20.8 + '" y2="' + b[1] * 16.9 + '" stroke="' + TIE[e[2]][1] + '" stroke-dasharray="' + TIE[e[2]][2] + '"/>';
      }).join('') + '</svg>' +
      D.chars.map(function (c) {
        var p = P[c.id]; if (!p) return '';
        return '<button class="cnode' + (c.id === 'demezhan' ? ' big' : '') + '" data-node="' + c.id + '" style="left:' + p[0] + '%;top:' + p[1] + '%;--ring:' + GCOL[c.group] + '"><img src="' + fig(c.id) + '" alt="" loading="lazy"><b>' + esc(c.name) + '</b></button>';
      }).join('') + '</div></div></div><aside class="cmap__card" id="cmapcard" aria-live="polite"></aside></div></section>';
  }
  var mapZ = 1, ZS = [.5, .65, .8, 1, 1.25], mapDrag = 0;
  function mapCenter(id, zoomOnly) {
    var sc = document.getElementById('cmapscroll'), st = document.getElementById('cmapstage'); if (!sc) return;
    var cx = (sc.scrollLeft + sc.clientWidth / 2) / (2080 * mapZ), cy = (sc.scrollTop + sc.clientHeight / 2) / (1690 * mapZ);
    if (!zoomOnly) { var p = MAP.pos[id]; cx = p[0] / 100; cy = p[1] / 100; }
    st.style.zoom = mapZ;
    sc.scrollLeft = cx * 2080 * mapZ - sc.clientWidth / 2; sc.scrollTop = cy * 1690 * mapZ - sc.clientHeight / 2;
  }
  var mapP = null;
  window.addEventListener('pointermove', function (e) {
    if (!mapP) return; var dx = e.clientX - mapP.x, dy = e.clientY - mapP.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) { mapDrag = 1; mapP.sc.classList.add('drag'); }
    if (mapDrag) { mapP.sc.scrollLeft = mapP.l - dx; mapP.sc.scrollTop = mapP.t - dy; e.preventDefault(); }
  });
  window.addEventListener('pointerup', function () { if (!mapP) return; mapP.sc.classList.remove('drag'); mapP = null; setTimeout(function () { mapDrag = 0; }, 0); });
  function mapPan() {
    var sc = document.getElementById('cmapscroll'); if (!sc) return;
    sc.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; mapDrag = 0; mapP = { sc: sc, x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop }; });
    sc.addEventListener('dragstart', function (e) { e.preventDefault(); });
    mapCenter(mapSel);
  }
  function mapTies(id) { return MAP.ties.filter(function (e) { return (e[0] === id || e[1] === id) && mapOn[e[2]]; }); }
  function mapDraw() {
    var box = document.getElementById('cmap'); if (!box) return;
    var t = mapTies(mapSel), near = {}; near[mapSel] = 1;
    t.forEach(function (e) { near[e[0]] = 1; near[e[1]] = 1; });
    box.querySelectorAll('line').forEach(function (l) {
      var e = MAP.ties[+l.getAttribute('data-i')];
      l.style.display = mapOn[e[2]] ? '' : 'none';
      l.classList.toggle('dim', !(e[0] === mapSel || e[1] === mapSel));
    });
    box.querySelectorAll('.cnode').forEach(function (n) {
      var id = n.getAttribute('data-node');
      n.classList.toggle('dim', !near[id]); n.classList.toggle('sel', id === mapSel);
      n.setAttribute('aria-pressed', id === mapSel);
    });
    var c = CH[mapSel], g = GROUP[c.group];
    document.getElementById('cmapcard').innerHTML = '<img src="' + fig(c.id) + '" alt="" class="cmap__fig"><h3>' + esc(c.name) + '</h3>' +
      '<span class="cmap__grp" style="background:' + GCOL[c.group] + '">' + esc(g.name) + '</span><p>' + esc(c.short) + '</p>' +
      (c.first < 9999 ? '<p class="cmap__pg">Алғаш көрінуі: ' + c.first + '-бет</p>' : '') +
      '<a class="btn" href="#k-' + c.id + '">Толығырақ</a>' +
      '<ul>' + (t.map(function (e) {
        var o = CH[e[0] === mapSel ? e[1] : e[0]];
        return '<li><a href="#k-' + o.id + '">' + esc(o.name) + '</a><span style="color:' + TIE[e[2]][1] + '">' + TIE[e[2]][0] + '</span>' + esc(e[3]) + '</li>';
      }).join('') || '<li>Байланыс жоқ</li>') + '</ul>';
  }
  function charsPage(sub) {
    var active = GROUP[sub] ? sub : 'all';
    return '<p class="kicker">Романдағы адамдар</p><h1>Кейіпкерлер</h1>' +
      '<p class="lead">' + esc(D.charsIntro) + '</p>' +
      charMap() +
      '<div class="field" role="search" style="margin:16px 0 12px">' + icon('search') +
      '<input id="cq" type="search" placeholder="Кейіпкерді іздеу" aria-label="Кейіпкер іздеу" autocomplete="off"></div>' +
      '<div class="subnav" role="toolbar" aria-label="Топтар"><button class="chip" data-g="all" aria-pressed="' + (active === 'all') + '">Барлығы</button>' +
      D.groups.map(function (g) { return '<button class="chip" data-g="' + g.id + '" aria-pressed="' + (active === g.id) + '">' + esc(g.name) + '</button>'; }).join('') + '</div>' +
      '<div class="groups" id="groups">' + D.groups.map(function (g) {
        var list = D.chars.filter(function (c) { return c.group === g.id; });
        return '<section class="grp" data-grp="' + g.id + '"' + (active !== 'all' && active !== g.id ? ' hidden' : '') + '>' +
          '<div class="ghead"><h2>' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p></div><div class="pgrid">' + list.map(function (c) {
            return '<a class="pcard pcard--pic" href="#k-' + c.id + '" data-s="' + esc(c.s) + '"><img class="pcard__pic" src="' + fig(c.id) + '" alt="" loading="lazy" width="64" height="64"><span class="pcard__body"><span class="pcard__top"><span class="pcard__name">' + esc(c.name) + '</span>' +
              (c.hist ? '<span class="badge">Тарихи тұлға</span>' : '') + '</span><span class="pcard__role">' + esc(c.short) + '</span>' + pdots(c) + '</span></a>';
          }).join('') + '</div></section>';
      }).join('') + '</div><p class="empty" id="cempty" hidden>Ештеңе табылмады.</p>' +
      '<p class="note" style="margin-top:22px"><span class="badge">Тарихи тұлға</span> — ' + esc(D.histNote) + '</p>';
  }

  function linkRelation(r) {
    // link a relation that starts with a known character name (e.g. «Бибінің күйеуі»)
    for (var i = 0; i < D.namesByLen.length; i++) {
      var n = D.namesByLen[i];
      if (r.indexOf(n[0]) === 0 && n[1] !== currentChar) return '<a href="#k-' + n[1] + '">' + esc(n[0]) + '</a>' + esc(r.slice(n[0].length));
    }
    return esc(r);
  }
  var currentChar = null;
  function charPage(id) {
    var c = CH[id];
    if (!c) return null;
    currentChar = id;
    var g = GROUP[c.group];
    var keys = Object.keys(c.parts);
    var same = D.chars.filter(function (x) { return x.group === c.group && x.id !== id; });
    var idx = D.chars.indexOf(c);
    var prev = D.chars[idx - 1], next = D.chars[idx + 1];
    var html = '<nav class="crumbs" aria-label="Жол"><a href="#keyipkerler">Кейіпкерлер</a><span>›</span><a href="#keyipkerler/' + g.id + '">' + esc(g.name) + '</a></nav>' +
      '<div class="two"><article>' +
      '<p class="kicker">' + esc(g.name) + '</p><div class="khead"><img class="kfig" src="' + fig(c.id) + '" alt="' + esc(c.name) + ': ойылған мүсін" width="120" height="120"><h1>' + esc(c.name) + '</h1></div>' +
      (c.hist ? '<p><span class="badge">Тарихи тұлға</span></p>' : '') +
      '<dl class="meta">' +
      (c.aliases.length ? '<dt>Басқа атаулары</dt><dd>' + c.aliases.map(esc).join(', ') + '</dd>' : '') +
      (c.clan ? '<dt>Тегі, руы</dt><dd>' + esc(c.clan) + '</dd>' : '') +
      (c.positions.length ? '<dt>Лауазымы</dt><dd>' + c.positions.map(esc).join(' → ') + '</dd>' : '') +
      '<dt>Бөлімдер</dt><dd>' + keys.map(function (k) { return '<a href="#bolim-' + k + '">' + ROMAN[k] + '</a>'; }).join(', ') + (c.first < 9999 ? ' · алғаш ' + c.first + '-бетте' : '') + '</dd>' +
      '</dl>' +
      (c.portrait ? '<p class="portrait">' + esc(c.portrait) + '</p>' : '') +
      '<section class="sec"><h2>Бөлім бойынша</h2>' + keys.map(function (k) {
        var p = c.parts[k];
        return '<div class="arc p' + k + '"><h3><a href="#bolim-' + k + '">' + ROMAN[k] + ' бөлім · «' + esc(D.parts[k - 1].name) + '»</a></h3>' +
          (p.role ? '<p><i>' + esc(p.role) + '</i></p>' : '') + (p.actions ? '<p>' + esc(p.actions) + '</p>' : '') +
          (p.end ? '<p class="end"><b>Бөлім соңында</b>' + esc(p.end) + '</p>' : '') + '</div>';
      }).join('') + '</section>' +
      (c.quotes.length ? '<section class="sec"><h2>Романнан үзінді</h2>' + c.quotes.map(function (q) {
        return '<blockquote class="q"><p>«' + esc(q.t) + '»</p><footer>' + ROMAN[q.part] + ' бөлім, ' + q.p + '-бет</footer></blockquote>';
      }).join('') + '</section>' : '') +
      '</article><aside class="side">' +
      (c.traits.length ? '<section class="card"><h3>Мінезі</h3><ul class="traits">' + c.traits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' : '') +
      (c.relations.length ? '<section class="card"><h3>Байланыстары</h3><ul>' + c.relations.map(function (r) { return '<li>' + linkRelation(r) + '</li>'; }).join('') + '</ul></section>' : '') +
      (same.length ? '<section class="card"><h3>' + esc(g.name) + '</h3><ul class="clist">' + same.map(function (x) {
        return '<li><a href="#k-' + x.id + '">' + esc(x.name) + '</a></li>';
      }).join('') + '</ul></section>' : '') +
      '</aside></div>' +
      '<nav class="pager" aria-label="Кейіпкерлер">' +
      (prev ? '<a href="#k-' + prev.id + '"><small>← Алдыңғы</small><b>' + esc(prev.name) + '</b></a>' : '<span></span>') +
      (next ? '<a class="next" href="#k-' + next.id + '"><small>Келесі →</small><b>' + esc(next.name) + '</b></a>' : '<span></span>') + '</nav>';
    return html;
  }

  /* ---- static pages ---- */
  function aboutPage() {
    return '<div class="read"><p class="kicker">Шығарма туралы</p><h1>«Тағдыр» романы</h1>' +
      '<dl class="meta">' + D.about.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' +
      D.about.html + '</div>';
  }
  function authorPage() {
    var A = D.author;
    return '<div class="read"><p class="kicker">Автор</p><h1>Қабдеш Жұмаділов</h1>' +
      '<p class="lead">1936–2021. Жазушы, Қазақстанның халық жазушысы, Абай атындағы мемлекеттік сыйлықтың иегері.</p>' + A.html +
      '<section class="sec"><h2>Шығармалары</h2><div class="tablewrap"><table class="t"><thead><tr><th>Жылы</th><th>Шығарма</th><th>Түрі</th></tr></thead><tbody>' +
      A.works.map(function (w) { return '<tr><td>' + (esc(w[0]) || '—') + '</td><td><b>' + esc(w[1]) + '</b></td><td>' + esc(w[2]) + '</td></tr>'; }).join('') +
      '</tbody></table></div></section>' +
      '<section class="sec"><h2>Марапаттары</h2><ul>' + A.awards.map(function (a) { return '<li>' + (a[0] ? '<b>' + esc(a[0]) + '</b> — ' : '') + esc(a[1]) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="sec"><h2>Дереккөздер</h2><ul class="note">' + D.sources.slice(0, 3).map(function (s) {
        return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a></li>';
      }).join('') + '<li>«Тағдыр» романының түсініктері (593–595-б.), жазған Арман Жұмаділов</li></ul></section></div>';
  }
  function historyPage() {
    return '<p class="kicker">Тарих пен өлке</p><h1>Тарбағатай, шекара және Цин билігі</h1>' +
      '<p class="lead">' + D.history.intro + '</p>' +
      '<nav class="subnav" aria-label="Тараулар">' + D.history.nav.map(function (n) { return '<a class="chip" href="' + n[0] + '">' + esc(n[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="read">' + histAnims(D.history.html) + '</div>' +
      '<section class="sec read"><h2>Дереккөздер</h2><ul class="note">' + D.sources.slice(3).map(function (s) {
        return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a></li>';
      }).join('') + '<li>Қабдеш Жұмаділов. «Тағдыр» (бет нөмірлері мәтінде)</li>' +
      '<li>Анимациялар үшін: А. Путинцевтің 1811 жылғы Шәуешек сипаттамасы; А. Ходжаев. «Цинская империя, Джунгария и Восточный Туркестан», М., 1979 (1865 жылғы қоршау); жер бедері: SRTM (AWS Terrain Tiles); шекара, көл, өзен: Natural Earth. Анимациялар Blender бағдарламасында жасалды.</li></ul></section>';
  }
  function mapPage() {
    var M = D.map;
    return '<p class="kicker">Карта</p><h1>Роман өлкесі</h1><p class="lead">' + esc(M.intro) + '</p>' +
      anim('borders') +
      '<figure class="map" role="group" aria-label="Тарбағатай өңірінің сызба картасы">' + M.svg + '</figure>' +
      '<p class="legend"><span><i></i>1881–1884 жылдардағы шекара (шамамен)</span><span><i class="c"></i>қала, бекініс</span><span><i class="w"></i>көл</span><span><i class="m"></i>тау жотасы</span></p>' +
      '<section class="sec"><h2>Романдағы сандар</h2><div class="nums">' + M.numbers.map(function (n) {
        return '<div class="num"><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span><small>' + esc(n[2]) + ' · ' + n[3] + '-б.</small></div>';
      }).join('') + '</div></section>' +
      '<section class="sec plist"><h2>Романдағы жерлер</h2><p class="note">' + D.places.length + ' атау. Әр жердің романда қалай суреттелетіні — бөлім бойынша.</p>' +
      D.places.map(function (p, i) {
        return '<details class="acc" id="pl' + i + '"><summary>' + esc(p.name) + (p.alt.length ? '<small>' + p.alt.map(esc).join(' · ') + '</small>' : '') +
          '<small>' + p.items.map(function (x) { return ROMAN[x.part]; }).filter(function (v, j, s) { return s.indexOf(v) === j; }).join(', ') + ' бөлім</small></summary><div class="acc__b">' +
          p.items.map(function (x) { return '<p class="pi"><b>' + ROMAN[x.part] + '.</b> ' + esc(x.what) + ' ' + pages(x.pages) + '</p>'; }).join('') + '</div></details>';
      }).join('') + '</section>';
  }

  /* ---- debates ---- */
  function debatesPage(sub) {
    var pf = /^p[1-4]$/.test(sub || '') ? +sub[1] : 0;
    return '<p class="kicker">Оқырмандар клубы</p><h1>Талқылау клубы</h1><p class="lead">' + esc(D.talqy.intro) + '</p>' +
      '<details class="acc" style="max-width:var(--read);margin:14px 0 18px"><summary>Талқылауды қалай өткізуге болады?</summary><div class="acc__b"><ol class="howto">' +
      D.talqy.howto.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ol></div></details>' +
      '<div class="subnav" role="toolbar" aria-label="Бөлімдер бойынша сүзгі"><button class="chip" data-dp="0" aria-pressed="' + (pf === 0) + '">Барлығы</button>' +
      [1, 2, 3, 4].map(function (n) { return '<button class="chip" data-dp="' + n + '" aria-pressed="' + (pf === n) + '">' + ROMAN[n] + ' бөлім</button>'; }).join('') + '</div>' +
      '<div class="read" id="debs">' + D.debates.map(function (d, i) {
        return '<article class="deb p' + d.part + '" id="d' + i + '" data-part="' + d.part + '"' + (pf && pf !== d.part ? ' hidden' : '') + '>' +
          '<p class="deb__k">' + ROMAN[d.part] + ' бөлім · ' + pages(d.pages) + '</p><h3>' + esc(d.q) + '</h3>' +
          '<details><summary>Дәлелдерді ашу</summary><div class="args"><div class="y"><h4>Иә</h4><ul>' +
          d.yes.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div><div class="n"><h4>Жоқ</h4><ul>' +
          d.no.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div></div></details></article>';
      }).join('') + '</div>';
  }

  /* ---- glossary ---- */
  function glossaryPage() {
    var html = '', last = '';
    D.terms.forEach(function (t, i) {
      var L = t.t.replace(/^[«"]/, '').charAt(0).toUpperCase();
      if (L !== last) { html += (last ? '</dl>' : '') + '<h2 class="gl__letter" data-l="' + L + '">' + L + '</h2><dl class="gl">'; last = L; }
      html += '<div class="gl__item" id="t' + i + '" data-s="' + esc((t.t + ' ' + t.alt.join(' ') + ' ' + t.m).toLowerCase()) + '"><dt>' + esc(t.t) +
        (t.alt.length ? '<small>' + t.alt.map(esc).join(', ') + '</small>' : '') + '</dt><dd>' + esc(t.m) + ' ' + pages(t.pages) + '</dd></div>';
    });
    return '<p class="kicker">Сөздік</p><h1>Тарихи атаулар мен сөздер</h1><p class="lead">' + esc(D.sozdikIntro) + '</p>' +
      '<div class="field" role="search" style="margin:16px 0 6px">' + icon('search') +
      '<input id="gq" type="search" placeholder="Сөзді іздеу" aria-label="Сөздіктен іздеу" autocomplete="off"></div>' +
      '<div class="read" id="gl">' + html + '</dl></div><p class="empty" id="gempty" hidden>Ештеңе табылмады.</p>';
  }

  /* ---- quiz ---- */
  var Q = null;
  function quizStart(kind) {
    var pool = D.quiz.map(function (q, i) { return i; });
    if (/^p[1-4]$/.test(kind)) pool = pool.filter(function (i) { return D.quiz[i].part === +kind[1]; });
    pool = shuffle(pool);
    if (kind === 'mix') pool = pool.slice(0, 10);
    Q = { kind: kind, items: pool, i: 0, score: 0, wrong: [], answered: false, opts: null };
  }
  function quizLabel(kind) { return kind === 'mix' ? 'Аралас тест' : kind === 'all' ? 'Толық тест' : ROMAN[+kind[1]] + ' бөлім бойынша тест'; }
  function quizPage(sub) {
    if (/^(p[1-4]|mix|all)$/.test(sub || '')) { quizStart(sub); return quizView(); }
    Q = null;
    return '<div class="quiz"><p class="kicker">Тест</p><h1>Роман бойынша тест</h1><p class="lead">' + esc(D.testIntro) + '</p>' +
      '<div class="cards" style="margin-top:16px">' +
      '<button class="card opt" data-q="mix"><b>Аралас 10 сұрақ</b><br><span class="note">Барлық бөлімнен кездейсоқ іріктелген</span></button>' +
      [1, 2, 3, 4].map(function (n) {
        return '<button class="card opt" data-q="p' + n + '"><b>' + ROMAN[n] + ' бөлім · «' + esc(D.parts[n - 1].name) + '»</b><br><span class="note">8 сұрақ</span></button>';
      }).join('') +
      '<button class="card opt" data-q="all"><b>Толық тест</b><br><span class="note">' + D.quiz.length + ' сұрақтың бәрі</span></button></div></div>';
  }
  function quizView() {
    if (Q.i >= Q.items.length) return quizEnd();
    var q = D.quiz[Q.items[Q.i]];
    Q.opts = shuffle([q.a].concat(q.wrong));
    Q.answered = false;
    var w = Math.round(Q.i / Q.items.length * 100);
    return '<div class="quiz"><p class="kicker">' + esc(quizLabel(Q.kind)) + '</p>' +
      '<div class="qmeta"><span>Сұрақ ' + (Q.i + 1) + ' / ' + Q.items.length + '</span><span>' + ROMAN[q.part] + ' бөлім</span></div>' +
      '<div class="qbar" aria-hidden="true"><i style="--w:' + w + '%"></i></div>' +
      '<h1 class="qq">' + esc(q.q) + '</h1><div class="opts" role="group" aria-label="Жауап нұсқалары">' + Q.opts.map(function (o, i) {
        return '<button class="opt" data-a="' + i + '">' + esc(o) + '</button>';
      }).join('') + '</div><p class="qfb" id="qfb" aria-live="polite"></p>' +
      '<div class="row"><button class="btn" id="qnext" data-qnext hidden>' + (Q.i + 1 < Q.items.length ? 'Келесі сұрақ' : 'Нәтижені көру') + '</button>' +
      '<a class="btn btn--ghost" href="#test">Тесттен шығу</a></div></div>';
  }
  function quizAnswer(btn) {
    if (!Q || Q.answered) return;
    Q.answered = true;
    var q = D.quiz[Q.items[Q.i]];
    var chosen = Q.opts[+btn.getAttribute('data-a')];
    var ok = chosen === q.a;
    if (ok) Q.score++; else Q.wrong.push({ q: q, chosen: chosen });
    main.querySelectorAll('.opts .opt').forEach(function (b) {
      b.disabled = true;
      var v = Q.opts[+b.getAttribute('data-a')];
      if (v === q.a) b.classList.add('ok'); else if (b === btn) b.classList.add('bad');
    });
    document.getElementById('qfb').innerHTML = (ok ? '<b style="color:var(--yes)">Дұрыс!</b>' : '<b style="color:var(--no)">Қате.</b> Дұрыс жауабы: ' + esc(q.a) + '.') +
      (q.page ? ' Кітапта: ' + q.page + '-бет.' : '');
    var nb = document.getElementById('qnext');
    nb.hidden = false; nb.focus({ preventScroll: true });
  }
  function quizEnd() {
    var n = Q.items.length, s = Q.score, pct = s / n;
    var msg = pct === 1 ? 'Керемет! Роман жақсы есіңізде.' : pct >= .7 ? 'Жақсы нәтиже! Бірнеше жерін қайта қарап шығуға болады.'
      : pct >= .4 ? 'Жаман емес. Бөлімдердің мазмұнын тағы бір оқып шығыңыз.' : 'Бөлімдердің қысқаша мазмұнын оқып, қайта көріңіз.';
    return '<div class="quiz"><p class="kicker">' + esc(quizLabel(Q.kind)) + '</p><h1>Нәтиже</h1><p class="score">' + s + ' / ' + n + '</p><p class="lead">' + msg + '</p>' +
      '<div class="row"><button class="btn" data-q="' + Q.kind + '">Қайта бастау</button><a class="btn btn--ghost" href="#test">Басқа тест</a></div>' +
      (Q.wrong.length ? '<h2 style="margin-top:28px">Қате жауаптар</h2><ul class="review">' + Q.wrong.map(function (w) {
        return '<li><b>' + esc(w.q.q) + '</b>Сіздің жауабыңыз: ' + esc(w.chosen) + '<br>Дұрысы: <b style="display:inline">' + esc(w.q.a) + '</b>' +
          (w.q.page ? ' · <a href="#bolim-' + w.q.part + '">' + ROMAN[w.q.part] + ' бөлім</a>, ' + w.q.page + '-бет' : '') + '</li>';
      }).join('') + '</ul>' : '') + '</div>';
  }

  /* ------------------------------------------------------------------ search */
  var IDX = null;
  function buildIndex() {
    IDX = [];
    function add(type, title, text, href) { IDX.push({ type: type, title: title, text: text, href: href, s: (title + ' ' + text).toLowerCase() }); }
    D.chars.forEach(function (c) { add('Кейіпкер', c.name, c.aliases.join(', ') + (c.aliases.length ? ' · ' : '') + c.short, '#k-' + c.id); });
    D.terms.forEach(function (t, i) { add('Сөздік', t.t, t.m, '#sozdik/t' + i); });
    D.places.forEach(function (p, i) { add('Жер', p.name, p.items[0].what, '#karta/pl' + i); });
    D.parts.forEach(function (p) {
      p.events.forEach(function (e, i) { add(ROMAN[p.n] + ' бөлім · оқиға', e.title, e.text, '#bolim-' + p.n + '/e' + i); });
      p.chapters.forEach(function (c, i) { add(ROMAN[p.n] + ' бөлім · ' + c.n + ' тарау', c.label, c.summary, '#bolim-' + p.n + '/ch' + i); });
    });
    D.debates.forEach(function (d, i) { add('Талқы', d.q, '', '#talqy/d' + i); });
    D.extraIndex.forEach(function (x) { add(x[0], x[1], x[2], x[3]); });
  }
  function runSearch(q) {
    var box = document.getElementById('sr');
    q = q.trim().toLowerCase();
    if (q.length < 2) { box.innerHTML = '<p class="search__hint">Кемінде екі әріп жазыңыз: кейіпкер, сөз, жер атауы немесе оқиға.</p>'; return; }
    if (!IDX) buildIndex();
    var words = q.split(/\s+/);
    var hits = IDX.filter(function (x) { return words.every(function (w) { return x.s.indexOf(w) !== -1; }); });
    hits.sort(function (a, b) { return (b.title.toLowerCase().indexOf(q) === 0) - (a.title.toLowerCase().indexOf(q) === 0); });
    box.innerHTML = hits.length ? hits.slice(0, 40).map(function (x) {
      return '<a class="sres" href="' + x.href + '"><small>' + esc(x.type) + '</small><b>' + esc(x.title) + '</b>' + (x.text ? '<span>' + esc(x.text) + '</span>' : '') + '</a>';
    }).join('') + (hits.length > 40 ? '<p class="search__hint">Тағы ' + (hits.length - 40) + ' нәтиже бар — сұрауды нақтылаңыз.</p>' : '')
      : '<p class="search__hint">Ештеңе табылмады.</p>';
  }
  var lastFocus = null;
  function openLayer(id) {
    lastFocus = document.activeElement;
    var el = document.getElementById(id);
    el.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (id === 'search') { var inp = document.getElementById('sq'); inp.focus(); runSearch(inp.value); }
    else { var f = el.querySelector('a,button'); if (f) f.focus(); }
  }
  function closeLayers() {
    ['search', 'sheet'].forEach(function (id) { document.getElementById(id).hidden = true; });
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { } }
  }

  /* ------------------------------------------------------------------ router */
  var TITLES = { '': 'Басты бет', shygarma: 'Шығарма туралы', bolimder: 'Бөлімдер', epilog: 'Эпилог', keyipkerler: 'Кейіпкерлер', avtor: 'Автор',
    tarih: 'Тарих пен өлке', karta: 'Карта', talqy: 'Талқылау клубы', sozdik: 'Сөздік', test: 'Тест' };
  var NAVKEY = { epilog: 'bolimder' };
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    var parts = h.split('/');
    var r = parts[0], sub = parts[1] || '';
    var html = null, title = TITLES[r], navKey = NAVKEY[r] || r;
    var m;
    if (r === '') html = home();
    else if (r === 'shygarma') html = aboutPage();
    else if (r === 'bolimder') html = partsPage();
    else if ((m = /^bolim-([1-4])$/.exec(r))) { html = partPage(+m[1]); title = ROMAN[+m[1]] + ' бөлім · «' + D.parts[+m[1] - 1].name + '»'; navKey = 'bolimder'; }
    else if (r === 'epilog') html = epiloguePage();
    else if (r === 'keyipkerler') html = charsPage(sub);
    else if (r.indexOf('k-') === 0 && CH[r.slice(2)]) { html = charPage(r.slice(2)); title = CH[r.slice(2)].name; navKey = 'keyipkerler'; }
    else if (r === 'avtor') html = authorPage();
    else if (r === 'tarih') html = historyPage();
    else if (r === 'karta') html = mapPage();
    else if (r === 'talqy') html = debatesPage(sub);
    else if (r === 'sozdik') html = glossaryPage();
    else if (r === 'test') html = quizPage(sub);
    if (html == null) { html = home(); title = TITLES['']; navKey = ''; }
    closeLayers();
    main.innerHTML = html;
    initAnims();
    mapDraw(); mapPan();
    main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
    document.title = (r === '' ? '«Тағдыр» — Қабдеш Жұмаділов романы' : title + ' — «Тағдыр»');
    document.querySelectorAll('[data-r]').forEach(function (a) {
      if (a.getAttribute('data-r') === (navKey || 'home')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var moreOn = ['', 'bolimder', 'keyipkerler', 'talqy'].indexOf(navKey) === -1;
    var mb = document.getElementById('morebtn');
    if (mb) mb.classList.toggle('on', moreOn);
    scrollToSub(sub);
    try { main.focus({ preventScroll: true }); } catch (e) { }
  }
  function scrollToSub(sub) {
    var el = sub && /^[a-z0-9-]+$/i.test(sub) ? document.getElementById(sub) : null;
    if (!el) { window.scrollTo(0, 0); return; }
    if (el.tagName === 'DETAILS') el.open = true;
    var d = el.querySelector('details'); if (d && el.classList.contains('deb')) d.open = true;
    if (el.classList.contains('gl__item')) el.classList.add('hl');
    el.scrollIntoView({ block: 'start' });
  }

  /* ------------------------------------------------------------------ delegated events */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('a,button');
    if (!t) { if (e.target.classList && (e.target.id === 'sheet' || e.target.id === 'search')) closeLayers(); return; }
    if (t.hasAttribute('data-open-search')) { e.preventDefault(); openLayer('search'); return; }
    if (t.hasAttribute('data-open-sheet')) { e.preventDefault(); openLayer('sheet'); return; }
    if (t.hasAttribute('data-close')) { e.preventDefault(); closeLayers(); return; }
    if (t.hasAttribute('data-theme-toggle')) { toggleTheme(); return; }
    if (t.hasAttribute('data-q')) { quizStart(t.getAttribute('data-q')); main.innerHTML = quizView(); window.scrollTo(0, 0); return; }
    if (t.hasAttribute('data-a')) { quizAnswer(t); return; }
    if (t.hasAttribute('data-qnext')) { Q.i++; main.innerHTML = quizView(); window.scrollTo(0, 0); var f = main.querySelector('.opt'); if (f) f.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-g')) { filterGroup(t.getAttribute('data-g')); return; }
    if (t.hasAttribute('data-node')) { if (mapDrag) return; mapSel = t.getAttribute('data-node'); mapDraw(); return; }
    if (t.hasAttribute('data-zoom')) { var zi = ZS.indexOf(mapZ) + (+t.getAttribute('data-zoom')); if (zi >= 0 && zi < ZS.length) { mapZ = ZS[zi]; mapCenter(mapSel, 1); } return; }
    if (t.hasAttribute('data-tie')) { var k = t.getAttribute('data-tie'); mapOn[k] = !mapOn[k]; t.setAttribute('aria-pressed', !!mapOn[k]); mapDraw(); return; }
    if (t.hasAttribute('data-dp')) { filterDebates(+t.getAttribute('data-dp')); return; }
    if (t.tagName === 'A') {
      var href = t.getAttribute('href') || '';
      if (href.charAt(0) === '#' && href === location.hash) { e.preventDefault(); route(); }
      else if (href.charAt(0) === '#') closeLayers();
    }
  });
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'sq') runSearch(e.target.value);
    else if (id === 'cq') filterChars(e.target.value);
    else if (id === 'gq') filterGlossary(e.target.value);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLayers();
    else if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openLayer('search'); }
  });
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') { var f = t.closest('figure'); if (f) f.classList.add('fail'); }
  }, true);
  window.addEventListener('hashchange', route);

  function filterGroup(g) {
    main.querySelectorAll('[data-g]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g') === g)); });
    var inp = document.getElementById('cq'); if (inp) inp.value = '';
    main.querySelectorAll('.grp').forEach(function (s) { s.hidden = g !== 'all' && s.getAttribute('data-grp') !== g; s.querySelectorAll('.pcard').forEach(function (c) { c.hidden = false; }); });
    document.getElementById('cempty').hidden = true;
  }
  function filterChars(q) {
    q = q.trim().toLowerCase();
    var any = false;
    if (q) main.querySelectorAll('[data-g]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g') === 'all')); });
    main.querySelectorAll('.grp').forEach(function (s) {
      var vis = 0;
      s.querySelectorAll('.pcard').forEach(function (c) { var ok = !q || c.getAttribute('data-s').indexOf(q) !== -1; c.hidden = !ok; if (ok) vis++; });
      s.hidden = vis === 0; if (vis) any = true;
    });
    document.getElementById('cempty').hidden = any;
  }
  function filterGlossary(q) {
    q = q.trim().toLowerCase();
    var any = false;
    main.querySelectorAll('.gl__item').forEach(function (it) { var ok = !q || it.getAttribute('data-s').indexOf(q) !== -1; it.hidden = !ok; if (ok) any = true; it.classList.remove('hl'); });
    main.querySelectorAll('.gl').forEach(function (dl) {
      var vis = dl.querySelector('.gl__item:not([hidden])');
      dl.hidden = !vis; dl.previousElementSibling.hidden = !vis;
    });
    document.getElementById('gempty').hidden = any;
  }
  function filterDebates(n) {
    main.querySelectorAll('[data-dp]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-dp') === n)); });
    main.querySelectorAll('.deb').forEach(function (d) { d.hidden = n && +d.getAttribute('data-part') !== n; });
  }
  function toggleTheme() {
    var root = document.documentElement;
    var cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var nxt = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nxt);
    try { localStorage.setItem('tagdyr-theme', nxt); } catch (e) { }
    var m = document.querySelector('meta[name="theme-color"]:not([media])');
    if (m) m.setAttribute('content', nxt === 'dark' ? '#14120F' : '#F4EEE3');
  }

  route();
})();
