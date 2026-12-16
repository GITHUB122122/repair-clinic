/* ==========================================================================
   Repair Clinic | Site interactions (vanilla JS, Bootstrap 5 bundle)
   Modules: header state, nav dropdown + mobile accordion, anchor scrolling
   (+ FAQ deep links, fallbacks for hidden sections),
   scroll reveals, appliance selector, review carousel, sticky mobile CTA,
   demo "unverified content" toggle, footer year.
   ========================================================================== */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var scrollBehavior = function () { return prefersReducedMotion.matches ? 'auto' : 'smooth'; };

  /* Header: subtle shadow once the page scrolls ------------------------- */
  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var update = function () { header.classList.toggle('is-scrolled', window.scrollY > 40); };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* Navigation: Diensten dropdown (desktop) and accordion (mobile menu) -- */
  // Mouse: opens on hover. Touch and pen: tap toggles. Keyboard: Enter/Space
  // toggles, ArrowDown moves into the menu, Escape closes. Click outside closes.
  function initNavDropdowns() {
    document.querySelectorAll('[data-nav-dropdown]').forEach(function (item) {
      var toggle = item.querySelector('[aria-controls]');
      var menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
      if (!menu) return;
      var closeTimer = null;
      var hoverOpened = false;
      var set = function (open) {
        clearTimeout(closeTimer);
        item.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
      };
      var isOpen = function () { return item.classList.contains('is-open'); };

      toggle.addEventListener('click', function () {
        if (hoverOpened) { hoverOpened = false; set(true); return; } // a click right after hovering keeps it open
        set(!isOpen());
      });
      item.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (!isOpen()) hoverOpened = true;
        set(true);
      });
      item.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        hoverOpened = false;
        closeTimer = setTimeout(function () { set(false); }, 200);
      });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen()) { set(false); toggle.focus(); }
        if (e.key === 'ArrowDown' && e.target === toggle) {
          e.preventDefault();
          set(true);
          menu.querySelector('a').focus();
        }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && menu.contains(e.target)) {
          e.preventDefault();
          var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
          var next = links.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
          if (next >= 0 && next < links.length) links[next].focus();
          else if (next < 0) toggle.focus();
        }
      });
      item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) set(false); });
      document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    });

    document.querySelectorAll('[data-nav-accordion]').forEach(function (button) {
      var panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      button.addEventListener('click', function () {
        var open = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
      });
    });
  }

  /* Anchor scrolling ---------------------------------------------------- */
  // Opens an accordion item when its anchor (e.g. #tarieven) is the target.
  function openAccordionIn(target) {
    var collapseEl = target.matches('.accordion-collapse') ? target : target.querySelector('.accordion-collapse');
    if (collapseEl && window.bootstrap && !collapseEl.classList.contains('show')) {
      window.bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).show();
    }
  }

  function scrollToTarget(target) {
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    openAccordionIn(target);
    // Move focus for keyboard and screen reader users without a second jump.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  function isShown(el) { return !!el && el.getClientRects().length > 0; }

  function openBooking(trigger) {
    var modalEl = document.getElementById('bookingModal');
    if (modalEl && window.bootstrap) window.bootstrap.Modal.getOrCreateInstance(modalEl).show(trigger);
  }

  function initAnchors() {
    var offcanvasEl = document.getElementById('mobileNav');

    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      var hash = link.getAttribute('href');
      if (hash === '#' || hash.length < 2) {
        // Placeholder links (privacy, terms) must not jump to the top.
        event.preventDefault();
        return;
      }
      var target = document.querySelector(hash);

      // Target missing or hidden (hero-only view): use the link's fallback instead of a dead jump.
      if (!isShown(target)) {
        if (link.hasAttribute('data-appliance')) { // service link: booking modal, appliance preselected
          event.preventDefault();
          openBooking(link); // booking.js closes the mobile menu on show
          return;
        }
        var fallback = link.getAttribute('data-nav-fallback');
        if (fallback && fallback.charAt(0) !== '#') { // another page (live site)
          event.preventDefault();
          window.location.href = fallback;
          return;
        }
        target = fallback ? document.querySelector(fallback) : null;
        if (fallback) hash = fallback;
        if (!isShown(target)) { event.preventDefault(); return; } // nothing visible to go to
      }
      event.preventDefault();

      var go = function () {
        scrollToTarget(target);
        if (history.pushState) history.pushState(null, '', hash);
      };

      // Inside the mobile menu: close it first, then scroll (body is scroll-locked while open).
      if (offcanvasEl && offcanvasEl.contains(link) && window.bootstrap) {
        var instance = window.bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (instance) {
          offcanvasEl.addEventListener('hidden.bs.offcanvas', go, { once: true });
          instance.hide();
          return;
        }
      }
      go();
    });

    // Deep link on page load (e.g. index.html#tarieven)
    if (location.hash.length > 1) {
      var initial = document.querySelector(location.hash);
      if (initial) window.addEventListener('load', function () { openAccordionIn(initial); });
    }
  }

  /* Scroll reveals ------------------------------------------------------ */
  function initReveals() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    var markDone = function (el) {
      el.classList.add('is-visible');
      // Once revealed, hand transitions back to the component (hover effects).
      window.setTimeout(function () { el.classList.add('is-revealed'); }, 900);
    };

    if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
      items.forEach(markDone);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          markDone(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* Appliance selector -------------------------------------------------- */
  // Selecting a tile highlights it and opens the booking modal with that appliance.
  // The selection is shared with booking.js through the "rc:appliance-change" event.
  function initApplianceSelector() {
    var group = document.querySelector('[data-appliance-selector]');
    if (!group) return;
    var tiles = Array.prototype.slice.call(group.querySelectorAll('.appliance-tile'));

    var select = function (value) {
      tiles.forEach(function (tile) {
        tile.setAttribute('aria-pressed', String(tile.dataset.appliance === value));
      });
    };

    group.addEventListener('click', function (event) {
      var tile = event.target.closest('.appliance-tile');
      if (!tile) return;
      select(tile.dataset.appliance);
      tile.classList.remove('is-popping');
      void tile.offsetWidth; // restart the animation
      tile.classList.add('is-popping');

      var modalEl = document.getElementById('bookingModal');
      if (modalEl && window.bootstrap) {
        var delay = prefersReducedMotion.matches ? 0 : 220;
        window.setTimeout(function () {
          window.bootstrap.Modal.getOrCreateInstance(modalEl).show(tile);
        }, delay);
      }
    });

    tiles.forEach(function (tile) {
      tile.addEventListener('animationend', function () { tile.classList.remove('is-popping'); });
    });

    // Keep tiles in sync when the appliance is changed inside the modal.
    document.addEventListener('rc:appliance-change', function (event) {
      var value = event.detail && event.detail.value;
      select(value || null);
    });
  }

  /* Review carousel (native scroll-snap + buttons + keyboard) ----------- */
  function initCarousels() {
    document.querySelectorAll('[data-carousel]').forEach(function (root) {
      var track = root.querySelector('[data-carousel-track]');
      var prev = root.querySelector('[data-carousel-prev]');
      var next = root.querySelector('[data-carousel-next]');
      if (!track) return;

      var step = function () {
        var card = track.firstElementChild;
        if (!card) return track.clientWidth;
        var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return card.getBoundingClientRect().width + gap;
      };

      var update = function () {
        var max = track.scrollWidth - track.clientWidth - 2;
        var scrollable = max > 0;
        if (prev) prev.disabled = !scrollable || track.scrollLeft <= 2;
        if (next) next.disabled = !scrollable || track.scrollLeft >= max;
      };

      var move = function (direction) {
        track.scrollBy({ left: direction * step(), behavior: scrollBehavior() });
      };

      if (prev) prev.addEventListener('click', function () { move(-1); });
      if (next) next.addEventListener('click', function () { move(1); });

      track.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
      });

      var ticking = false;
      track.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () { update(); ticking = false; });
      }, { passive: true });

      if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
      else window.addEventListener('resize', update);
      update();
    });
  }

  /* Hero glass service carousel ----------------------------------------
     Infinite loop (clones at both ends), autoplay every 4 s with a progress
     indicator, swipe / mouse drag, indicator navigation, pause/play control.
     Each slide opens the booking modal with its appliance preselected. */
  function initHeroServices() {
    var root = document.querySelector('[data-hero-services]');
    if (!root) return;
    var viewport = root.querySelector('[data-hero-viewport]');
    var track = root.querySelector('[data-hero-track]');
    var toggle = document.querySelector('[data-hero-toggle]');
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dot]'));
    var slides = Array.prototype.slice.call(track.children);
    var count = slides.length;
    var modalEl = document.getElementById('bookingModal');
    var INTERVAL = 4000;
    if (count < 2 || !viewport) return;

    // Clones for seamless looping: [clone of last] 1..n [clone of first]
    var makeClone = function (node) {
      var clone = node.cloneNode(true);
      clone.classList.add('is-clone');
      clone.setAttribute('aria-hidden', 'true');
      clone.removeAttribute('aria-label');
      clone.querySelectorAll('button').forEach(function (b) { b.tabIndex = -1; });
      return clone;
    };
    track.insertBefore(makeClone(slides[count - 1]), slides[0]);
    track.appendChild(makeClone(slides[0]));

    var pos = 1;              // position in the track, clones included
    var elapsed = 0;          // ms of the current autoplay interval
    var lastFrame = null;
    var raf = null;
    var paused = { manual: false, hover: false, focus: false, drag: false, offscreen: false, hidden: false, modal: false };
    var suppressClick = false;

    var logical = function () { return (pos - 1 + count) % count; };
    var isPaused = function () {
      return Object.keys(paused).some(function (key) { return paused[key]; });
    };

    function setTransform(offsetPx, animate) {
      track.classList.toggle('is-animating', Boolean(animate));
      track.style.transform = 'translate3d(calc(' + (-pos * 100) + '% + ' + (offsetPx || 0) + 'px), 0, 0)';
    }

    // Jump from a clone back to the matching real slide without animation.
    function normalise() {
      if (pos === 0 || pos === count + 1) {
        pos = pos === 0 ? count : 1;
        setTransform(0, false);
        void track.offsetWidth; // flush so the next move animates
      }
    }

    function renderState() {
      var active = logical();
      slides.forEach(function (slide, i) {
        var on = i === active;
        slide.setAttribute('aria-hidden', String(!on));
        slide.querySelectorAll('button').forEach(function (b) { b.tabIndex = on ? 0 : -1; });
      });
      dots.forEach(function (dot, i) {
        if (i === active) dot.setAttribute('aria-current', 'true');
        else { dot.removeAttribute('aria-current'); dot.style.setProperty('--progress', 0); }
      });
      renderProgress();
    }

    function renderProgress() {
      var dot = dots[logical()];
      if (!dot) return;
      var value = paused.manual ? 1 : Math.min(elapsed / INTERVAL, 1);
      dot.style.setProperty('--progress', value.toFixed(3));
    }

    function goTo(target, resetTimer) {
      normalise();
      pos = target;
      setTransform(0, !prefersReducedMotion.matches);
      if (prefersReducedMotion.matches) normalise();
      if (resetTimer !== false) elapsed = 0;
      renderState();
    }
    var step = function (dir, resetTimer) { goTo(pos + dir, resetTimer); };

    track.addEventListener('transitionend', function (event) {
      if (event.target === track && event.propertyName === 'transform') normalise();
    });

    /* Autoplay loop: only runs while nothing pauses it */
    function frame(now) {
      if (lastFrame === null) lastFrame = now;
      elapsed += now - lastFrame;
      lastFrame = now;
      if (elapsed >= INTERVAL) { elapsed = 0; step(1, false); }
      renderProgress();
      raf = window.requestAnimationFrame(frame);
    }
    function sync() {
      var stop = isPaused();
      if (stop && raf) { window.cancelAnimationFrame(raf); raf = null; }
      if (!stop && !raf) { lastFrame = null; raf = window.requestAnimationFrame(frame); }
      // Announce slide changes only when they are not automatic.
      track.setAttribute('aria-live', paused.manual ? 'polite' : 'off');
      renderProgress();
    }

    function setManual(on) {
      paused.manual = on;
      toggle.setAttribute('aria-pressed', String(on));
      toggle.setAttribute('aria-label', on ? 'Automatisch wisselen starten' : 'Automatisch wisselen pauzeren');
      toggle.textContent = on ? 'Afspelen' : 'Pauzeren';
      sync();
    }
    toggle.addEventListener('click', function () { setManual(!paused.manual); });

    // Reduced motion: no autoplay unless the visitor presses play.
    if (prefersReducedMotion.matches) setManual(true);
    if (prefersReducedMotion.addEventListener) {
      prefersReducedMotion.addEventListener('change', function (e) { if (e.matches) setManual(true); });
    }

    /* Pause triggers */
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { paused.hover = true; sync(); } });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { paused.hover = false; sync(); } });
    root.addEventListener('focusin', function (e) {
      if (e.target.matches(':focus-visible')) { paused.focus = true; sync(); }
    });
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) { paused.focus = false; sync(); }
    });
    document.addEventListener('visibilitychange', function () { paused.hidden = document.hidden; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        paused.offscreen = !entries[0].isIntersecting; sync();
      }).observe(root);
    }
    if (modalEl) {
      modalEl.addEventListener('show.bs.modal', function () { paused.modal = true; sync(); });
      modalEl.addEventListener('hidden.bs.modal', function () { paused.modal = false; sync(); });
    }

    /* Indicators + keyboard */
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i + 1); });
    });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var fromSlide = e.target.closest('.hero-service');
      step(e.key === 'ArrowRight' ? 1 : -1);
      if (fromSlide) slides[logical()].querySelector('button').focus({ preventScroll: true });
      else if (e.target.matches('[data-hero-dot]')) dots[logical()].focus();
    });

    /* Swipe / drag (pointer events; vertical scrolling stays native via touch-action: pan-y) */
    var drag = null;
    viewport.addEventListener('dragstart', function (e) { e.preventDefault(); });
    viewport.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      normalise();
      suppressClick = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, t: performance.now(), active: false };
      paused.drag = true; sync();
    });
    viewport.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          drag.active = true;
          viewport.setPointerCapture(drag.id);
          viewport.classList.add('is-dragging');
        } else if (Math.abs(dy) > 10) {
          endDrag(); // vertical intent: leave it to the page
          return;
        } else {
          return;
        }
      }
      drag.dx = dx;
      setTransform(dx, false);
    });
    function endDrag() {
      if (!drag) return;
      var d = drag;
      drag = null; // clear first: releasing capture fires lostpointercapture again
      if (d.active) {
        suppressClick = true; // the click that follows a drag must not open the modal
        window.setTimeout(function () { suppressClick = false; }, 350);
        var width = viewport.clientWidth || 1;
        var velocity = Math.abs(d.dx) / Math.max(performance.now() - d.t, 1);
        if (Math.abs(d.dx) > width * 0.18 || (velocity > 0.45 && Math.abs(d.dx) > 24)) {
          step(d.dx < 0 ? 1 : -1);
        } else {
          setTransform(0, true);
          elapsed = 0;
        }
        viewport.classList.remove('is-dragging');
        if (viewport.hasPointerCapture && viewport.hasPointerCapture(d.id)) viewport.releasePointerCapture(d.id);
      }
      paused.drag = false; sync();
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    // Only the viewport's own capture matters (a child button losing implicit touch capture bubbles here too).
    viewport.addEventListener('lostpointercapture', function (e) { if (e.target === viewport) endDrag(); });

    /* Slide click opens the booking modal (blocked right after a drag) */
    root.addEventListener('click', function (e) {
      var button = e.target.closest('.hero-service');
      if (!button) return;
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; return; }
      if (modalEl && window.bootstrap) window.bootstrap.Modal.getOrCreateInstance(modalEl).show(button);
    }, true);

    setTransform(0, false);
    renderState();
    sync();
  }

  /* Sticky mobile CTA: visible after the hero, hidden near the CTA banner/footer */
  function initMobileCta() {
    var bar = document.querySelector('[data-mobile-cta]');
    var hero = document.querySelector('.hero');
    var endZones = document.querySelectorAll('.cta-banner, .site-footer');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;

    var mq = window.matchMedia('(max-width: 991.98px)');
    var heroVisible = true;
    var visibleEnds = new Set();

    var render = function () {
      var show = mq.matches && !heroVisible && visibleEnds.size === 0;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      bar.querySelectorAll('a, button').forEach(function (el) {
        if (show) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', '-1');
      });
      document.body.classList.toggle('has-mobile-cta', show);
    };

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      render();
    }, { threshold: 0, rootMargin: '0px 0px -40% 0px' }).observe(hero);

    var endObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visibleEnds.add(entry.target); else visibleEnds.delete(entry.target);
      });
      render();
    });
    endZones.forEach(function (el) { endObserver.observe(el); });

    if (mq.addEventListener) mq.addEventListener('change', render);
  }

  /* Demo helper: highlight content that still needs client approval ---- */
  function initVerifyToggle() {
    var btn = document.querySelector('[data-verify-toggle]');
    if (!btn) return;
    // Show the note as a tooltip on each marked element.
    document.querySelectorAll('[data-verify]').forEach(function (el) {
      if (!el.title) el.title = 'Te bevestigen: ' + el.getAttribute('data-verify');
    });
    btn.addEventListener('click', function () {
      var on = document.body.classList.toggle('show-verify');
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initNavDropdowns();
    initAnchors();
    initReveals();
    initApplianceSelector();
    initCarousels();
    initHeroServices();
    initMobileCta();
    initVerifyToggle();
    initYear();
  });
})();
