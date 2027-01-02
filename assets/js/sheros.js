/* Expandable S'HERO biographies. Without JavaScript, every bio remains visible. */
(function () {
  'use strict';
  var items = [];
  document.querySelectorAll('#mentors .shero').forEach(function (card) {
    var bio = card.querySelector('.shero__bio');
    var name = card.querySelector('.shero__name');
    if (!bio || !name) return;

    var wrap = document.createElement('span');
    wrap.className = 'shero__bio-wrap';
    bio.parentNode.insertBefore(wrap, bio);
    wrap.appendChild(bio);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'shero__toggle';
    button.setAttribute('aria-controls', bio.id);
    button.setAttribute('aria-expanded', 'false');
    var label = document.createElement('span');
    label.className = 'shero__toggle-label';
    label.textContent = 'Read more';
    var detail = document.createElement('span');
    detail.className = 'visually-hidden';
    detail.textContent = ' about ' + name.textContent.trim().replace(/\s+/g, ' ');
    var icon = document.createElement('span');
    icon.className = 'shero__toggle-icon';
    icon.setAttribute('aria-hidden', 'true');
    button.append(label, detail, icon);
    button.hidden = true;
    bio.closest('figcaption').appendChild(button);

    var item = { bio: bio, button: button, label: label, expanded: false };
    items.push(item);
    button.addEventListener('click', function () {
      item.expanded = !item.expanded;
      bio.classList.toggle('is-collapsed', !item.expanded);
      button.setAttribute('aria-expanded', String(item.expanded));
      label.textContent = item.expanded ? 'Show less' : 'Read more';
    });
  });

  function update() {
    items.forEach(function (item) {
      var bio = item.bio;
      bio.classList.remove('is-collapsed');
      var full = bio.getBoundingClientRect().height;
      var line = parseFloat(getComputedStyle(bio).lineHeight);
      // Avoid adding a control when it would hide only a single line.
      var collapsible = full > line * 6 + 2;
      if (!collapsible) item.expanded = false;
      bio.classList.toggle('is-collapsed', collapsible && !item.expanded);
      item.button.hidden = !collapsible;
      item.button.setAttribute('aria-expanded', String(item.expanded));
      item.label.textContent = item.expanded ? 'Show less' : 'Read more';
    });
  }

  update();
  var pending = false;
  window.addEventListener('resize', function () {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () {
      pending = false;
      update();
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
})();
