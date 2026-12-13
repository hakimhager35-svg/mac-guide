/* build 3 */
/* Mac / Guide — scroll choreography.
   GSAP + ScrollTrigger drive the page: sections rise in with depth, the card
   photos parallax, the prices sweep, the chapter readout follows the scroll.
   Everything here is additive: if GSAP is missing, or the visitor asked for
   reduced motion, the page is exactly the static page it was before. */
(function () {
  /* The hero: give the headline its own band so it never sits on the machine's
     own readout. Pure layout, so it applies with or without motion. */
  var HERO_CSS = '@media(min-width:741px){'
    + '.hero{max-width:520px!important;margin-inline:0!important;text-align:start!important;padding:clamp(40px,7svh,86px) 0 0 clamp(20px,4vw,56px)!important}'
    + '.hero .label{justify-content:flex-start!important}'
    + '.hero h1{font-size:clamp(34px,4.1vw,58px)!important;max-width:20ch!important;letter-spacing:-.05em!important;margin:10px 0 10px!important;line-height:1.02!important}'
    + '.hero p{margin:0!important;max-width:34ch!important;font-size:14px!important;line-height:1.55!important}'
    + '}'
    + '@media(max-width:740px){.hero{padding-top:clamp(54px,7.6svh,74px)!important}'
    + '.hero h1{font-size:clamp(30px,7.2vw,44px)!important;line-height:1.14!important;max-width:22ch!important}'
    + '.hero p{font-size:13px!important;max-width:26ch!important;line-height:1.45!important}'
    + '.keyhint{bottom:auto!important;top:calc(33% - 34px)!important}}';
  var st = document.createElement('style');
  st.id = 'hero-fit';
  st.textContent = HERO_CSS;
  document.head.appendChild(st);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.documentElement.classList.add('no-motion'); return; }

  function boot() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    var ST = window.ScrollTrigger;
    var $ = function (s, r) { return (r || document).querySelectorAll(s); };
    var $1 = function (s, r) { return (r || document).querySelector(s); };

    /* a thin progress line so the scroll reads as one scene */
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    /* section heads and copy: rise, then drift a little slower than the page */
    $('.bloc').forEach(function (sec) {
      var head = [$1('.label', sec), $1('h2', sec), $1('.lead', sec)].filter(Boolean);
      if (!head.length) return;
      gsap.from(head, {
        y: 42, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.08,
        scrollTrigger: { trigger: sec, start: 'top 82%', once: true }, immediateRender: false
      });
      gsap.to(head, {
        y: -22, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 35%', scrub: 0.6 }
      });
    });

    /* the model cards: staggered entrance, then a slow counter-parallax each */
    function cards() {
      var list = $('.model');
      if (!list.length) return;
      gsap.from(list, {
        y: 60, opacity: 0, scale: 0.965, duration: 0.8, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger: '#cards', start: 'top 80%', once: true }, immediateRender: false
      });
      list.forEach(function (card, i) {
        var img = $1('.tile-photo img', card);
        if (img) {
          gsap.fromTo(img, { yPercent: 8, scale: 1.04 }, {
            yPercent: -8, scale: 1, ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
          });
        }
        gsap.fromTo(card, { y: 14 }, {
          y: -14, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        });
      });
    }
    cards();

    /* the specs panel: the device tabs and the spec rows come in on the scroll */
    function specs() {
      var tabs = $('.devtabs button');
      if (tabs.length) {
        gsap.from(tabs, { x: 26, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05,
          scrollTrigger: { trigger: '.devtabs', start: 'top 88%', once: true }, immediateRender: false });
      }
      var rows = $('.specs > div');
      if (rows.length) {
        gsap.from(rows, { y: 18, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.04,
          scrollTrigger: { trigger: '.specs', start: 'top 85%', once: true }, immediateRender: false });
      }
      var price = $1('.egp-big');
      if (price) {
        gsap.from(price, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: '.price-block', start: 'top 85%', once: true }, immediateRender: false });
      }
    }
    specs();

    /* every verified price: the rows sweep in from the edge they belong to */
    function offers() {
      var rows = $('.offer');
      if (!rows.length) return;
      gsap.from(rows, {
        y: 26, opacity: 0, duration: 0.55, ease: 'power2.out', stagger: 0.035,
        scrollTrigger: { trigger: '#offers', start: 'top 84%', once: true }, immediateRender: false
      });
    }
    offers();

    /* shops + sources */
    function lists() {
      var shops = $('.shop');
      if (shops.length) {
        gsap.from(shops, { y: 40, opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.09,
          scrollTrigger: { trigger: '#shops-list', start: 'top 82%', once: true }, immediateRender: false });
      }
      var src = $('.source-list a');
      if (src.length) {
        gsap.from(src, { y: 20, opacity: 0, duration: 0.45, ease: 'power2.out', stagger: 0.04,
          scrollTrigger: { trigger: '#sources-list', start: 'top 86%', once: true }, immediateRender: false });
      }
    }
    lists();

    /* chapter readout follows the section in view */
    var chapterEl = document.getElementById('chapter');
    var beats = [
      ['.sequence', '01'], ['#details', '02'], ['#device', '03'], ['#prices', '04'], ['#shops', '05'], ['#sources', '06']
    ];
    beats.forEach(function (b) {
      var el = $1(b[0]);
      if (!el || !chapterEl) return;
      ST.create({
        trigger: el, start: 'top 60%', end: 'bottom 40%',
        onToggle: function (self) { if (self.isActive) chapterEl.textContent = b[1]; }
      });
    });

    /* the app re-renders lists on filter / language / device change: re-measure */
    ['filters', 'language', 'devtabs', 'gov', 'keyrow'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', function () { setTimeout(function () { ST.refresh(); }, 60); });
    });
    window.addEventListener('load', function () { setTimeout(function () { ST.refresh(); }, 200); });

    document.documentElement.classList.add('has-motion');
  }

  function loadTeardown() {
    var s = document.createElement('script');
    s.src = 'explode.js';
    s.defer = true;
    s.onerror = function () { /* no teardown: the page stays as it is */ };
    document.head.appendChild(s);
  }

  function loadGsap() {
    var files = ['https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
                 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'];
    var i = 0;
    (function next() {
      if (i >= files.length) { boot(); loadTeardown(); return; }
      var s = document.createElement('script');
      s.src = files[i++];
      s.async = false;
      s.onload = next;
      s.onerror = function () { /* no GSAP: the page stays exactly as it is */ };
      document.head.appendChild(s);
    })();
  }

  if (document.readyState === 'complete') loadGsap();
  else window.addEventListener('load', loadGsap);
})();
