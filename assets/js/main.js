/* =========================================================
   Hey Girl Hey — Site JS
   - Quick Exit (button + double-ESC)
   - Mobile nav toggle
   - Contact form placeholder handler
   - Footer year
   ========================================================= */
(function () {
  'use strict';

  // ---------- Quick Exit ----------
  // Replaces the current history entry so Back does not return here,
  // and opens a neutral site. Change EXIT_URL if desired.
  var EXIT_URL = 'https://www.weather.com';

  function quickExit() {
    try {
      // Open a neutral page in a new tab to bury this one.
      window.open(EXIT_URL, '_blank', 'noopener');
    } catch (e) { /* ignore */ }
    // Replace this tab's current entry so it is not in Back history.
    window.location.replace(EXIT_URL);
  }

  var exitBtn = document.getElementById('quick-exit');
  if (exitBtn) exitBtn.addEventListener('click', quickExit);
  var panicExit = document.getElementById('panic-exit');
  if (panicExit) panicExit.addEventListener('click', quickExit);

  // Double-tap ESC within 1.5s to exit.
  var lastEsc = 0;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var now = Date.now();
      if (now - lastEsc < 1500) quickExit();
      lastEsc = now;
    }
  });

  // ---------- Mobile nav ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Forms (placeholders) ----------
  // TODO: Replace with Formspree / Mailchimp / Supabase function.
  ['contact-form', 'newsletter-form'].forEach(function (id) {
    var form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      if (!form.checkValidity()) {
        status.textContent = 'Please fill in all fields.';
        return;
      }
      status.textContent = id === 'newsletter-form'
        ? 'Thank you. Our mailing list is not yet connected. Please email hello@hghey.org to be added.'
        : 'Thank you. This form is not yet connected. Please email us directly for now.';
      form.reset();
    });
  });

  // ---------- PWA: service worker ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  // ---------- PWA: install banner ----------
  var banner = document.getElementById('install-banner');
  var installBtn = document.getElementById('install-btn');
  var hint = document.getElementById('install-hint');
  var deferredPrompt = null;
  var dismissed = false;
  try { dismissed = localStorage.getItem('hg-install-dismissed') === '1'; } catch (e) {}
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  function showBanner() { if (banner && !dismissed && !standalone) banner.hidden = false; }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e; showBanner();
  });
  if (isIOS && banner && !standalone && !dismissed) {
    hint.textContent = 'Tap Share, then "Add to Home Screen".';
    installBtn.hidden = true;
    showBanner();
  }
  if (installBtn) installBtn.addEventListener('click', function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function () { deferredPrompt = null; banner.hidden = true; });
  });
  var dismissBtn = document.getElementById('install-dismiss');
  if (dismissBtn) dismissBtn.addEventListener('click', function () {
    banner.hidden = true; try { localStorage.setItem('hg-install-dismissed', '1'); } catch (e) {}
  });
  window.addEventListener('appinstalled', function () { if (banner) banner.hidden = true; });

  // ---------- Footer year ----------
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
