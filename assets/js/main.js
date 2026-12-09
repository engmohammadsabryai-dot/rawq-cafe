/* ==========================================================================
   rawq-cafe — main.js
   سكربت صغير: قائمة الموبايل، الهيدر الثابت، المعرض، حركات الظهور،
   وحساب «مفتوح دلوقتي» بتوقيت القاهرة.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var $ = function (sel, root) { return (root || doc).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); };

  /* ---------------------------- الهيدر الثابت ---------------------------- */
  var header = $('.site-header');
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------- قائمة الموبايل --------------------------- */
  var drawer = $('#drawer');
  var burger = $('#burger');

  function openDrawer() {
    if (!drawer) return;
    drawer.setAttribute('open', '');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    doc.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.removeAttribute('open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    doc.body.style.overflow = '';
  }

  if (burger) burger.addEventListener('click', function () {
    drawer.hasAttribute('open') ? closeDrawer() : openDrawer();
  });
  $$('[data-close]').forEach(function (el) { el.addEventListener('click', closeDrawer); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  /* ------------------------------- المعرض ------------------------------- */
  var lightbox = $('#lightbox');
  var lightboxImg = $('#lightbox-img');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.removeAttribute('open');
    doc.body.style.overflow = '';
  }

  $$('.gallery button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = btn.getAttribute('data-full');
      var img = $('img', btn);
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxImg.alt = img ? img.alt : '';
      lightbox.setAttribute('open', '');
      doc.body.style.overflow = 'hidden';
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lightbox__close')) closeLightbox();
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
  }

  /* ------------------------- حركات الظهور بالتمرير ------------------------ */
  var revealables = $$('.reveal');
  if ('IntersectionObserver' in window && revealables.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* --------------------- تمييز رابط القسم الحالي --------------------- */
  var sections = $$('main section[id]');
  var navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------- «مفتوح دلوقتي» بتوقيت القاهرة ------------------------- */
  // المواعيد بتتغيّر من هنا لو العميل غيّرها (نفس القيم اللي في الجدول)
  var HOURS = {
    0: [8, 24], 1: [8, 24], 2: [8, 24], 3: [8, 24], 4: [8, 24], 5: [13, 24], 6: [8, 24]
  };

  function cairoNow() {
    // نقرا الساعة في القاهرة من غير ما نعتمد على توقيت جهاز الزائر
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    var out = {};
    parts.forEach(function (p) { out[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var h = parseInt(out.hour, 10) % 24;
    return { day: days[out.weekday], minutes: h * 60 + parseInt(out.minute, 10) };
  }

  try {
    var now = cairoNow();
    var today = HOURS[now.day] || HOURS[0];
    var open = now.minutes >= today[0] * 60 && now.minutes < today[1] * 60;

    var status = $('#open-status');
    var badge = $('#open-badge');
    var dot = $('#open-dot');

    if (status) status.textContent = open ? 'مفتوح دلوقتي' : 'مقفول دلوقتي';
    if (dot) dot.classList.toggle('dot--off', !open);
    if (badge) {
      badge.textContent = open
        ? 'مفتوح لحد ' + (today[1] === 24 ? '12 بالليل' : '12 بالليل')
        : 'بنفتح ' + (now.day === 5 ? '1 الضهر' : '8 الصبح');
    }

    // تمييز صف النهاردة في جدول المواعيد
    var row = $('.hours__table tr[data-day="' + now.day + '"]');
    if (row) row.classList.add('is-today');
  } catch (err) {
    /* لو المتصفح قديم، نسيب الحالة الافتراضية زي ما هي */
  }

  /* ------------------------------ سنة الفوتر ------------------------------ */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
