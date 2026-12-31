/* H.E.Y. G.I.R.L. photo gallery lightbox — vanilla JS, no dependencies. */
(function () {
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var img = document.getElementById('lightbox-img');
  var counter = document.getElementById('lightbox-counter');
  var caption = document.getElementById('lightbox-caption');
  var btnClose = document.getElementById('lightbox-close');
  var btnPrev = document.getElementById('lightbox-prev');
  var btnNext = document.getElementById('lightbox-next');
  // Each album is its own lightbox sequence, so the counter reads "2 / 4" within that album.
  var albums = Array.prototype.slice.call(document.querySelectorAll('.gallery-album')).map(function (sec) {
    var btns = Array.prototype.slice.call(sec.querySelectorAll('.gallery-item__btn'));
    var title = sec.getAttribute('data-album') || '';
    return {
      buttons: btns,
      photos: btns.map(function (b) {
        var im = b.querySelector('img');
        return { src: im.getAttribute('data-full') || im.getAttribute('src'), alt: im.getAttribute('alt') || '', album: title };
      })
    };
  });
  var photos = [];
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + photos.length) % photos.length;
    var p = photos[index];
    img.src = p.src;
    img.alt = p.alt;
    counter.textContent = (index + 1) + ' / ' + photos.length;
    caption.textContent = p.album;
    // Preload neighbours for snappy navigation.
    [index + 1, index - 1].forEach(function (n) {
      var q = photos[(n + photos.length) % photos.length];
      var pre = new Image(); pre.src = q.src;
    });
  }
  function open(i, from, list) {
    photos = list;
    opener = from || null;
    show(i);
    lb.hidden = false;
    document.body.classList.add('lightbox-open');
    btnClose.focus();
  }
  function close() {
    lb.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (opener) opener.focus();
  }
  albums.forEach(function (al) {
    al.buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { open(i, b, al.photos); });
    });
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(index - 1); });
  btnNext.addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) {
    // Backdrop click: anything that isn't the image or a control closes the viewer.
    if (e.target === lb || e.target.classList.contains('lightbox__stage')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      var f = [btnClose, btnPrev, btnNext];
      var pos = f.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? (pos <= 0 ? f.length - 1 : pos - 1) : (pos === f.length - 1 || pos === -1 ? 0 : pos + 1);
      f[next].focus();
    }
  });
  // Swipe left/right on touch screens.
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
