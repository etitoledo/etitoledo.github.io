(function () {
  // השבשבת הקטנה בתפריט: מסתובבת בזמן גלילה, ממשיכה קצת ברוח ונעצרת
  var img = document.getElementById('spinImg'), bar = document.getElementById('spinBar'), btn = document.getElementById('spin');
  if (!img) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ang = 0, vel = 0, lastY = window.scrollY, running = false;
  function progress() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(100, Math.max(0, (scrollY / max) * 100)) : 0;
    bar.style.strokeDasharray = p.toFixed(1) + ' 100';
  }
  function tick() {
    ang += vel; vel *= 0.93;
    img.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)';
    if (Math.abs(vel) > 0.05) requestAnimationFrame(tick); else running = false;
  }
  window.addEventListener('scroll', function () {
    var y = window.scrollY, d = y - lastY; lastY = y;
    progress();
    if (reduce) return;
    vel = Math.max(-28, Math.min(28, vel + d * 0.12));
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  progress();
  btn.addEventListener('click', function () {
    btn.classList.remove('is-wind'); void btn.offsetWidth; btn.classList.add('is-wind');
    if (!reduce) { vel = -30; if (!running) { running = true; requestAnimationFrame(tick); } }
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

(function () {
  // ארבע התחנות. לכל כנף: טווח זווית (בכיוון השעון מלמעלה) ומקום לשם
  var ST = [
    { k: 'כח', t: 'להבין',     icon: 'i-bulb',       href: 'content.html', sub: 'תוכן וכלים', msg: 'בדרך לתוכן ולכלים', text: 'ידע מקצועי וכלים להורות, וגם ציורי ילדים שמספרים לנו מה קורה להם בפנים.', a0: -70, a1: 20,  lx: 588, ly: 262, mw: 190 },
    { k: 'כח', t: 'להתחזק',    icon: 'i-quote',      href: 'quotes.html', sub: 'משפטים לדרך', msg: 'בדרך למשפטים טובים לדרך', text: 'משפט טוב לדרך, השראה ומעגל השנה. רגע קטן של כח, בדיוק כשצריך אותו.',      a0: 20,  a1: 110, lx: 945, ly: 612, mw: 215 },
    { k: 'כח', t: 'להקשיב',    icon: 'i-headphones', href: '#podcast', sub: 'הפודקאסט', msg: 'בדרך לפודקאסט', text: 'הפודקאסט. לשמוע בדרך, במטבח או לפני השינה, ולחזור עם עוד כלי ביד.',     a0: 110, a1: 200, lx: 600, ly: 905, mw: 160 },
    { k: 'כח', t: 'לצמוח יחד', icon: 'i-users',      href: '#community', sub: 'סדנאות וקהילה', msg: 'בדרך לסדנאות ולקהילה', text: 'סדנאות, הדרכות וקהילה של אמהות. כי ביחד הרבה יותר קל.',               a0: 200, a1: 290, lx: 308, ly: 600, mw: 240 }
  ];
  var C = 600, NS = 'http://www.w3.org/2000/svg', IMG = 'assets/pinwheel-satin.webp';
  var wheel = document.getElementById('swWheel'), stage = document.getElementById('swStage');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wedge(a0, a1) {
    var pts = [C + ',' + C];
    for (var a = a0; a <= a1 + 0.01; a += 5) {
      var r = (a * Math.PI) / 180;
      pts.push((C + 720 * Math.sin(r)).toFixed(1) + ',' + (C - 720 * Math.cos(r)).toFixed(1));
    }
    return pts.join(' ');
  }

  var h = '<svg viewBox="0 0 1200 1200" aria-label="שבשבת תחנות הכח" role="group"><defs>';
  ST.forEach(function (s, i) { h += '<clipPath id="swW' + i + '"><polygon points="' + wedge(s.a0, s.a1) + '"/></clipPath>'; });
  h += '</defs><image class="sw__base" href="' + IMG + '" width="1200" height="1200"/>';
  ST.forEach(function (s, i) {
    h += '<g class="sw__blade" data-i="' + i + '" tabindex="0" role="button" aria-label="' + s.k + ' ' + s.t + '">' +
         '<image href="' + IMG + '" width="1200" height="1200" clip-path="url(#swW' + i + ')"/></g>';
  });
  ST.forEach(function (s, i) {
    h += '<g class="sw__lab" data-i="' + i + '"><g class="sw__fit"><text x="' + s.lx + '" y="' + (s.ly - 22) + '"><tspan class="k">' + s.k + '</tspan></text>' +
         '<text x="' + s.lx + '" y="' + (s.ly + 44) + '"><tspan class="t">' + s.t + '</tspan></text>' +
         '<text x="' + s.lx + '" y="' + (s.ly + 100) + '"><tspan class="s">' + s.sub + '</tspan></text></g></g>';
  });
  h += '</svg>';
  wheel.innerHTML = h;
  var blades = wheel.querySelectorAll('.sw__blade'), labs = wheel.querySelectorAll('.sw__lab');
  // כל כיתוב מוקטן בדיוק כך שייכנס לתוך הכנף שלו
  function fit() {
    // גודל אחיד לכל הכיתובים: לפי הכנף הצרה ביותר
    var k = 1, boxes = [];
    labs.forEach(function (g, i) {
      var f = g.querySelector('.sw__fit'); f.removeAttribute('transform');
      boxes[i] = f.getBBox(); k = Math.min(k, ST[i].mw / boxes[i].width);
    });
    labs.forEach(function (g, i) {
      var f = g.querySelector('.sw__fit'), s = ST[i], b = boxes[i], cy = b.y + b.height / 2;
      f.setAttribute('transform', 'translate(' + s.lx + ' ' + s.ly + ') scale(' + k.toFixed(3) + ') translate(' + (-s.lx) + ' ' + (-cy).toFixed(1) + ')');
    });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // תנועה: נכנסת בסיבוב איטי ונעצרת, ואז "נושמת" ברוח קלה
  var ang = reduce ? 0 : -300, tw = null, t0 = performance.now();
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function tween(to, ms) { tw = { from: ang, to: to, start: performance.now(), ms: ms }; }
  function paint() {
    wheel.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
    for (var i = 0; i < labs.length; i++) {
      labs[i].setAttribute('transform', 'rotate(' + (-ang).toFixed(2) + ' ' + ST[i].lx + ' ' + (ST[i].ly + 10) + ')');
    }
  }
  var sway = 0;
  function loop(now) {
    if (tw) {
      var p = Math.min(1, (now - tw.start) / tw.ms);
      ang = tw.from + (tw.to - tw.from) * ease(p);
      if (p >= 1) { tw = null; t0 = now; }
    } else if (!reduce && started) {
      sway = Math.min(1, (now - t0) / 1500);
      ang = 1.4 * sway * Math.sin((now - t0) / 1100);
    }
    paint();
    requestAnimationFrame(loop);
  }
  var started = reduce;
  paint();
  requestAnimationFrame(loop);
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); started = true; tween(0, 3400); }
    }, { threshold: 0.35 });
    io.observe(stage);
  } else { started = true; ang = 0; }

  // לחיצה על כנף: הילה זהובה נפתחת סביב השבשבת, ואז עוברים לתחנה
  var sw = document.getElementById('sw'), burst = document.getElementById('swBurst'), busy = false;
  function reset() {
    sw.classList.remove('is-crown');
    blades.forEach(function (b) { b.classList.remove('is-on'); });
    labs.forEach(function (b) { b.classList.remove('is-on'); });
    burst.querySelectorAll('.sw__spark').forEach(function (x) { x.remove(); });
    busy = false;
  }
  function go(href) {
    if (href.charAt(0) === '#') {
      var t = document.querySelector(href);
      if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(reset, 900);
    } else { window.location.href = href; }
  }
  function pick(i) {
    if (busy) return; busy = true;
    var s = ST[i];
    blades.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
    labs.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
    document.getElementById('swMsg').textContent = s.msg + '…';
    if (reduce) { go(s.href); return; }
    var w = stage.offsetWidth;
    for (var n = 0; n < 18; n++) {
      var sp = document.createElement('i'); sp.className = 'sw__spark';
      sp.style.setProperty('--a', (n * 20 + Math.random() * 12) + 'deg');
      sp.style.setProperty('--d', (-(w * (0.32 + Math.random() * 0.22))).toFixed(0) + 'px');
      sp.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
      burst.appendChild(sp);
    }
    void sw.offsetWidth; sw.classList.add('is-crown');
    started = true; tween(ang + 360, 1500);
    setTimeout(function () { go(s.href); }, 1800);
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) reset(); });
  blades.forEach(function (b) {
    b.addEventListener('click', function () { pick(+b.dataset.i); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+b.dataset.i); } });
  });
})();
