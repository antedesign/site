/**
 * Anté contact form -> email in our own inbox (Google Apps Script).
 *
 * The message is placed straight into the inbox of the Google account that runs this script, as
 * new, unread mail from the visitor (name and address as typed in the form), so it looks like any
 * other mail someone sent us, and "Reply" goes to the visitor. It never travels over the internet,
 * so it cannot land in spam. If that is not possible (see step 2 below) the script falls back to a
 * normal email from this account to RECIPIENT, which Gmail files under "Sent" when both are the
 * same address.
 *
 * FIRST TIME (about 5 minutes):
 *  1. Open https://script.google.com while signed in to the account that receives the mail
 *     (hello@antedesign.be). "New project", paste this whole file over the default code, save.
 *  2. In the left sidebar click "Services" (+), choose "Gmail API", click "Add".
 *  3. In the toolbar pick the function "testDelivery" and click "Run". Allow the permissions
 *     (Advanced > Go to ... (unsafe) > Allow). A test message appears in the inbox.
 *  4. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 *     Copy the "Web app" URL (ends in /exec) into assets/js/contact-form.js (ENDPOINT) and the
 *     form action in contact/index.html.
 *
 * UPDATING THIS CODE LATER: paste it over the old code, do steps 2 and 3 if they are new, then
 * Deploy > Manage deployments > pencil > Version: New version > Deploy. The /exec URL stays the same.
 *
 * What it does: it takes name, email and message from the form, checks them, and delivers them to
 * RECIPIENT. It can only ever deliver to RECIPIENT, so it cannot be used to mail anyone else.
 *
 * SPAM: three filters run before anything is delivered (README, "Contact form").
 *  1. Check code. The site's script (assets/js/contact-form.js) sends a code made from the time the
 *     page was opened and the seconds spent on it. No valid code, or sent within MIN_SECONDS: dropped.
 *     Bots that post straight to this /exec address cannot make the code. FORM_KEY must be the same
 *     here and in contact-form.js.
 *  2. Trap field. A hidden field ("website", and the old "_honey") that people never see: filled = bot.
 *  3. Known spammers. spamVerdict() drops anything named Robert Bon outright. A short line that only
 *     asks for "your price" (the same bot under another name, in any language) skips the inbox: it is
 *     filed under SPAM_LABEL, read, without a notification, in case a real person ever writes that.
 *     Add patterns in spamVerdict().
 * Dropped messages get the same "thank you" answer, so a bot cannot tell it was blocked.
 */

var RECIPIENT = 'hello@antedesign.be';
var INSERT_INTO_OWN_INBOX = true;   // true: put the message straight into this account's inbox as new mail
var LABEL_NAME = 'Website contact'; // label added to every message (empty = no label)
var SHEET_ID = '';                  // optional: id of a Google Sheet that keeps a copy of every message (empty = off)
var DAILY_LIMIT = 60;               // more messages than this in a day are dropped, so nobody can flood the inbox
var FORM_KEY = 'ante-contact-2026';  // must match FORM_KEY in assets/js/contact-form.js
var MIN_SECONDS = 3;                 // a person needs longer than this to fill in the form
var SPAM_LABEL = 'Website spam';     // suspected spam lands here, outside the inbox
var SPAM_DAILY_LIMIT = 20;           // more suspected spam than this in a day is dropped

function doPost(e) {
  var p = (e && e.parameter) || {};
  var wantsJson = p.ajax === '1';                     // the site's script asks for JSON, a plain form post gets a page
  try {
    if (p.website || p._honey) return reply(wantsJson, true);   // a bot filled the trap: pretend it worked, send nothing
    if (!validCheck(p)) return reply(wantsJson, true);           // not sent from our page, or too fast: same
    var name = clean(p.name, 120, true);
    var email = clean(p.email, 200, true);
    var message = clean(p.message, 5000, false);
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(wantsJson, false);
    var verdict = spamVerdict(name, message);
    if (verdict === 'drop') return reply(wantsJson, true);
    if (verdict === 'quiet') {
      if (underLimit('spam_', SPAM_DAILY_LIMIT)) fileAsSpam(name, email, message);
      return reply(wantsJson, true);
    }
    if (!underLimit('n_', DAILY_LIMIT)) return reply(wantsJson, false);

    deliver(name, email, message);
    if (SHEET_ID) SpreadsheetApp.openById(SHEET_ID).getSheets()[0].appendRow([new Date(), name, email, message]);
    return reply(wantsJson, true);
  } catch (err) {
    return reply(wantsJson, false);
  }
}

