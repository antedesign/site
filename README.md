# Anté — antedesign.be

Static website for Anté, an innovation agency that helps companies put their time, money and energy into what really matters. Built as plain HTML/CSS/JS — no build step required.

---

## Folder structure

```
/
├── index.html              Home page
├── approach/index.html     Approach: the three services
├── cases/index.html        Cases
├── example/index.html      Example product definition (one A4, prints to one page)
├── check/index.html        AI Product Check (ten questions, first read)
├── insights/index.html     Insights (blog) index, teardowns, tools
│   └── <slug>/index.html   One folder per post
├── about/index.html        About page
├── contact/index.html      Contact page
├── film/                   The Anté film: live page, scenes in film.js, see film/README.md
├── scorecard/index.html    Old assessment, now a redirect to /check/ (not in the sitemap)
├── 404.html                Page not found (GitHub Pages serves it for every unknown address, so all paths are absolute, noindex)
├── tools/                  Three interactive tools, behind an email layer
├── privacy/ terms/ cookies/  Legal pages
├── assets/
│   ├── css/
│   │   ├── shared.css      All design tokens, components, utilities
│   │   ├── intro.css       Home opening: the film full screen, only loaded on the home page
│   │   ├── insights.css    Blog-only styles, layered on shared.css
│   │   └── starter-kit.css Extras for the ICM starter kit post (language switch, tabs)
│   ├── js/
│   │   ├── intro.js        Home opening: iframe with /film/, skip, ?intro=0 and ?film=20
│   │   ├── reveal.js       Scroll fade-in (IntersectionObserver), for .reveal and .reveal-group (a group animates its children, e.g. the advantage cards and the cost graph)
│   │   ├── timeline.js     Approach: the phase timeline that fills while you scroll; re-scrolls to #phase-N once the fonts have loaded
│   │   ├── tab-title.js    Home: a calm tab title while the visitor is on another tab (data-away attribute)
│   │   ├── nav.js          Mobile menu
│   │   ├── check.js        The AI Product Check flow
│   │   ├── tree.js         Decision tree on the Approach page
│   │   ├── gate.js         Email layer in front of the tools
│   │   ├── insights.js     Reading progress, TOC, copy-prompt button
│   │   └── starter-kit.js  EN/NL switch, use-case tabs, multi-prompt copy buttons
│   ├── downloads/          Files offered for download (ICM test folder zips, EN and NL)
│   └── images/
│       ├── web/            Web-sized photos (1400 px cases, 900 px portraits) used by the pages
│       ├── timeline-*.jpg  The three photos in the Approach timeline
│       ├── og-default.jpg  Default social image, 1200x630, for every page without its own cover
│       ├── apple-touch-icon.png  180x180 icon, made from favicon.png
│       ├── insights/       Post covers (.svg for the page, .png for social)
│       └── (originals)     phase-0*.jpg and founder-*.JPG are full-size originals, not referenced by any page
├── scripts/                Post builder and checks (see Insights below), film-render.js (MP4 of /film/), contact-mail.gs (contact form, see below), og-image/ (share image)
├── sitemap.xml             Add one <url> block per new post
├── robots.txt              Open to all crawlers; AI crawlers are named explicitly as allowed
├── llms.txt                Plain summary of Anté and its key pages for AI assistants (only facts that are on the site)
├── CNAME                   antedesign.be
└── README.md
```

The site is in English, with a Dutch version of the key pages under `/nl/`.

### Dutch version (`/nl/`)

| EN | NL |
|---|---|
| `/` | `/nl/` |
| `/approach/` | `/nl/aanpak/` |
| `/cases/` | `/nl/cases/` |
| `/example/` | `/nl/voorbeeld/` |
| `/check/` | `/nl/check/` |
| `/about/` | `/nl/over-ons/` |
| `/contact/` | `/nl/contact/` |

Insights, the tools and the legal pages are English only; the Dutch pages link to them.

- **Every pair is one page in two languages.** Change one, change the other in the same commit:
  text, order, sections, images, buttons. `python3 scripts/check-nl.py` compares the structure of
  every pair, the switch, the hreflang lines and the sitemap, and runs on GitHub on every push
  (`.github/workflows/check-nl.yml`). The rules are in `CLAUDE.md`.
