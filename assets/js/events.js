/* Moves ended events from Upcoming Events into Past Events (newest first).
   An event is "past" starting the day AFTER its data-end-date, judged in America/Chicago.
   The server-rendered HTML should already be correct on deploy day; this script keeps it
   correct afterwards without a redeploy. See the comments in events.html for the data fields. */
(function () {
  'use strict';

  function run() {
    var upcoming = document.querySelector('[data-upcoming-events]');
    var pastGrid = document.querySelector('[data-past-events]');
    if (!upcoming || !pastGrid) return;

    /* YYYY-MM-DD for "today" in Central time; string compare works for ISO dates */
    var today;
    try {
      today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
    } catch (err) {
      return; /* leave the server-rendered HTML as is */
    }

    var cards = Array.prototype.slice.call(upcoming.querySelectorAll('article[data-end-date]'));
    cards.forEach(function (card) {
      var endDate = card.getAttribute('data-end-date');
      if (!endDate || endDate >= today) return; /* ongoing or future: stays in Upcoming */

      var li = document.createElement('li');
      li.className = 'past-event';
      li.setAttribute('data-end-date', endDate);

      var flyer = card.querySelector('.event__flyer');
      var picture = card.querySelector('picture');
      if (flyer && picture) {
        var link = document.createElement('a');
        link.className = 'past-event__flyer';
        link.href = flyer.getAttribute('href');
        link.target = '_blank';
        link.rel = 'noopener';
        link.appendChild(picture);
        li.appendChild(link);
      }

      var title = document.createElement('h3');
      title.className = 'past-event__title';
      title.textContent = card.getAttribute('data-title') || '';
      li.appendChild(title);

      var meta = document.createElement('p');
      meta.className = 'past-event__meta';
      meta.textContent = card.getAttribute('data-held') || '';
      li.appendChild(meta);

      /* keep Past Events newest first */
      var before = null;
      var items = pastGrid.querySelectorAll('li[data-end-date]');
      for (var i = 0; i < items.length; i++) {
        if (items[i].getAttribute('data-end-date') < endDate) { before = items[i]; break; }
      }
      pastGrid.insertBefore(li, before);
      card.remove();
    });

    if (!upcoming.querySelector('article[data-end-date]')) {
      var note = upcoming.querySelector('[data-events-empty]');
      if (note) note.hidden = false;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
