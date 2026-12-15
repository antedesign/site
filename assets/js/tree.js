/* Beslisboom op /approach/: twee ja/nee-vragen → het juiste startpunt. */
(function () {
  'use strict';
  var root = document.getElementById('tree');
  if (!root) return;
  var steps = root.querySelectorAll('.tree-step');
  var title = document.getElementById('tree-title');
  var text = document.getElementById('tree-text');
  var eyebrow = document.getElementById('tree-eyebrow');
  var cta = document.getElementById('tree-cta');
  var reset = document.getElementById('tree-reset');
  var initial = { t: title.textContent, p: text.textContent };
  var NL = document.documentElement.lang === 'nl'; // /nl/ pages: Dutch strings

  var OUT = NL ? {
    scan: ['Begin met de opportuniteitsscan.', 'Je bent nog niet met AI begonnen. We zoeken waar beginnen zinvol is.'],
    together: ['We kiezen samen de stap die past.', 'Je bent met AI gestart, maar ziet de return er nog niet van. We bekijken wat je hebt en kiezen samen de stap die past. De stappen blijven dezelfde; we stemmen ze af op waar je staat.'],
    ready: ['Je ziet de return al.', 'Wil je een tweede blik op wat de volgende stap is, dan is het gesprek gratis.']
  } : {
    scan: ['Start with the Opportunity scan.', "You haven't started with AI yet. We find where it makes sense to begin."],
    together: ['We pick the step together.', "You've started with AI, but don't see the return yet. We look at what you have and, together, pick the step that fits. The steps stay the same; we scale them to where you stand."],
    ready: ['You already see the return.', 'If you want a second look at what the next step is, the review call is free.']
  };

  function setStep(n) {
    steps.forEach(function (s, i) {
      var active = i + 1 <= n;
      s.setAttribute('aria-disabled', active ? 'false' : 'true');
      s.classList.toggle('is-current', i + 1 === n);
      s.querySelectorAll('.tree-btn').forEach(function (b) { b.disabled = !(i + 1 === n); });
    });
  }
  function show(key) {
    eyebrow.textContent = NL ? 'Jouw startpunt' : 'Your starting point';
    title.textContent = OUT[key][0];
    text.textContent = OUT[key][1];
    cta.hidden = false;
    reset.hidden = false;
    steps.forEach(function (s) { s.classList.remove('is-current'); s.querySelectorAll('.tree-btn').forEach(function (b) { b.disabled = true; }); });
  }

  root.addEventListener('click', function (e) {
    var btn = e.target.closest('.tree-btn');
    if (!btn || btn.disabled) return;
    var step = +btn.closest('.tree-step').dataset.step;
    btn.closest('.tree-answers').querySelectorAll('.tree-btn').forEach(function (b) { b.classList.toggle('is-picked', b === btn); });
    var yes = btn.dataset.a === 'yes';
    if (step === 1) { yes ? setStep(2) : show('scan'); }
    else { show(yes ? 'ready' : 'together'); }
  });

  reset.addEventListener('click', function () {
    root.querySelectorAll('.tree-btn').forEach(function (b) { b.classList.remove('is-picked'); });
    title.textContent = initial.t; text.textContent = initial.p;
    cta.hidden = true; reset.hidden = true;
    setStep(1);
  });
})();
