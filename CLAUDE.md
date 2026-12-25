# antedesign.be: werkregels voor Claude Code

Statische HTML-site op GitHub Pages. De opbouw staat in `README.md`, hier staan enkel de regels die altijd gelden.

- **`main` is live.** Werk op een branch en open een pull request.
- **De repo is publiek.** Geen interne notities, klantgegevens, namenlijsten of sleutels, ook niet in commits of pull requests.
- **Nederlands is de bron, Engels volgt.** Wijzig nooit iets in `en/`. Pas de Nederlandse pagina aan, zet de
  vertaling in `scripts/en.json`, draai `python3 scripts/en.py`, alles in dezelfde commit.
- **Voor elke commit:** `python3 scripts/check-site.py`. Nul fouten is de norm.
- **Toon:** Belgisch Nederlands, `je`-vorm, korte zinnen, cijfers als cijfer, geen gedachtestreepjes en geen uitroeptekens.
  "Decide before you build." blijft Engels.
- **Verzin niets:** geen cijfers, klanten, quotes of resultaten, ook niet in gestructureerde gegevens of `llms.txt`. Geen prijzen.
- **Verwijder geen oude adressen** (`nl/`, `about/`, `approach/`, `check/`, `example/`, `scorecard/`), ze sturen bezoekers door.
- **Call to action onderaan** is op elke pagina dezelfde als op de landingspagina: wisselende titel, zelfde zin, zelfde knop.
  `check-site.py` controleert dat. Wijzig je hem, dan overal (ook in `scripts/build-post.py`).
- **Selectiekleur** staat bewust op `#9CE3F8fe`: is het blauw volledig dekkend, dan mengt Safari het met de achtergrond.
- **Insights** gebruikt de stijl van de site, met eigen regels: `.claude/skills/insights-post/`. De tools hebben nog een oude stijl. Wijzigt het menu of de
  voettekst daar, pas dan ook `scripts/shell/` aan.
