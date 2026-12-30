# antedesign.be

De website van Anté. Gewone HTML, CSS en JavaScript, zonder bouwstap op de server. GitHub Pages
zet alles wat op `main` komt meteen online.

## Opbouw

```
index.html, cases/, over-ons/, contact/     Nederlandse pagina's (de bron)
privacy/, cookies/, terms/                  juridische pagina's
en/                                         Engelse versie, gemaakt door scripts/en.py. Nooit met de hand aanpassen
404.html                                    pagina niet gevonden
stijl.css, hoeken.css, site.js, fonts/      stijl en gedrag van de pagina's hierboven
beeld/                                      foto's en het deelbeeld (delen.jpg, delen-en.jpg)
balk.json                                   tekst van de witte balk bovenaan
intro.json, intro.css, intro.js             openingsanimatie van de startpagina, aan of uit
insights/, assets/, posts-src/              blog, in de stijl van de site (stijl.css + assets/css/insights.css). Overzicht en starter kit staan in 2 talen in 1 bestand
tools/                                      gratis tools, in het Engels, nog in hun eigen oude stijl
nl/, about/, approach/, check/, example/, scorecard/   enkel doorverwijzingen van oude adressen, laten staan
scripts/                                    hulpscripts, komen niet online (_config.yml)
sitemap.xml, robots.txt, llms.txt           voor zoekmachines en AI
CNAME, google31ed795625a3e548.html          domein en Google Search Console, niet verwijderen
```

De repo is publiek. Zet er geen interne notities, klantgegevens of sleutels in.

## Tekst aanpassen

1. Pas de Nederlandse pagina aan.
2. Zet de Engelse vertaling van elke nieuwe zin in `scripts/en.json`.
3. Draai `python3 scripts/en.py`. Dat maakt de Engelse pagina's. Een zin zonder vertaling geeft een fout.
4. Draai `python3 scripts/check-site.py`. Nul fouten is de norm. Dezelfde controle draait op GitHub.

**De witte balk bovenaan:** pas `balk.json` aan en draai stap 3 en 4. Een lege tekst bij `nl` haalt de balk weg.
De balk wisselt elke 8 seconden rustig met een link naar Insights (`blog_nl` en `blog_en`). Zijn die leeg, dan wisselt hij niet.
De maand na "case in" springt vanzelf mee: er staat altijd de volgende maand, dus op de 1e verspringt hij (`site.js`).

**De openingsanimatie:** zet in `intro.json` `{"aan": true}` of `{"aan": false}` en draai stap 3 en 4. Bij `false` laadt de startpagina er niets van.
Ze staat nu uit en steunt op het blok `.veld`, dat niet meer op de startpagina staat. Zet ze dus niet zomaar weer aan.
Ze speelt enkel als je van buiten de site komt of herlaadt. Na een overname van `index.html` zet stap 3 ze vanzelf terug.

**Kmo of innovatieteam:** op de startpagina staan beide teksten in de HTML, met `data-voor="k"` (kmo) en `data-voor="i"`
(innovatieteam). De stijl toont er 1. De keuze staat in de browser van de bezoeker (`ante-groep`), zonder keuze is het kmo.

**De wisselende woorden** staan in de HTML bij `data-wissel`, de tijd per beurt in `site.js`.

**Stijl of script aangepast?** De versiecode achter `stijl.css?v=`, `site.js?v=` en `shared.css?v=` zijn de
eerste 10 tekens van `shasum <bestand>`. De controle zegt welke code het moet zijn.

**Titel van de startpagina aangepast?** Pas ook `llms.txt` aan. Op de startpagina staat Anté vooraan in de titel, op de andere pagina's achteraan.

**Deelbeeld** (`scripts/delen.html`): enkel het logo op de snijmat, zonder tekst, dus gelijk in beide talen. Hou het logo in het midden:
Safari en WhatsApp snijden de zijkanten af.

**Tekst gewijzigd? Hou de pagina vindbaar in dezelfde aanpassing:**
- titel en beschrijving (tot 155 tekens) zeggen nog wat er op de pagina staat, ook in `og:` en in de gestructureerde gegevens
- `llms.txt` zegt nog hetzelfde als de site
- `<lastmod>` in `sitemap.xml` op vandaag, enkel voor pagina's waarvan de tekst wijzigde (Nederlands en Engels)

## Nieuwe pagina

Geef ze een eigen titel, beschrijving, canonical, deelbeeld, de 3 taalregels (`nl`, `en`, `x-default`) en
gestructureerde gegevens. Zet het paar in `NL` in `scripts/en.py` en beide adressen in `sitemap.xml`.
Gestructureerde gegevens en `llms.txt` zeggen enkel wat ook op de pagina staat.

## Contactpagina

Bovenaan staat meteen de agenda van cal.com (`data-cal`), met een schakelaar naar "Laat je opbellen". Daaronder, als kleinere
stap, de vragentool "Waar begin jij met AI?" (`#tool`). Boekingen, belverzoeken en antwoorden uit de tool gaan naar een
Google-script (`data-koppeling` in `contact/index.html`), dat ze in een Google Sheet bewaart en mailt. Alles van 1 bezoeker
heeft dezelfde `code`. Wie opgebeld wil worden, kan een notitie achterlaten (`notitie`).

