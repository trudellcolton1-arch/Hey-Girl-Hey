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

  // ---------- Events dropdown ----------
  var desktopNav = window.matchMedia('(min-width: 1024px)');
  document.querySelectorAll('.site-nav .nav-dropdown').forEach(function (item) {
    var button = item.querySelector('.nav-dropdown__toggle');
    var menu = item.querySelector('.nav-dropdown__menu');
    var closeTimer = null;
    var pinned = false;

    function setOpen(open) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (!open) pinned = false;
    }

    item.addEventListener('pointerenter', function (e) {
      if (desktopNav.matches && e.pointerType === 'mouse') setOpen(true);
    });
    item.addEventListener('pointerleave', function (e) {
      if (!desktopNav.matches || e.pointerType !== 'mouse') return;
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        var focused = document.activeElement;
        if (item.contains(focused) && focused.matches(':focus-visible')) return;
        setOpen(false);
      }, 160);
    });

    item.addEventListener('focusin', function (e) {
      if (desktopNav.matches && e.target === button && button.matches(':focus-visible')) setOpen(true);
    });
    item.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) setOpen(false);
    });

    button.addEventListener('click', function () {
      if (menu.hidden) {
        setOpen(true);
        pinned = true;
      } else if (desktopNav.matches && !pinned) {
        // Hover or keyboard focus already opened it; the first click keeps it open.
        pinned = true;
      } else {
        setOpen(false);
      }
    });

    item.addEventListener('keydown', function (e) {
      var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
      if (e.key === 'Escape' && !menu.hidden) {
        button.focus();
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        var current = links.indexOf(document.activeElement);
        setOpen(true);
        links[current < 0 ? 0 : Math.min(current + 1, links.length - 1)].focus();
      } else if (e.key === 'ArrowUp' && !menu.hidden) {
        e.preventDefault();
        var index = links.indexOf(document.activeElement);
        if (index <= 0) button.focus();
        else links[index - 1].focus();
      }
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('click', function (e) {
      if (!item.contains(e.target)) setOpen(false);
    });
    if (toggle) {
      toggle.addEventListener('click', function () {
        if (nav && !nav.classList.contains('is-open')) setOpen(false);
      });
    }
    if (desktopNav.addEventListener) {
      desktopNav.addEventListener('change', function () { setOpen(false); });
    }
  });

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