- **`hreflang`**: both pages of a pair carry the same three lines (`en`, `nl`, `x-default` = EN)
  under the canonical, and `sitemap.xml` lists the same three per URL. That is how Google shows
  a Dutch searcher the Dutch page. There is no automatic redirect on browser language: Google
  advises against it, because its crawler would never see the other version.
- **The switch**: `.lang-switch`, a small EN | NL pill just below the nav bar at its right edge,
  inside `<nav>` so it moves with it. The active language is filled (`is-active`); the other links to
  the same page in that language. English pages without a Dutch version link to `/nl/`. The mobile
  menu also has a plain link (`.mobile-menu-lang`).
- **Scripts**: `tree.js`, `check.js` and `contact-form.js` read `<html lang>`; with `lang="nl"` they
  use their Dutch strings. The Check stores `lang` with the answers for reference; the review in
  ante-base reads the language from the answers themselves and writes the report in it.
- **Paths** on `/nl/` pages are absolute (`/assets/...`).
- **Tone**: `je`-vorm (a proposal, not yet decided), service names stay English as proper names,
  the tagline "Decide before you build." stays English.

---

## How to edit text

Every page is a plain HTML file. Open it in any text editor, find the text between the tags, change it, save, push.

| Page | File | What's in it |
|---|---|---|
| Home | `index.html` | Hero, photo strip and proof line, "Product definition, not process automation" with three advantage cards, "From early idea to clear product definition" with the cost card, closing CTA. The testimonials block is commented out until there are real quotes. JSON-LD: Organization (with `knowsAbout`, `contactPoint`, `makesOffer`) and WebSite |
| Approach | `approach/index.html` | The three services (numbered cards), "Where do you start?" tree, who it is for, "Scaled to fit", "This is what you get" (the example), the timeline "One phase, or all three." (`#phase-1` to `#phase-3`), closing CTA. JSON-LD: WebPage, breadcrumb, one Service per service (with `audience`) |
| Cases | `cases/index.html` | The two cases and a photo grid |
| Example | `example/index.html` | The "what the team started with" block and the full one-page definition |
| Check | `check/index.html` | The nine-question flow, the team answers side by side, and the thanks. The engine is private: ante-base `20-marketing/free-tools/ai-product-check/` |
| About | `about/index.html` | Why Anté exists, team, "Why we know AI from the inside.", CTA. JSON-LD: one Person per team member (`description` and `knowsAbout` follow the text on the page), breadcrumb |
| Contact | `contact/index.html` | Booking card (cal.com link), contact form (sent as an email, see below) |
| Insights | `insights/index.html` | Hero, featured post, what's coming, teardowns, tools, CTA |


### Page head, search and AI findability

Every page has a unique `<title>` and meta description, a `canonical` link, `og:` and `twitter:` tags
(default image `assets/images/og-default.jpg`), the favicon and the apple-touch-icon. The Metricool
script sits at the end of `<head>`. Every indexable page also carries JSON-LD: a page type (`WebPage`, `CollectionPage`,
`ContactPage`), a `BreadcrumbList`, and a link to `#organization` on the home page. Cases, Example,
Check, Contact and the three tools got theirs on 2026-11-22. Rule: the schema only says what the
page itself says. When the text changes, change the schema with it.

When you add a page: give it the same set, add it to
`sitemap.xml` and, if it is a key page, to `llms.txt`. A page that should not be found gets
`<meta name="robots" content="noindex">` and stays out of the sitemap.

**The home headline lives in more places than the hero.** When it changes, search the site for the old
wording: the `<title>`, `og:` and `twitter:` titles and description of `index.html`, the `og:image:alt`
on every page, the JSON-LD description, `llms.txt`, and the one-line company description ("helps companies
define products with AI at their core", repeated in the privacy page, the cookie and terms descriptions, the
two Insights author blocks and `scripts/build-post.py`). The headline is also drawn into the share image:
edit `scripts/og-image/og.html`, then run `node scripts/og-image/og.js` (needs Playwright and internet for the
fonts; pass a path to write elsewhere first). The film closes on the same line (`film/film.js`). The wording
is a decision, not a style choice: "We help you define", never "We define", because the product is defined
with the client and Anté guides the process (ante-base `10-admin/beslissingen.md`, 2026-11-22).

---

## Insights (the blog)

