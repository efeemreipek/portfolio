/* ============================================================
   Efe Emre Ipek - portfolio
   Theme toggle, scroll progress, and section nav highlighting.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- theme toggle ---------------------------------------------
     The inline script in <head> has already applied any stored choice
     before first paint. This only handles switching. With no stored
     choice the OS preference is in effect, so the first click has to
     resolve what the visitor is actually looking at before flipping it. */

  var toggle = document.getElementById('theme-toggle');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var root = document.documentElement;
      var current = root.getAttribute('data-theme');

      if (!current) {
        current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }

      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);

      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        /* private mode: the choice just won't survive a reload */
      }
    });
  }

  /* ---------- scroll-driven state ---------------------------------------
     Progress bar and section highlighting both depend on scroll position,
     so they share one rAF-throttled handler.

     On highlighting: an IntersectionObserver band ("is this section in the
     top quarter of the viewport?") cannot ever activate the LAST section.
     The document runs out of scroll before that section's top reaches the
     band, so the previous section stays lit at the bottom of the page.
     Computing position directly avoids that, because the two scroll
     extremes can be stated explicitly: at the very bottom the last
     section is current, and above the first section none of them are. */

  var bar = document.getElementById('progress-bar');

  var sections = [];
  document.querySelectorAll('#nav-links a[href^="#"]').forEach(function (link) {
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (target) {
      sections.push({ el: target, link: link });
    }
  });

  if (!bar && !sections.length) { return; }

  function updateProgress(scrollable, scrolled) {
    if (!bar) { return; }
    bar.style.transform = 'scaleX(' + (scrollable > 0 ? scrolled / scrollable : 0) + ')';
  }

  function updateNav(scrollable, scrolled) {
    if (!sections.length) { return; }

    var active = null;

    if (scrolled >= scrollable - 2) {
      // Bottom of the page: the last section is what you are looking at,
      // whether or not it is tall enough to reach any threshold.
      active = sections[sections.length - 1];
    } else {
      // Otherwise: the last section whose top has crossed the line.
      // Nothing is active while the hero is still above the first one.
      var line = window.innerHeight * 0.28;

      sections.forEach(function (section) {
        if (section.el.getBoundingClientRect().top <= line) {
          active = section;
        }
      });
    }

    sections.forEach(function (section) {
      if (section === active) {
        section.link.setAttribute('aria-current', 'true');
      } else {
        section.link.removeAttribute('aria-current');
      }
    });
  }

  var queued = false;

  function onScroll() {
    if (queued) { return; }
    queued = true;

    window.requestAnimationFrame(function () {
      queued = false;

      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var scrolled = window.scrollY;

      updateProgress(scrollable, scrolled);
      updateNav(scrollable, scrolled);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
