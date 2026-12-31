/* Progressive enhancement. Every page reads fully without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Scroll progress and timeline are updated by the shared animation-frame loop below. */
  var tl = document.querySelector('.tl');
  if (reduce && tl) tl.style.setProperty('--tl', '1');

  /* Floating nav: glider follows hover, focus and the current page */
  var pill = document.querySelector('.pill');
  if (pill) {
    var glider = pill.querySelector('.glider');
    var links = Array.prototype.slice.call(pill.querySelectorAll('a'));
    var current = pill.querySelector('[aria-current="page"]') || links[0];

    var moveTo = function (el) {
      if (!glider || !el) return;
      glider.style.left = el.offsetLeft + 'px';
      glider.style.width = el.offsetWidth + 'px';
    };

    moveTo(current);
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveTo(a); });
      a.addEventListener('focus', function () { moveTo(a); });
      a.addEventListener('blur', function () { moveTo(current); });
    });
    pill.addEventListener('mouseleave', function () { moveTo(current); });
    window.addEventListener('resize', function () { moveTo(current); });
  }

  /* Reveal on scroll */
  var revealIO = null;
  if ('IntersectionObserver' in window && !reduce) {
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          revealIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  /* Section headings enter in order, one short stagger per section */
  document.querySelectorAll('section.section').forEach(function (sec) {
    var items = sec.querySelectorAll(':scope > .wrap > .eyebrow, :scope > .wrap > .h2, :scope > .wrap > .lead');
    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.setProperty('--d', (i * 90) + 'ms');
    });
  });

  document.querySelectorAll('.reveal, .tli, .pcard').forEach(function (el) {
    if (revealIO) revealIO.observe(el);
    else el.classList.add('in');
  });

  /* Count-up numbers */
  var countEls = document.querySelectorAll('[data-count]');
  var countUp = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target; return; }
    var start = null;
    var dur = 1200;
    el.textContent = '0';
    var step = function (ts) {
      if (start === null) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };
  if (countEls.length && 'IntersectionObserver' in window && !reduce) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          countUp(e.target);
          countIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.6 });
    countEls.forEach(function (el) { countIO.observe(el); });
  }

  /* Spotlight that follows the pointer inside dark sections */
  if (finePointer) {
    document.querySelectorAll('.dark, .hero').forEach(function (host) {
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        host.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        host.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* Folder tiles lean toward the pointer */
  if (finePointer && !reduce) {
    document.querySelectorAll('.folder').forEach(function (f) {
      f.addEventListener('pointermove', function (e) {
        var r = f.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        f.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        f.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      f.addEventListener('pointerleave', function () {
        f.style.setProperty('--rx', '0deg');
        f.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Shared scroll loop: every scroll-linked effect runs once per frame */
  var tickers = [];
  var queued = false;
  var runTickers = function () {
    queued = false;
    tickers.forEach(function (fn) { fn(); });
  };
  var tick = function () {
    if (!queued) { queued = true; requestAnimationFrame(runTickers); }
  };
  var addTicker = function (fn) { tickers.push(fn); fn(); };

  /* Keep scroll-linked UI in one animation-frame pass instead of separate scroll handlers. */
  addTicker(function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? window.scrollY / max : 0;
    root.style.setProperty('--p', progress.toFixed(4));
    if (tl && !reduce) {
      var rect = tl.getBoundingClientRect();
      var start = window.innerHeight * 0.65;
      var fill = rect.height > 0 ? (start - rect.top) / rect.height : 0;
      tl.style.setProperty('--tl', Math.min(1, Math.max(0, fill)).toFixed(3));
    }
  });

  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);

  /* Only animate what is on screen. Each watched element gets a _vis flag. */
  var watchVis = function (el, onChange) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el._vis = true; return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        el._vis = en.isIntersecting;
        if (onChange) onChange(en.isIntersecting);
      });
    }, { rootMargin: '10% 0px 10% 0px' });
    io.observe(el);
  };

  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
  var small = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
  var amp = small ? 0.5 : 1;   /* less movement on phones */

  /* Hero layers at different speeds, and the big lettering */
  var hero = document.querySelector('.hero');
  var heroGrid = document.querySelector('.hero-grid');
  var heroBg = document.querySelector('.hero-bg');
  var heroWord = document.querySelector('[data-scroll-word]');
  var heroText = heroGrid && heroGrid.children[0];
  var heroPortrait = document.querySelector('.portrait');
  if (hero && !reduce) {
    watchVis(hero, function (on) { hero.classList.toggle('is-off', !on); });
    var tickerEl = document.querySelector('.ticker');
    if (tickerEl) watchVis(tickerEl, function (on) { tickerEl.classList.toggle('is-off', !on); });
    var heroH = Math.max(1, hero.offsetHeight);
    window.addEventListener('resize', function () { heroH = Math.max(1, hero.offsetHeight); });
    addTicker(function () {
      if (hero._vis === false) return;
      var h = heroH;
      var y = Math.min(window.scrollY, h * 1.2);
      var p = clamp(window.scrollY / h, 0, 1);
      if (heroBg) heroBg.style.translate = '0 ' + (y * 0.22 * amp).toFixed(1) + 'px';
      if (heroText) heroText.style.translate = '0 ' + (-y * 0.18 * amp).toFixed(1) + 'px';
      if (heroPortrait) heroPortrait.style.translate = '0 ' + (y * 0.10 * amp).toFixed(1) + 'px';
      if (heroGrid) heroGrid.style.opacity = clamp(1 - (p - 0.55) / 0.4, 0, 1).toFixed(3);
      if (heroWord) {
        heroWord.style.transform = 'translate3d(0,' + (y * 0.61 * amp).toFixed(1) + 'px,0)';
        heroWord.style.opacity = clamp(1 - (p - 0.4) / 0.5, 0, 1).toFixed(3);
      }
    });
  }

  /* Image parallax inside frames: the photo moves a little, the frame stays still.
     All reads happen first, then all writes, so the browser lays out once per frame. */
  var parImgs = document.querySelectorAll('.fthumb img, .pimg img');
  if (parImgs.length && !reduce && !small) {
    parImgs.forEach(function (img) { watchVis(img.parentElement); });
    addTicker(function () {
      var vh = window.innerHeight;
      var reads = [];
      parImgs.forEach(function (img) {
        if (img.parentElement._vis === false) return;
        reads.push({ img: img, t: null, box: img.parentElement.getBoundingClientRect() });
      });
      reads.forEach(function (r) {
        var box = r.box;
        if (box.bottom < 0 || box.top > vh) return;
        r.t = clamp((vh / 2 - (box.top + box.height / 2)) / (vh / 2 + box.height / 2), -1, 1);
      });
      reads.forEach(function (r) {
        if (r.t === null) return;
        r.img.style.transform = 'translate3d(0,' + (r.t * -6 * amp).toFixed(2) + '%,0) scale(1.12)';
      });
    });
  }

  /* Dark sections open like a curtain on entry */
  var darkSecs = document.querySelectorAll('.dark');
  if (darkSecs.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      darkSecs.forEach(function (d) { d.classList.add('in'); });
    } else {
      var darkIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); darkIO.unobserve(en.target); }
        });
      }, { threshold: 0.2 });
      darkSecs.forEach(function (d) { darkIO.observe(d); });
    }
  }

  /* Header hides while reading down and returns on scroll up */
  var navEl = document.querySelector('.nav');
  var lastY = window.scrollY;
  if (navEl && !reduce) {
    addTicker(function () {
      var y = window.scrollY;
      var dy = y - lastY;
      if (Math.abs(dy) > 6) {
        navEl.classList.toggle('is-hidden', dy > 0 && y > 260);
        lastY = y;
      }
    });
  }

  /* Portfolio tabs: switch panels, arrow keys move between tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ptab'));
  var selectTab = function (tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tab.focus();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); selectTab(n); }
    });
  });

  /* Sweep: PORTFOLIO slides across while the band scrolls past, and the background turns light */
  var sweep = document.querySelector('[data-sweep]');
  var sweepWord = document.querySelector('[data-sweep-word]');
  if (sweep && sweepWord && !reduce && !small) {
    var stage = sweep.querySelector('.sweep-stage');
    var wordW = 0;
    var measure = function () { wordW = sweepWord.offsetWidth; };
    measure();
    window.addEventListener('resize', measure);
    watchVis(sweep);
    addTicker(function () {
      if (sweep._vis === false) return;
      var box = sweep.getBoundingClientRect();
      var vh = window.innerHeight;
      var range = Math.max(1, box.height - vh);
      var p = clamp(-box.top / range, 0, 1);
      var from = window.innerWidth * 0.95;
      var to = -wordW * 0.9;
      var x = from + (to - from) * p;
      sweepWord.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      stage.style.setProperty('--k', clamp((p - 0.5) / 0.35, 0, 1).toFixed(3));
    });
  }

  /* Expandable work cards: one button opens the list, the others step back */
  document.querySelectorAll('.ftoggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.folder');
      var open = !card.classList.contains('open');
      card.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var group = card.parentElement;
      group.classList.toggle('has-open', !!group.querySelector('.folder.open'));
    });
  });

  /* Recognition: fan out on entry, then drift sideways with scroll */
  var scatter = document.querySelector('[data-scatter]');
  if (scatter) {
    if (reduce || !('IntersectionObserver' in window)) {
      scatter.classList.add('in');
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { scatter.classList.add('in'); io.disconnect(); }
        });
      }, { threshold: 0.3 });
      io.observe(scatter);
    }
    if (!reduce && !small) {
      watchVis(scatter);
      var cards = scatter.querySelectorAll('.scat');
      var drift = function () {
        if (scatter._vis === false) return;
        var box = scatter.getBoundingClientRect();
        var centre = box.top + box.height / 2;
        var t = (window.innerHeight / 2 - centre) / (window.innerHeight / 2 + box.height / 2);
        t = Math.max(-1, Math.min(1, t));
        cards.forEach(function (c) {
          var depth = parseFloat(c.style.getPropertyValue('--depth')) || 60;
          c.style.setProperty('--sx', (t * depth).toFixed(1) + 'px');
        });
      };
      addTicker(drift);
    }
  }

  /* Portrait reveal: on hover (mouse) the hole follows the pointer.
     On touch screens a tap opens the reveal at that spot, and a second tap closes it. */
  document.querySelectorAll('[data-reveal]').forEach(function (frame) {
    var size = function () { return Math.max(frame.offsetWidth, frame.offsetHeight); };
    var radius = function () { return Math.round(size() * 0.3) + 'px'; };
    var place = function (e) {
      var box = frame.getBoundingClientRect();
      frame.style.setProperty('--cx', (e.clientX - box.left).toFixed(1) + 'px');
      frame.style.setProperty('--cy', (e.clientY - box.top).toFixed(1) + 'px');
    };
    var on = function (e) {
      place(e);
      frame.style.setProperty('--r', radius());
    };
    var off = function () { frame.style.setProperty('--r', '0px'); };

    frame.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') on(e);
    });
    frame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') on(e);
    });
    frame.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') off();
    });
    frame.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      var open = frame.style.getPropertyValue('--r') !== '0px' && frame.style.getPropertyValue('--r') !== '';
      if (open) { off(); } else { on(e); }
    });
  });

  /* Project carousel: buttons, progress bar and disabled states */
  document.querySelectorAll('.rail-wrap').forEach(function (wrap) {
    var rail = wrap.querySelector('.rail');
    var prev = wrap.querySelector('[data-dir="-1"]');
    var next = wrap.querySelector('[data-dir="1"]');
    var bar = wrap.querySelector('.rail-bar i');
    if (!rail) return;

    var stepSize = function () {
      var card = rail.querySelector('.pcard');
      return card ? card.offsetWidth + 22 : 300;
    };
    var go = function (dir) {
      rail.scrollBy({ left: dir * stepSize(), behavior: reduce ? 'auto' : 'smooth' });
    };
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });

    var update = function () {
      var max = rail.scrollWidth - rail.clientWidth;
      if (bar && rail.scrollWidth > 0) {
        var visible = rail.clientWidth / rail.scrollWidth;
        var offset = rail.scrollLeft / rail.scrollWidth;
        bar.style.width = (visible * 100).toFixed(2) + '%';
        bar.style.marginLeft = (offset * 100).toFixed(2) + '%';
      }
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = max <= 2 || rail.scrollLeft >= max - 2;
    };
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
