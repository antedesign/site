/* ============================================================
   insights.js — behaviour for Anté Insights article pages
   Three independent pieces, each a no-op if its markup is absent:
     1. reading progress bar
     2. table-of-contents scrollspy
     3. copy-to-clipboard for the closing prompt
   No dependencies. Safe to load on the index page too.
   ============================================================ */
(function () {
  'use strict';

  /* ── 0. Taal: Engels of Nederlands ───────────────────────
     Een klein script in de <head> kiest de taal voor de pagina toont: ?lang=, anders de pagina
     van onze site waar je vandaan komt, anders je laatste keuze, anders Engels.
     Enkel pagina's met data-nl-title hebben ook een Nederlandse tekst. */
  var root = document.documentElement;
  var titleEn = document.title;
  var titleNl = root.getAttribute('data-nl-title');

  function setLang(lang, persist) {
    if (lang === 'nl') root.setAttribute('data-lang', 'nl');
    else root.removeAttribute('data-lang');
    if (titleNl) {
      root.lang = lang;
      document.title = lang === 'nl' ? titleNl : titleEn;
    }
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', on ? 'true' : 'false');
      else if (on) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    // de taal reist mee naar de andere pagina's van Insights
    document.querySelectorAll('a[href^="/insights/"]:not([hreflang])').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('href').split('?')[0] + (lang === 'nl' ? '?lang=nl' : ''));
    });
    if (!persist) return;
    try { localStorage.setItem('ante-lang', lang); } catch (e) { /* private mode */ }
    try {
      var u = new URL(location.href);
      u.searchParams.set('lang', lang);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
    window.dispatchEvent(new Event('resize'));
  }

  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      setLang(b.getAttribute('data-set-lang'), true);
      var pop = b.closest('.pop');
      if (pop) pop.open = false;
    });
  });
  setLang(root.getAttribute('data-lang') === 'nl' ? 'nl' : 'en', false);

  /* witte balk: altijd de volgende maand, zoals in site.js, maar hier in 2 talen */
  var MAANDEN = {
    en: 'January February March April May June July August September October November December'.split(' '),
    nl: 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ')
  };
  document.querySelectorAll('.balk[lang]').forEach(function (b) {
    var m = MAANDEN[b.getAttribute('lang')], t = b.firstChild;
    if (m && t) t.data = t.data.replace(RegExp('(cases? in )(' + m.join('|') + ')'), '$1' + m[(new Date().getMonth() + 1) % 12]);
  });

  /* ── 1. Reading progress ─────────────────────────────── */
  var bar = document.querySelector('.progress-bar');
  var article = document.querySelector('.article-body');

  if (bar && article) {
    var ticking = false;

    function updateProgress() {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var pct = total <= 0 ? 1 : (-rect.top) / total;
      if (pct < 0) pct = 0;
      if (pct > 1) pct = 1;
      bar.style.width = (pct * 100).toFixed(2) + '%';
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateProgress();
  }

  /* ── 2. Table of contents scrollspy ──────────────────── */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc a[href^="#"]')
  );

  if (tocLinks.length) {
    var targets = tocLinks
      .map(function (link) {
        var el = document.getElementById(link.getAttribute('href').slice(1));
        return el ? { link: link, el: el } : null;
      })
      .filter(Boolean);

    if (targets.length) {
      var spyTicking = false;

      function updateSpy() {
        var current = targets[0];
        for (var i = 0; i < targets.length; i++) {
          if (targets[i].el.getBoundingClientRect().top <= 230) {
            current = targets[i];
          }
        }
        tocLinks.forEach(function (l) { l.classList.remove('is-current'); });
        current.link.classList.add('is-current');
        spyTicking = false;
      }

      window.addEventListener('scroll', function () {
        if (spyTicking) return;
        spyTicking = true;
        window.requestAnimationFrame(updateSpy);
      }, { passive: true });

      updateSpy();
    }
  }

  /* ── 3. Copy the closing prompt ──────────────────────── */
  var copyBtn = document.querySelector('[data-copy-prompt]');
  var promptEl = document.getElementById('prompt-text');
  var note = document.querySelector('.prompt-note');
  var noteTimer;
  var nlPagina = root.hasAttribute('data-vast') && root.lang === 'nl';
  var GEKOPIEERD = nlPagina ? 'Gekopieerd. Plak hem in ChatGPT, Claude of Gemini.' : 'Copied. Paste it into ChatGPT, Claude or Gemini.';
  var MISLUKT = nlPagina ? 'Kopiëren lukte niet. Selecteer de tekst hierboven.' : 'Copy did not work. Select the text above instead.';

  function flashNote(message) {
    if (!note) return;
    note.textContent = message;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { note.textContent = ''; }, 4000);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn && promptEl) {
    copyBtn.addEventListener('click', function () {
      var text = promptEl.textContent;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { flashNote(GEKOPIEERD); },
          function () {
            flashNote(legacyCopy(text)
              ? GEKOPIEERD
              : MISLUKT);
          }
        );
      } else {
        flashNote(legacyCopy(text)
          ? GEKOPIEERD
          : MISLUKT);
      }
    });
  }
}());