One post per folder: `insights/<slug>/index.html`. No build step, no CMS. Each
post is a self-contained HTML file using `shared.css` plus `insights.css`.

**To write a new post, run `/insights-post` in Claude Code.** The skill lives in
`.claude/skills/insights-post/` and contains:

| File | What it is |
|---|---|
| `SKILL.md` | The full procedure: research, voice rules, structure, checklists |
| `TOPICS.md` | The topic backlog, grouped into clusters, with target searches |
| `make-cover-png.py` | Renders a cover SVG to the PNG that social platforms need |

`/insights/double-diamond-design-process/index.html` is the reference
implementation. Copy it to start a new post rather than writing markup fresh.

### Bilingual posts (EN / NL)

`/insights/icm-starter-kit/` is the one post with a language switch. Every
translatable element carries `lang="en"` or `lang="nl"`, and `starter-kit.css`
hides the one that is not active. The choice is remembered in `localStorage`
and can be forced with `?lang=nl`. Search engines see the English text first,
and the schema is English only. A post that needs to rank in Dutch should get
its own URL instead.

The starter kit post also has an animated cover (`data-hero`, four layers),
steppers (`data-stepper`) for the agent explanation, the five-step build-up of
ICM and the three use cases, use-case tabs and collapsible tool groups, all
driven by `assets/js/starter-kit.js`. The visual explainers (`v-*`, `qmap`,
`reasons`, `limit-grid`, `diag`) are plain HTML and CSS in `starter-kit.css`.

The page ends with one Downloads block (`#downloads`) that combines the
test-folder download and the copy-the-prompt card. Anchors that must keep
working: `#use-cases`, `#download`, `#prompt`, `#tools`, `#faq`, `#sources`. The two zips in
`assets/downloads/` contain fictional, plain-markdown content, and each holds
the same starter prompt as the page (EN and NL). If you change the prompt on
the page, rebuild both zips. There is no slides download for now.

The page loads its stylesheet and script as `starter-kit.css?v=<hash>` and
`starter-kit.js?v=<hash>`. GitHub Pages lets browsers keep every file for ten
minutes (`Cache-Control: max-age=600`), so right after a deploy a browser can
pair the new HTML with an old stylesheet and show the page unstyled. When you
change either file, also change its `v` value in
`insights/icm-starter-kit/index.html`: use the first ten characters of
`sha1sum assets/css/starter-kit.css` (or of `starter-kit.js`).


### The every-other-night routine

A scheduled Claude Code routine publishes one post every other night, from topics you approve.

| Piece | Where | What it does |
|---|---|---|
| Topic queue | `.claude/skills/insights-post/QUEUE.md` | 28 topics. **Tick `[x]` to approve.** Order is priority. Published lines get a `PUBLISHED` marker. |
| Procedure | `.claude/skills/insights-post/AUTOPOST.md` | What the routine does, step by step, including the research and review prompts. |
| Source of a post | `posts-src/<slug>.json` + `.research.md` + `.review.md` | The text, the verified-claims table and the reviewer's verdict. Generated HTML is never edited by hand. |
| Renderer | `scripts/build-post.py` | Page, cover (SVG + PNG), index card, sitemap, queue status. |
| Gates | `scripts/check-post.py` | Voice rules, length, structure, firewall terms, numbers traceable to research, JSON-LD, links return 200. |
| Guardrails | `.claude/skills/insights-post/GUARDRAILS.md` | 16 numbered rules: confidentiality (nothing internal, and nothing on the private term list), copyright and attribution, people and companies, scope and safety. |
| Private term list | `~/.config/ante-site/firewall-terms.txt`, **not in this repository** | Terms that fail a post in any file it touches. A missing, empty or incomplete list stops the check with exit code 2. See "The private term list" below. |
| Settings | `posts-src/config.json` | `"autopublish": false` makes the routine open a pull request and stop, for review before anything goes live. |

**The private term list.** This repository is public and GitHub Pages publishes its files, so the
list never goes in here (`.gitignore` blocks the file name). `check-post.py` reads it from
`~/.config/ante-site/firewall-terms.txt`, or from the path in the environment variable
`ANTE_FIREWALL_TERMS_FILE`. A machine or cloud environment without the list cannot check or publish
a post: put the file there first, by hand. `python3 scripts/check-post.py --selftest` must print
`PASS selftest`. A hit is reported as a line number in the list, never as the term. Format: one
term per line, `#` for a comment, a plain line matches anywhere in any case, `=` in front matches
one exact word.