function doGet() {
  return ContentService.createTextOutput('The Anté contact form is running.');
}

/** Run this once from the editor (pick "testDelivery" in the toolbar, click Run): it asks for permission and a test message arrives. */
function testDelivery() {
  deliver('Test Persoon', 'test@example.com', 'This is a test message sent from the script editor.');
}

/** Run this from the editor to see the filters at work: it lists what would be blocked, and sends nothing. */
function testFilters() {
  var t = Date.now() - 20000;
  var cases = [
    ['real visitor', { name: 'Robert Janssens', email: 'r@example.com', message: 'Hi, we are building an AI tool for planners and would like to talk.', _t: String(t), _s: '20', _k: checksum(FORM_KEY + '|' + t + '|20') }],
    ['no check code (bot posting straight to the script)', { name: 'Anna', email: 'a@example.com', message: 'Hello' }],
    ['too fast', { name: 'Anna', email: 'a@example.com', message: 'Hello', _t: String(t), _s: '1', _k: checksum(FORM_KEY + '|' + t + '|1') }],
    ['trap field filled', { website: 'x', name: 'Anna', email: 'a@example.com', message: 'Hello' }],
    ['Robert Bon', { name: 'Robertbon', email: 'x@gmail.com', message: 'Sveiki, aš norėjau sužinoti jūsų kainą.', _t: String(t), _s: '20', _k: checksum(FORM_KEY + '|' + t + '|20') }],
    ['price bot, other name', { name: 'Andrewdicum', email: 'y@gmail.com', message: 'Hallo, ich wollte Ihren Preis wissen.', _t: String(t), _s: '20', _k: checksum(FORM_KEY + '|' + t + '|20') }]
  ];
  cases.forEach(function (c) {
    var p = c[1];
    var result = (p.website || p._honey || !validCheck(p)) ? 'dropped' : ({ drop: 'dropped', quiet: 'to "' + SPAM_LABEL + '"' }[spamVerdict(p.name, p.message)] || 'inbox');
    Logger.log(result + '  <-  ' + c[0]);
  });
}

/** True when the message carries a valid check code from assets/js/contact-form.js and took long enough. */
function validCheck(p) {
  var t = String(p._t || ''), s = String(p._s || ''), k = String(p._k || '');
  if (!/^\d{12,14}$/.test(t) || !/^\d{1,7}$/.test(s) || !/^[0-9a-f]{8}$/.test(k)) return false;
  if (Number(s) < MIN_SECONDS) return false;
  return checksum(FORM_KEY + '|' + t + '|' + s) === k;
}

/** FNV-1a, 32 bit, as hex. The same function is in assets/js/contact-form.js. */
function checksum(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
}

/**
 * Known contact-form spam. The "Robert Bon" bot sends one short line, "Hi, I wanted to know your price",
 * in a different language and from a new address each time, under names like Robertbon or Andrewdicum.
 * Matching on the address is useless, so this matches the name and the line itself.
 * Returns 'drop' (never deliver), 'quiet' (file under SPAM_LABEL, outside the inbox) or '' (fine).
 */
function spamVerdict(name, message) {
  if (/robert\s*bon/i.test(String(name))) return 'drop';
  var m = String(message).toLowerCase();
  if (m.length > 160) return '';                          // the bot only ever sends one short line
  var price = [
    'your price', 'know the price', 'price list', 'pricelist',
    'uw prijs', 'jullie prijs', 'je prijs', 'ihren preis', 'ihre preise', 'votre prix', 'vos prix',
    'su precio', 'tu precio', 'seu preço', 'o preço', 'il prezzo', 'vostro prezzo', 'twoją cenę', 'wasza cena', 'cenę',
    'jūsų kainą', 'kainą', 'cenu', 'cenik', 'hinnan', 'hintaa', 'prisen', 'priset', 'fiyatınızı', 'fiyat',
    'прайс', 'цену', 'ціну', 'цената', 'τιμή', 'τιμές', 'מחיר', 'سعر', 'قیمت', 'दाम', 'कीमत', '价格', '價格', '価格', '가격'
  ];
  for (var i = 0; i < price.length; i++) if (m.indexOf(price[i]) !== -1) return 'quiet';
  return '';
}

