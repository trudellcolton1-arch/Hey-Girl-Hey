/* Photo gallery: builds one section per month from startMonth (data-start-month) up to the
   current month in America/Chicago, newest first, from /assets/data/gallery.json.
   Months with no photos get a "Photos coming soon" note, so new months appear automatically.
   Includes a keyboard- and swipe-friendly lightbox. See README "Adding gallery photos". */
(function () {
  'use strict';

  var root = document.querySelector('[data-gallery]');
  var lightbox = document.getElementById('lightbox');
  if (!root || !lightbox) return;

  var START = root.getAttribute('data-start-month') || '2026-08';
  var lbImg = lightbox.querySelector('[data-lb-img]');
  var lbCaption = lightbox.querySelector('[data-lb-caption]');
  var closeBtn = lightbox.querySelector('[data-lb-close]');
  var photos = []; /* flattened in display order, for prev/next */
  var current = -1;
  var lastFocus = null;

  function currentMonth() {
    /* en-CA gives YYYY-MM-DD; keep YYYY-MM */
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()).slice(0, 7);
  }

  function monthLabel(ym) {
    var d = new Date(ym + '-01T00:00:00Z');
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
  }

  function monthList() {
    var months = [];
    var now = currentMonth();
    var y = parseInt(START.slice(0, 4), 10);
    var m = parseInt(START.slice(5, 7), 10);
    var ym = START;
    while (ym <= now) {
      months.push(ym);
      m += 1;
      if (m > 12) { m = 1; y += 1; }
      ym = y + '-' + (m < 10 ? '0' + m : '' + m);
    }
    return months.reverse(); /* newest first */
  }

  function clearLoading() {
    var loading = root.querySelector('[data-gallery-loading]');
    if (loading) loading.remove();
  }

  function render(data) {
    clearLoading();
    monthList().forEach(function (ym) {
      var sec = document.createElement('section');
      sec.className = 'gallery-month';
      sec.setAttribute('aria-label', monthLabel(ym));
      var heading = document.createElement('h2');
      heading.textContent = monthLabel(ym);
      sec.appendChild(heading);

      var items = (data.months && data.months[ym]) || [];
      if (!items.length) {
        var empty = document.createElement('p');
        empty.className = 'gallery__empty';
        empty.textContent = 'Photos coming soon \u2014 check back after our next gathering!';
        sec.appendChild(empty);
      } else {
        var grid = document.createElement('ul');
        grid.className = 'gallery-grid';
        items.forEach(function (item) {
          var full = '/assets/img/gallery/' + ym + '/' + item.file;
          var thumb = full.replace(/(\.[a-z0-9]+)$/i, '.thumb$1');
          var index = photos.length;
          photos.push({ full: full, alt: item.alt || '', caption: item.caption || '' });

          var li = document.createElement('li');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('aria-label', 'View photo: ' + (item.alt || 'untitled'));
          var img = document.createElement('img');
          img.src = thumb;
          img.alt = item.alt || '';
          img.loading = 'lazy';
          img.width = 500;
          img.height = 500;
          btn.appendChild(img);
          btn.addEventListener('click', function () { openLightbox(index, btn); });
          li.appendChild(btn);
          grid.appendChild(li);
        });
        sec.appendChild(grid);
      }
      root.appendChild(sec);
    });
  }

  function showError() {
    clearLoading();
    var p = document.createElement('p');
    p.className = 'gallery__empty';
    p.textContent = 'The gallery could not be loaded right now. Please try again later.';
    root.appendChild(p);
  }

  function show(i) {
    if (!photos.length) return;
    current = (i + photos.length) % photos.length;
    var p = photos[current];
    lbImg.src = p.full;
    lbImg.alt = p.alt;
    lbCaption.textContent = p.caption;
  }

  function openLightbox(i, origin) {
    lastFocus = origin || null;
    show(i);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.querySelector('[data-lb-prev]').addEventListener('click', function () { show(current - 1); });
  lightbox.querySelector('[data-lb-next]').addEventListener('click', function () { show(current + 1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });

  var touchX = null;
  lightbox.addEventListener('touchstart', function (e) {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 40) show(dx > 0 ? current - 1 : current + 1);
  }, { passive: true });

  fetch('/assets/data/gallery.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(showError);
})();
