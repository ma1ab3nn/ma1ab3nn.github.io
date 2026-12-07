(function () {
  // Copy email buttons
  document.querySelectorAll('.copy-email').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var row = btn.closest('dd'), email = row.querySelector('.email'), out = row.querySelector('.copied');
      var done = function () { out.textContent = 'Copied'; setTimeout(function () { out.textContent = ''; }, 2000); };
      var fallback = function () { var r = document.createRange(); r.selectNodeContents(email); var s = getSelection(); s.removeAllRanges(); s.addRange(r); out.textContent = 'Selected, press Ctrl+C or ⌘C'; };
      try { navigator.clipboard.writeText(email.textContent.trim()).then(done, fallback); } catch (e) { fallback(); }
    });
  });

  // Preview only: show one "page" at a time, chosen by #hash.
  if (window.PREVIEW) {
    var views = document.querySelectorAll('.view'), keys = Array.prototype.map.call(views, function (v) { return v.dataset.view; });
    var show = function () {
      var k = (location.hash || '').slice(1);
      if (keys.indexOf(k) < 0) k = 'home';
      views.forEach(function (v) { v.hidden = v.dataset.view !== k; });
      document.querySelectorAll('nav a').forEach(function (a) { if (a.dataset.page === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      window.scrollTo(0, 0);
      observe();
    };
    window.addEventListener('hashchange', show);
    setTimeout(show, 0);
  }

  // Gentle fade-ins for content below the fold.
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('in'); t.addEventListener('animationend', function () { t.classList.remove('in'); t.classList.add('shown'); }, { once: true }); io.unobserve(t); } });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 }) : null;
  function observe() {
    if (!io) return;
    document.querySelectorAll('.impact .item, .p-card, .x-card, .quote, .principle, .role, .feature, .talks li, .community li, .band-head, .kicker').forEach(function (el) {
      if (el.classList.contains('in') || el.classList.contains('shown') || !el.offsetParent) return;
      if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el);
    });
  }
  observe();

  // Hero line: cycle through what Mala does.
  var word = document.querySelector('.rot-word');
  if (word && !reduce) {
    var phrases = ['builds teams that ship fast', 'makes AI practical', 'grows engineering leaders', 'rebuilds engagement', 'launches products at scale'], i = 0;
    setInterval(function () {
      if (document.hidden) return;
      word.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % phrases.length;
        word.textContent = phrases[i];
        word.classList.remove('out'); word.classList.add('pre');
        void word.offsetWidth;
        word.classList.remove('pre');
      }, 350);
    }, 2800);
  }

  // Impact numbers count up the first time they come into view.
  var counts = document.querySelectorAll('.count');
  if (counts.length && !reduce && 'IntersectionObserver' in window) {
    var run = function (el) {
      var to = parseFloat(el.dataset.to), from = parseFloat(el.dataset.from || '0'), dp = parseInt(el.dataset.dp || '0', 10), t0 = null, dur = 1400;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = (from + (to - from) * e).toFixed(dp);
        if (k < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dp);
      };
      el.textContent = from.toFixed(dp);
      requestAnimationFrame(step);
    };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { cio.observe(el); });
  }
})();