/** Files a suspected spam message under SPAM_LABEL: not in the inbox, already read, no notification. */
function fileAsSpam(name, email, message) {
  try {
    Gmail.Users.Messages.insert(
      { raw: Utilities.base64EncodeWebSafe(rawMessage(name, email, message), Utilities.Charset.UTF_8), labelIds: [labelId(SPAM_LABEL)] },
      'me'
    );
  } catch (err) {
    // no Gmail API service: suspected spam is simply not kept
  }
}

function deliver(name, email, message) {
  if (INSERT_INTO_OWN_INBOX) {
    try {
      insertIntoInbox(name, email, message);
      return;
    } catch (err) {
      // The Gmail API service is not added yet, or not allowed: fall back to a normal email below.
    }
  }
  MailApp.sendEmail({
    to: RECIPIENT,
    replyTo: email,
    name: 'antedesign.be',
    subject: subjectFor(name),
    body: plainBody(name, email, message),
    htmlBody: htmlBody(name, email, message)
  });
}

function insertIntoInbox(name, email, message) {
  var labelIds = ['INBOX', 'UNREAD'];
  try {
    var id = labelId(LABEL_NAME);
    if (id) labelIds.push(id);
  } catch (err) {
    // the label is a nicety, the message is not
  }
  Gmail.Users.Messages.insert(
    { raw: Utilities.base64EncodeWebSafe(rawMessage(name, email, message), Utilities.Charset.UTF_8), labelIds: labelIds },
    'me'
  );
}

function labelId(name) {
  if (!name) return null;
  var labels = Gmail.Users.Labels.list('me').labels || [];
  for (var i = 0; i < labels.length; i++) if (labels[i].name === name) return labels[i].id;
  return Gmail.Users.Labels.create({ name: name, labelListVisibility: 'labelShow', messageListVisibility: 'show' }, 'me').id;
}

function rawMessage(name, email, message) {
  var CRLF = '\r\n';
  var boundary = 'ante-' + Utilities.getUuid();
  function b64(s) { return Utilities.base64Encode(s, Utilities.Charset.UTF_8); }
  function word(s) { return '=?UTF-8?B?' + b64(s) + '?='; }
  function wrap(s) { return s.replace(/(.{76})/g, '$1' + CRLF); }
  return [
    'From: ' + word(name) + ' <' + email + '>',
    'To: ' + RECIPIENT,
    'Reply-To: ' + email,
    'Subject: ' + word(subjectFor(name)),
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <' + Utilities.getUuid() + '@antedesign.be>',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    '',
    '--' + boundary,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap(b64(plainBody(name, email, message))),
    '--' + boundary,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap(b64(htmlBody(name, email, message))),
    '--' + boundary + '--',
    ''
  ].join(CRLF);
}

function subjectFor(name) {
  return 'New message via antedesign.be from ' + name;
}

function plainBody(name, email, message) {
  return 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message + '\n\n(Sent through the contact form on antedesign.be)';
}

function htmlBody(name, email, message) {
  return '<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">' +
    '<tr><td><b>Name</b></td><td>' + esc(name) + '</td></tr>' +
    '<tr><td><b>Email</b></td><td><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></td></tr>' +
    '<tr><td valign="top"><b>Message</b></td><td>' + esc(message).replace(/\n/g, '<br>') + '</td></tr>' +
    '</table><p style="font-family:Arial,sans-serif;font-size:12px;color:#777">Sent through the contact form on antedesign.be</p>';
}

function clean(value, max, singleLine) {
  var s = String(value == null ? '' : value);
  s = singleLine ? s.replace(/[\u0000-\u001F\u007F]+/g, ' ') : s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return s.trim().slice(0, max);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function underLimit(prefix, limit) {
  var cache = CacheService.getScriptCache();
  var key = prefix + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
  var n = Number(cache.get(key) || 0);
  if (n >= limit) return false;
  cache.put(key, String(n + 1), 86400);
  return true;
}

function reply(json, ok) {
  if (json) {
    return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
  }
  var title = ok ? 'Thank you.' : 'That did not go through.';
  var text = ok ? 'Your message is on its way. We respond within one working day.' : 'Please email us at hello@antedesign.be.';
  return HtmlService.createHtmlOutput(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.5rem;line-height:1.6;color:#28292B">' +
    '<h1 style="margin:0 0 .5rem">' + title + '</h1><p>' + text + '</p>' +
    '<p><a href="https://antedesign.be/" style="color:#206A5B">Back to antedesign.be</a></p></body>'
  );
}
