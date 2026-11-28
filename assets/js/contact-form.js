/* Contact form: sends the message as an email without leaving the page.
   The form posts to the Google Apps Script in scripts/contact-mail.gs, which puts it in the inbox of
   hello@antedesign.be.

   Spam protection (see README, "Contact form"):
   - The address of the script is only here, not in the HTML, so bots that read the page's <form>
     find nothing to post to.
   - Every message carries a check code (_k) made from the time the page was opened (_t) and the
     number of seconds the visitor spent on it (_s). The script recomputes it with the same recipe
     and drops anything without a valid code, or sent within 3 seconds. Bots that post straight to
     the script cannot make the code.
   - The hidden field "website" is a trap: people never see it, bots fill it. */
(function () {
  var form = document.getElementById('contact-form');
  var status = document.getElementById('contact-status');
  if (!form || !status || !window.fetch || !window.FormData || !window.URLSearchParams) return;

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbw_ErQseu_VXnVbTl-THyuH3fmOZwlGD7SpRVYpUba9ZHGMfRX21gWORWTcXTFKl-ENfg/exec';
  var FORM_KEY = 'ante-contact-2026';     // must match FORM_KEY in scripts/contact-mail.gs
  var openedAt = Date.now();

  var NL = document.documentElement.lang === 'nl';
  var button = form.querySelector('button[type="submit"]');
  var label = button.textContent;

  /* FNV-1a, 32 bit, as hex. The same function is in scripts/contact-mail.gs. */
  function check(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function say(kind, html) {
    status.className = 'form-status form-status--' + kind;
    status.innerHTML = html;
    status.hidden = false;
  }

  function done() {
    form.hidden = true;
    var intro = form.previousElementSibling;                    // "Fill out the form below ..."
    if (intro && intro.tagName === 'P') intro.hidden = true;
    say('ok', NL ? '<strong>Bedankt.</strong> Je bericht is onderweg. We antwoorden binnen één werkdag.' : '<strong>Thank you.</strong> Your message is on its way. We respond within one working day.');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.querySelector('[name="website"]').value) { done(); return; }   // a bot filled the trap

    button.disabled = true;
    button.textContent = NL ? 'Bezig met versturen...' : 'Sending...';
    status.hidden = true;

    var seconds = Math.round((Date.now() - openedAt) / 1000);
    var params = new URLSearchParams();
    params.append('ajax', '1');
    new FormData(form).forEach(function (value, key) { params.append(key, value); });
    params.append('_t', String(openedAt));
    params.append('_s', String(seconds));
    params.append('_k', check(FORM_KEY + '|' + openedAt + '|' + seconds));

    /* no-cors: Google's answer cannot be read, but the request is delivered. A network failure still rejects. */
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: params })
      .then(done)
      .catch(function () {
        button.disabled = false;
        button.textContent = label;
        say('error', NL ? 'Dat is niet gelukt. Mail ons op <a href="mailto:hello@antedesign.be">hello@antedesign.be</a> of <a href="https://cal.com/ante-design/30min" target="_blank" rel="noopener">plan een gesprek</a>.' : 'That did not go through. Please email us at <a href="mailto:hello@antedesign.be">hello@antedesign.be</a> or <a href="https://cal.com/ante-design/30min" target="_blank" rel="noopener">book a call</a>.');
      });
  });
})();
