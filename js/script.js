function kirahInit() {

  /* Sticky header shrink/blur on scroll */
  var header = document.querySelector('.site-header');
  var backToTop = document.querySelector('.back-to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (backToTop) backToTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Reveal-on-scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* Animated stat counters */
  var counters = document.querySelectorAll('[data-count]');
  /* The page already shows the final values; the count-up only plays when
     the browser can watch scrolling and the visitor allows motion. */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && counters.length && !reduceMotion) {
    var counterIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        var duration = 1400;
        var start = null;
        var done = false;
        function show(value) { el.textContent = (target % 1 === 0 ? Math.round(value) : value.toFixed(1)) + suffix; }
        function finish() { done = true; show(target); }
        function step(ts) {
          if (done) return;
          if (!start) start = ts;
          var progress = Math.min((ts - start) / duration, 1);
          if (progress >= 1) { finish(); return; }
          show(target * (1 - Math.pow(1 - progress, 3)));
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        /* Backstop: if animation frames are paused (background tab, page
           snapshot), still land on the real value instead of a frozen number. */
        setTimeout(finish, duration + 150);
        counterIO.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { counterIO.observe(el); });
  }

  /* FAQ accordion */
  document.querySelectorAll('.faq-item-k').forEach(function (item) {
    var q = item.querySelector('.faq-q-k');
    if (!q) return;
    q.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item-k.open').forEach(function (o) { o.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* Pricing monthly/yearly toggle */
  var toggleBtns = document.querySelectorAll('.pricing-toggle button');
  var priceEls = document.querySelectorAll('[data-monthly][data-yearly]');
  toggleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      toggleBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var mode = btn.getAttribute('data-mode');
      priceEls.forEach(function (el) {
        el.textContent = el.getAttribute('data-' + mode);
      });
      document.querySelectorAll('.period-label').forEach(function (el) {
        el.textContent = mode === 'yearly' ? '/mo, billed yearly' : '/month';
      });
    });
  });

  /* Mobile nav auto-close on link click */
  var navCollapse = document.getElementById('mainNav');
  if (navCollapse) {
    navCollapse.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (navCollapse.classList.contains('show') && window.bootstrap) {
          var bsCollapse = window.bootstrap.Collapse.getOrCreateInstance(navCollapse);
          bsCollapse.hide();
        }
      });
    });
  }

  /* Request a Demo modal */
  var demoModalEl = document.getElementById('demoModal');
  if (demoModalEl) {
    var demoForm = document.getElementById('demoForm');
    var demoSuccess = demoModalEl.querySelector('.demo-modal-success');
    var demoProductSelect = document.getElementById('demoProductSelect');

    demoModalEl.addEventListener('show.bs.modal', function (e) {
      var trigger = e.relatedTarget;
      var product = trigger && trigger.getAttribute('data-product');
      if (demoProductSelect) demoProductSelect.value = product || '';
    });

    demoModalEl.addEventListener('hidden.bs.modal', function () {
      demoForm.reset();
      demoForm.classList.remove('d-none');
      demoSuccess.classList.add('d-none');
    });

    demoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      demoForm.classList.add('d-none');
      demoSuccess.classList.remove('d-none');
    });
  }

  /* Contact page form (static site — no backend, simulate success) */
  var contactForm = document.querySelector('.contact-card-k form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = contactForm.querySelector('button[type="submit"]');
      var original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Message Sent <i class="fa-solid fa-check"></i>';
      setTimeout(function () {
        contactForm.reset();
        btn.disabled = false;
        btn.innerHTML = original;
      }, 2500);
    });
  }

}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', kirahInit);
} else {
  kirahInit();
}
