document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // 1. Unified Light / Dark Theme Toggle
  var themeToggleBtn = document.getElementById('themeToggleBtn');
  function setTheme(theme) {
    var isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {}
  }

  if (document.documentElement.classList.contains('dark')) {
    document.body.classList.add('dark');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      var currentlyDark = document.body.classList.contains('dark');
      setTheme(currentlyDark ? 'light' : 'dark');
    });
  }

  // 2. Reading Progress Bar
  var progressBar = document.getElementById('reading-progress-bar');
  if (progressBar) {
    window.addEventListener('scroll', function () {
      var scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      var scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // 3. Search Drawer Open / Close + Escape Key
  var searchOpen = document.getElementById('searchOpen');
  var searchClose = document.getElementById('searchClose');
  var searchWrapper = document.querySelector('.search-wrapper');
  var searchBox = document.getElementById('search-query');

  function openSearch() {
    if (!searchWrapper) return;
    searchWrapper.classList.add('open');
    setTimeout(function () {
      if (searchBox) searchBox.focus();
    }, 150);
  }

  function closeSearch() {
    if (!searchWrapper) return;
    searchWrapper.classList.remove('open');
  }

  if (searchOpen) searchOpen.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
  });

  // 4. Shop Page Room Filtering
  var filterButtons = document.querySelectorAll('.js-shop-filter');
  var shopItems = document.querySelectorAll('.js-shop-item');
  if (filterButtons.length && shopItems.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var room = btn.getAttribute('data-room');
        filterButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        shopItems.forEach(function (item) {
          var itemRoom = item.getAttribute('data-room');
          item.style.display = (room === 'all' || itemRoom === room) ? '' : 'none';
        });
      });
    });
  }

  // 5. Copy Link Button
  document.querySelectorAll('.js-copy-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.getAttribute('data-url') || window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          var label = btn.querySelector('span');
          if (label) {
            var orig = label.textContent;
            label.textContent = 'Copied!';
            setTimeout(function () { label.textContent = orig; }, 2000);
          }
        });
      }
    });
  });

  // 6. Graceful Newsletter & Contact Form Handling
  document.querySelectorAll('.js-newsletter-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var action = form.getAttribute('action');
      if (!action || action === '#') {
        e.preventDefault();
        var feedback = form.querySelector('.newsletter-feedback');
        if (feedback) {
          feedback.textContent = "Thanks for joining the Cozy Dispatch! We'll send our next Sunday room guide soon.";
          feedback.style.color = 'var(--brand-accent)';
        }
        form.reset();
      }
    });
  });

  document.querySelectorAll('.js-contact-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var action = form.getAttribute('action');
      if (!action || action === '#') {
        e.preventDefault();
        var feedback = form.querySelector('.contact-feedback');
        if (feedback) {
          feedback.textContent = "Thank you for reaching out! Please email hello@mialecozy.online for immediate inquiries.";
          feedback.style.color = 'var(--brand-accent)';
        }
        form.reset();
      }
    });
  });

  // 7. Lightweight Vanilla JS Hero Slider (replaces jQuery + Slick)
  var slider = document.querySelector('.banner-slider');
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    if (slides.length > 1) {
      var current = 0;
      var timer = null;

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'slick-arrow prevArrow';
      prevBtn.setAttribute('aria-label', 'Previous featured guide');
      prevBtn.innerHTML = '<i class="fas fa-arrow-left" aria-hidden="true"></i>';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'slick-arrow nextArrow';
      nextBtn.setAttribute('aria-label', 'Next featured guide');
      nextBtn.innerHTML = '<i class="fas fa-arrow-right" aria-hidden="true"></i>';

      slider.appendChild(prevBtn);
      slider.appendChild(nextBtn);

      function showSlide(idx) {
        current = (idx + slides.length) % slides.length;
        slides.forEach(function (s, i) {
          s.classList.toggle('is-active', i === current);
        });
      }

      function resetTimer() {
        if (timer) clearInterval(timer);
        timer = setInterval(function () { showSlide(current + 1); }, 6000);
      }

      prevBtn.addEventListener('click', function () {
        showSlide(current - 1);
        resetTimer();
      });

      nextBtn.addEventListener('click', function () {
        showSlide(current + 1);
        resetTimer();
      });

      slider.addEventListener('mouseenter', function () {
        if (timer) clearInterval(timer);
      });
      slider.addEventListener('mouseleave', resetTimer);

      showSlide(0);
      resetTimer();
    } else if (slides.length === 1) {
      slides[0].classList.add('is-active');
    }
  }

  // 8. Smooth Natural Scroll-Reveal Animations
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll('.post-card, .affiliate-card, .latest-spotlight-card, .featured-story-card, .compact-story-card, .social-tile, .dispatch-banner');
    revealTargets.forEach(function (el) {
      el.classList.add('reveal-up');
    });

    var observer = new IntersectionObserver(function (entries) {
      var delayIndex = 0;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var target = entry.target;
          target.style.transitionDelay = Math.min(delayIndex * 45, 225) + 'ms';
          target.classList.add('is-visible');
          delayIndex++;
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }
});