**De tool** staat in `assets/js/tool.js` (ook alle tekst, NL en EN) en `assets/css/tool.css`. Ze bewaart
na elke vraag (`tool-antwoorden`), ook als iemand halverwege stopt, en stuurt op het einde `tool-versturen` met het e-mailadres en de
2 gekozen tools. Het script zet alles in 1 rij per bezoeker en mailt Anté, met het antwoord aan de bezoeker al klaar. Versturen doen we
zelf, binnen 1 werkdag. Lukt het versturen niet, dan kan de bezoeker alles op de pagina zelf downloaden. Keuzes komen altijd in het Nederlands binnen.
De pdf's staan in `assets/downloads/tool/`, hun beeld in `beeld/tool/`. Het AI-nieuws wisselt elke maand: nieuwe pdf en beeld toevoegen
en de naam aanpassen in `PDF` in `tool.js`.

Na elke wijziging aan het script of het formulier: 1 test insturen en nakijken of de rij en de mails er zijn.

## Foto's

Bewaar ze als `.webp`, maximaal 1600 pixels breed, zonder locatie of andere verborgen gegevens. Naam in kleine
letters met streepjes.

---

## Insights (the blog)

One post per folder: `insights/<slug>/index.html`. No build step, no CMS. Each
post is a self-contained HTML file using `stijl.css` plus `insights.css`. Visitors get there from the
top menu, the footer and the white bar.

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

`/insights/` and `/insights/icm-starter-kit/` have a language switch (`insights.js`). Every
translatable element carries `lang="en"` or `lang="nl"`, and `insights.css`
hides the one that is not active. The choice is remembered in `localStorage`
and can be forced with `?lang=nl`. Coming from a Dutch page of the site gives Dutch, from outside gives English. Search engines see the English text first,
and the schema is English only. That is only for these two pages: new posts have
one address per language (`/insights/<slug>/` in Dutch, `/en/insights/<slug>/` in English, `data-vast` on `<html>`), so search engines
and AI assistants read one language per page.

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
change either file, or `insights.css`, `insights.js` or `gate.js`, also change its `v` value in
`insights/icm-starter-kit/index.html`: use the first ten characters of
`sha1sum assets/css/starter-kit.css` (or of `starter-kit.js`).


### The monthly routine

On the 13th a scheduled Claude Code task proposes three ideas. After a choice it writes the post in Dutch and
English, checks it and shows it. After feedback and a second green light, on the text, a second task puts it online on
the 15th at 9:00. No answer means no post. The posts are built to be quoted by AI assistants: a short answer on top,
sources in the structured data, one address per language and a line in `llms.txt`.

| Piece | Where | What it does |
|---|---|---|
| Topic queue | `.claude/skills/insights-post/QUEUE.md` | 28 topics. **Tick `[x]` to approve.** Order is priority. Published lines get a `PUBLISHED` marker. |
| Procedure | `.claude/skills/insights-post/AUTOPOST.md` | What the routine does, step by step, including the research and review prompts. |
| Source of a post | `posts-src/<slug>.json` + `.research.md` + `.review.md` | The text, the verified-claims table and the reviewer's verdict. Generated HTML is never edited by hand. |
| Renderer | `scripts/build-post.py` | Page, cover (SVG + PNG), both languages, index cards, sitemap, `llms.txt`, queue status. |
| Gates | `scripts/check-post.py` | Voice rules, length, structure, firewall terms, numbers traceable to research, JSON-LD, links return 200. |
| Guardrails | `.claude/skills/insights-post/GUARDRAILS.md` | 16 numbered rules: confidentiality (nothing internal, and nothing on the private term list), copyright and attribution, people and companies, scope and safety. |
| Private term list | `~/.config/ante-site/firewall-terms.txt`, **not in this repository** | Terms that fail a post in any file it touches. A missing, empty or incomplete list stops the check with exit code 2. See "The private term list" below. |
| Settings | `posts-src/config.json` | `"autopublish": true` lets it merge once every check passes. `false` makes it stop at an open pull request. |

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
revert its pull request. New posts appear as the first card on the Insights page. The card text comes from
`card` in the JSON, in Dutch and English. The posts are in Dutch and English.

Site-wide nav or footer changes: also update `scripts/shell/nav.html` and `scripts/shell/footer.html`.

### Three rules that matter

1. **Nothing from the internal Anté repository goes on this site.** No client
   names, no project detail, no internal strategy. Posts are built from public
   sources plus original reasoning. This is why the whole publishing system
   lives in this repo and not in the other one.
2. **Every factual claim needs a source that was actually opened**, and every
   URL in a Sources list must return 200 before the post ships.
3. **Every post ends with a prompt** the reader can paste into their own AI.

### After publishing

- [ ] `sitemap.xml`: add the post, bump `<lastmod>` on `/insights/`
- [ ] Resubmit the sitemap in Google Search Console
- [ ] The `og:image` must point at the **PNG**, never the SVG