Nothing is published unless a topic is approved, the scripted gates pass (including a scope guard
that fails if any file outside the post's own set changed) and three independent agents all say PASS:
one for confidentiality and privacy, one for sources and copyright (it opens the key sources), one for
editorial quality. Anything else leaves an open pull request with the reason. To unpublish a post,
revert its pull request. The featured post at the top of the Insights page is edited by hand and
is never touched by the routine; new posts appear under "Already published".

Site-wide nav or footer changes: also update `scripts/shell/nav.html` and `scripts/shell/footer.html`.

### Three rules that matter

1. **Nothing from the internal Anté repository goes on this site.** No client
   names, no project detail, no internal strategy. Posts are built from public
   sources plus original reasoning. This is why the whole publishing system
   lives in this repo and not in the other one.
2. **Every factual claim needs a source that was actually opened**, and every
   URL in a Sources list must return 200 before the post ships.
3. **Every post ends with a prompt** the reader can paste into their own AI.

### Doing it every week

Set up a Routine in Claude Code on the web pointing at this repository, with a
prompt along the lines of:

> Run /insights-post. Take the next topic from TOPICS.md, verify it against
> primary sources, and open a PR. Do not read from any other repository.

Review the PR before merging. The research and the markup can be automated. The
judgement about whether the claim is true and worth making cannot.

### After publishing

- [ ] `sitemap.xml`: add the post, bump `<lastmod>` on `/insights/`
- [ ] Resubmit the sitemap in Google Search Console
- [ ] The `og:image` must point at the **PNG**, never the SVG

---

## Gating the prompt behind an email capture (later)

The closing prompt is deliberately built as one self-contained block
(`.prompt-block` in `insights.css`) so it can be gated without touching the
article. When you are ready:

1. Keep the `<h2>`, the eyebrow and the intro paragraph visible, so the page
   still makes sense to a reader and to a crawler.
2. Wrap everything from `.prompt-pre` down in the gate.
3. Do not gate it with `display: none` alone. Hidden-but-present text that a
   crawler can read and a visitor cannot is exactly what search engines
   penalise. Inject the prompt after the form is submitted instead.

---

## How to add or replace an image

1. Drop the file into `assets/images/` — use lowercase filenames with hyphens, no spaces, no accents. Example: `workshop-hero.jpg`
2. Find the matching `<div class="placeholder ...">` in the HTML file
3. Replace the whole `<div class="placeholder ...">...</div>` block with an `<img>` tag:

```html
<img src="/assets/images/workshop-hero.jpg" alt="Workshop session" class="hero-img">
```

4. Add a matching rule in `shared.css` if you need specific sizing (e.g. `border-radius: var(--radius-img)`).

### Placeholder labels and what they map to

| Label | File | Notes |
|---|---|---|
| `[WORKSHOP PHOTO — hero]` | `index.html` | 4:5 ratio, right column of hero |
| `[CASE PHOTO 1-6]` | `index.html` | 4:5 ratio, case grid |
| `[LOGO 1-5]` | `index.html` | Trust bar logos |
| `[FOUNDER PORTRAIT - JUSTIN]` | `about/index.html` | 1:1 square |
| `[FOUNDER PORTRAIT - JOLAN]` | `about/index.html` | 1:1 square |
| `[TESTIMONIAL 1-3]` | `index.html` | Quote, name, company |

---

## How to change brand colors

Open `assets/css/shared.css`. All colors are in the `:root` block at the very top:

```css
:root {
  --white:      #FFFFFF;
  --charcoal:   #28292B;
  --spruce:     #206A5B;
  --frosted:    #9CE3F8;
  --rule:       rgba(40, 41, 43, 0.08);
  --ink-soft:   rgba(40, 41, 43, 0.6);
  --ink-muted:  rgba(40, 41, 43, 0.4);
}
```

Change the value, save, push. Every component that uses that token updates automatically.

---

## How to change spacing rhythm

Spacing tokens are also in the `:root` block of `assets/css/shared.css`:

```css
:root {
  --space-section: clamp(96px, 14vw, 180px);   /* between top-level sections */
  --space-block:   clamp(48px, 7vw, 96px);     /* between blocks within a section */
  --space-stack:   32px;                        /* heading to body */
  --space-tight:   16px;                        /* closely related items */
  --hero-pad-top:    clamp(120px, 16vw, 200px);
  --hero-pad-bottom: clamp(96px, 12vw, 160px);
}
```

---

## Contact form

The form on `/contact/` ends up in the inbox of `hello@antedesign.be`. A Google Apps Script (`scripts/contact-mail.gs`) places each message straight into that inbox as new, unread mail from the visitor, labelled "Website contact", so "Reply" goes to the visitor. It never travels over the internet, so it cannot land in spam, and no third party is involved. (Sending a mail from `hello@` to `hello@` would only show up under "Sent", which is why the script inserts the message instead.) `assets/js/contact-form.js` posts the form without leaving the page and shows a thank-you, or an error with the email address and the booking link as alternatives. Without JavaScript the form cannot be sent; a `<noscript>` line points to the email address instead.

**Spam.** In November 2026 a bot ("Robert Bon": "Hi, I wanted to know your price", in a new language and from a new address every time) flooded the form. Three layers stop it, set up on 2026-11-28:

1. **No address in the HTML.** The `<form>` has no `action`. Bots that read the page's form find nothing to post to; the script address lives only in `contact-form.js`.
2. **Check code.** `contact-form.js` sends the time the page was opened (`_t`), the seconds spent on it (`_s`) and a code made from both (`_k`). The Apps Script recomputes the code and silently drops anything without a valid one, or sent within 3 seconds. Bots that post straight to the script cannot make it. `FORM_KEY` must be the same in `contact-form.js` and `contact-mail.gs`; change one, change both and redeploy the script.
3. **Known spammers.** `spamVerdict()` in the script drops anything named Robert Bon. A short line that only asks for "your price" (the same bot under another name) skips the inbox and is filed under the label "Website spam", in case a real person ever writes that. The hidden field `website` is a trap too: people never see it, bots fill it.

Blocked messages get the same "thank you" as real ones, so a bot cannot tell it was stopped. In the script editor, `testFilters` shows what each filter does without sending anything.

**FormSubmit (formsubmit.co) is no longer used** (replaced on 2026-11-22), but its address for `hello@antedesign.be` stays active at FormSubmit for bots that saved it. Mail that still arrives from `submissions@formsubmit.co` is spam: filter it away in the mailbox.

- **Where it runs:** the script is deployed from the Google account that owns the inbox, as a Web app (execute as: me, access: anyone). Its `/exec` URL is in two places: `ENDPOINT` in `assets/js/contact-form.js` and the `action` of the form in `contact/index.html`.
- **One-time setup in the script editor:** add the "Gmail API" service (Services +), run `testDelivery` once to give permission, then deploy a new version. The steps are at the top of the script file. Without the Gmail API service the script falls back to a normal email from the account to `RECIPIENT`, which Gmail files under "Sent".
- **Change the recipient or label:** `RECIPIENT` and `LABEL_NAME` at the top of the script. After any change in the script, deploy a new version (Deploy > Manage deployments > pencil > New version); the URL stays the same.
- **Limits and copies:** the script drops messages beyond `DAILY_LIMIT` a day and can keep a copy of every message in a Google Sheet (`SHEET_ID`).
- **Silent failures:** the page cannot read Google's answer (`no-cors`), so a broken deployment would still show the thank-you. After redeploying, send one test message.
- **Privacy:** Google is the only processor for this form and is named in `privacy/index.html`.

---

## Placeholders to replace before launch

Search the HTML files for these strings:

- `[TESTIMONIAL 1-3]` in `index.html` (commented out)

---

## Filename conventions

- Lowercase only
- Hyphens instead of spaces: `workshop-photo.jpg` not `Workshop Photo.jpg`
- No accents or special characters: `ante-logo.svg` not `ante-logo.svg`

---

## How to push to GitHub Pages

```bash
git add .
git commit -m "Your message"
git push
```

In GitHub > Settings > Pages > set Source to **Deploy from branch** > `main` > `/ (root)`.

The `CNAME` file makes GitHub Pages serve the site at `antedesign.be`. Point your domain DNS to GitHub Pages as described in the GitHub Pages docs.
