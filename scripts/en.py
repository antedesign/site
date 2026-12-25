#!/usr/bin/env python3
"""Maakt de Engelse pagina's uit de Nederlandse.

    python3 scripts/en.py           schrijft en/
    python3 scripts/en.py --check   schrijft niets, faalt als en/ niet klopt met het Nederlands

Het zet ook de witte balk bovenaan (balk.json) op elke pagina en de openingsanimatie (intro.json) op de startpagina. Pas nooit iets aan in en/.
Wijzig de Nederlandse pagina, zet de vertaling van elke nieuwe zin in scripts/en.json en
draai dit script. Een zin zonder vertaling is een fout.
"""
import hashlib, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://antedesign.be"
NL = {"/": "/en/", "/cases/": "/en/cases/", "/over-ons/": "/en/about/", "/contact/": "/en/contact/",
      "/privacy/": "/en/privacy/", "/cookies/": "/en/cookies/", "/terms/": "/en/terms/"}
for p in sorted((ROOT / "cases").glob("*/index.html")):
    NL[f"/cases/{p.parent.name}/"] = f"/en/cases/{p.parent.name}/"
T = json.loads((ROOT / "scripts/en.json").read_text(encoding="utf-8"))
BALK = json.loads((ROOT / "balk.json").read_text(encoding="utf-8"))   # de witte balk bovenaan, leeg = geen balk
T[BALK["nl"]] = BALK["en"]
T[BALK["blog_nl"]] = BALK["blog_en"]   # 2e bericht in de balk, leeg = de balk wisselt niet
T["Lees meer"] = "Read more"
INTRO_FOUT = 'intro.json moet {"aan": true} of {"aan": false} zijn'
missing = {}


def tr(text, page):
    """Vertaalt 1 stuk tekst en houdt de spaties errond."""
    plain = re.sub(r"\s+", " ", html.unescape(text)).strip()
    if not re.search(r"[A-Za-zÀ-ÿ]", plain):
        return text
    if plain not in T:
        missing.setdefault(plain, page)
        return text
    lead, tail = re.match(r"\s*", text)[0], re.search(r"\s*$", text)[0]
    return lead + html.escape(T[plain], quote=False) + tail


def path_en(url):
    m = re.match(r"(https://antedesign\.be)?(/[^#?]*)(.*)$", url)
    return (m[1] or "") + NL[m[2]] + m[3] if m and m[2] in NL else url


def ld_en(block, page):
    data = json.loads(block)
    data["@graph"] = [n for n in data["@graph"] if n["@type"] not in ("Organization", "WebSite")]
    keep = {"@type", "@id", "@context", "email", "sameAs", "datePublished", "dateModified"}

    def walk(v, key=""):
        if isinstance(v, dict):
            return {k: walk(x, k) for k, x in v.items()}
        if isinstance(v, list):
            return [walk(x, key) for x in v]
        if key == "inLanguage":
            return "en"
        if not isinstance(v, str):
            return v
        if v.startswith(BASE):
            return v.replace(BASE + "/#hoe-het-werkt", BASE + "/en/#hoe-het-werkt") if "/#" in v and not v.split("/#")[-1] == "webpage" else path_en(v)
        return v if key in keep else html.unescape(tr(v, page))
    return "\n" + json.dumps(walk(data), ensure_ascii=False, indent=1) + "\n"


def build(nl):
    en, f = NL[nl], ROOT / nl.strip("/") / "index.html"
    s, out = f.read_text(encoding="utf-8"), []
    skip = None
    for tok in re.split(r"(<!--.*?-->|<[^>]+>)", s, flags=re.S):
        if tok.startswith("<!--"):
            out.append(tok)
            continue
        if not tok.startswith("<"):
            if skip == "ld":
                tok = ld_en(tok, nl)
            elif not skip and tok.strip():
                tok = tr(tok, nl)
            out.append(tok)
            continue
        name = re.match(r"</?([a-zA-Z0-9]+)", tok)
        name = name[1].lower() if name else ""
        if tok.startswith("</"):
            if name in ("script", "style"):
                skip = None
        elif name in ("script", "style"):
            skip = "ld" if "ld+json" in tok else "code"
        for a in ("aria-label", "alt", "placeholder"):
            tok = re.sub(rf'\b{a}="([^"]+)"', lambda m: f'{a}="{html.escape(html.unescape(tr(m[1], nl)))}"', tok)
        if name == "meta" and re.search(r'(name|property)="(description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"', tok):
            tok = re.sub(r'content="([^"]+)"', lambda m: f'content="{html.escape(html.unescape(tr(m[1], nl)))}"', tok)
        # taalregels in de head en de taalknop wijzen al naar de juiste pagina
        if "hreflang=" not in tok:
            tok = re.sub(r'(href|content)="([^"]*)"', lambda m: f'{m[1]}="{path_en(m[2])}"', tok)
        out.append(tok)
    s = "".join(out)
    s = s.replace('<html lang="nl">', '<html lang="en">').replace('content="nl_BE"', 'content="en_GB"')
    s = s.replace("/beeld/delen.jpg", "/beeld/delen-en.jpg")
    # antwoorden van het formulier komen altijd in het Nederlands binnen, dan telt de spreadsheet ze samen
    nl_src = f.read_text(encoding="utf-8")
    nl_btn = re.findall(r'<button class="a" type="button" aria-pressed="false"[^>]*>([^<]+)</button>', nl_src)
    it = iter(nl_btn)
    s = re.sub(r'(<button class="a" type="button" aria-pressed="false")', lambda m: f'{m[1]} data-waarde="{html.escape(html.unescape(next(it)))}"', s)
    # de actieve taal wisselt
    s = s.replace(f'<a href="{en}" hreflang="nl" lang="nl" aria-current="true">', f'<a href="{nl}" hreflang="nl" lang="nl">')
    s = s.replace(f'<a href="{nl}" hreflang="nl" lang="nl" aria-current="true">', f'<a href="{nl}" hreflang="nl" lang="nl">')
    s = s.replace(f'<a href="{en}" hreflang="en" lang="en">English</a></div></details>', f'<a href="{en}" hreflang="en" lang="en" aria-current="true">English</a></div></details>')
    s = s.replace(f'<a href="{en}" hreflang="en" lang="en">English</a>', f'<a href="{nl}" hreflang="nl" lang="nl">Nederlands</a>')
    return ROOT / en.strip("/") / "index.html", s


def balk(check):
    """Zet de tekst van balk.json op elke Nederlandse pagina en op de 404."""
    bad = []
    for f in [ROOT / nl.strip("/") / "index.html" for nl in NL] + [ROOT / "404.html"]:
        s = f.read_text(encoding="utf-8")
        tekst = html.escape(BALK["nl"], quote=False)
        if not tekst:
            new = ""
        else:
            pijl = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
            blog = html.escape(BALK["blog_nl"], quote=False)
            klas = "aan" if blog else "balk"
            new = f'<p class="{klas}">{tekst}</p>' if f.parent.name == "contact" else f'<a class="{klas}" href="/contact/">{tekst} <b>Plan een gesprek {pijl}</b></a>'
            if blog:
                new = f'<div class="balk wissel">{new}<a href="/insights/">{blog} <b>Lees meer {pijl}</b></a></div>'
        out = re.sub(r"<!--balk-->.*?<!--/balk-->", lambda m: f"<!--balk-->{new}<!--/balk-->", s, flags=re.S)
        if "<!--balk-->" not in s:
            bad.append(f"{f.relative_to(ROOT)}: plaats voor de balk ontbreekt")
        elif out != s:
            if check:
                bad.append(f"{f.relative_to(ROOT)}: balk is niet gelijk aan balk.json, draai python3 scripts/en.py")
            else:
                f.write_text(out, encoding="utf-8")
    # Insights staat in 1 bestand in 2 talen, dus daar staan beide balken (insights.js toont de juiste)
    pijl = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
    beide = "".join(f'<a class="balk" href="{u}" lang="{t}">{html.escape(BALK[t], quote=False)} <b>{k} {pijl}</b></a>'
                    for t, u, k in (("en", "/en/contact/", "Book a call"), ("nl", "/contact/", "Plan een gesprek"))) if BALK["nl"] else ""
    for f in sorted([*(ROOT / "insights").rglob("*.html"), *(ROOT / "en/insights").glob("*/*.html")]):
        s = f.read_text(encoding="utf-8")
        eigen = beide
        if "data-vast" in s[:200]:  # blog met een eigen adres per taal: enkel de balk in die taal
            t = re.search(r'<html lang="(\w+)"', s)[1]
            eigen = "".join(re.findall(rf'<a class="balk"[^>]*lang="{t}">.*?</a>', beide))
        out = re.sub(r"<!--balk-->.*?<!--/balk-->", lambda m: f"<!--balk-->{eigen}<!--/balk-->", s, flags=re.S)
        if "<!--balk-->" not in s:
            bad.append(f"{f.relative_to(ROOT)}: plaats voor de balk ontbreekt")
        elif out != s:
            if check:
                bad.append(f"{f.relative_to(ROOT)}: balk is niet gelijk aan balk.json, draai python3 scripts/en.py")
            else:
                f.write_text(out, encoding="utf-8")
    return bad


def intro(check):
    """Zet de openingsanimatie op de startpagina of haalt ze er volledig uit, volgens intro.json."""
    try:
        aan = json.loads((ROOT / "intro.json").read_text(encoding="utf-8"))["aan"]
    except (OSError, ValueError, KeyError, TypeError):
        return [INTRO_FOUT]
    if not isinstance(aan, bool):
        return [INTRO_FOUT]
    f = ROOT / "index.html"
    s = f.read_text(encoding="utf-8")
    out = re.sub(r"<!--intro-->.*?<!--/intro-->\n?", "", s, flags=re.S)
    if aan:
        v = {n: hashlib.sha1((ROOT / n).read_bytes()).hexdigest()[:10] for n in ("intro.js", "intro.css")}
        kop = f'<!--intro--><script src="/intro.js?v={v["intro.js"]}"></script><link rel="stylesheet" href="/intro.css?v={v["intro.css"]}"><!--/intro-->\n'
        laag = '<!--intro--><div class="opening" hidden><button class="link over-knop" type="button">Overslaan</button></div><!--/intro-->\n'
        for voor, stuk in ((r'(?=<link rel="stylesheet" href="/stijl\.css)', kop), (r"(?<=<body>\n)", laag)):
            out, n = re.subn(voor, lambda m: stuk, out, count=1)
            if not n:
                return ["index.html: plaats voor de openingsanimatie ontbreekt"]
    if out == s:
        return []
    if check:
        return ["index.html klopt niet met intro.json of met intro.css en intro.js, draai python3 scripts/en.py"]
    f.write_text(out, encoding="utf-8")
    return []


def main():
    check = "--check" in sys.argv
    bad = balk(check) + intro(check)
    pages = [build(nl) for nl in NL]
    if missing:
        for t, p in missing.items():
            print(f"FOUT geen vertaling ({p}): {t}")
        sys.exit(1)
    want = {f for f, _ in pages}
    for f, s in pages:
        if check:
            if not f.exists() or f.read_text(encoding="utf-8") != s:
                bad.append(f"{f.relative_to(ROOT)} klopt niet meer met het Nederlands: draai python3 scripts/en.py")
        else:
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(s, encoding="utf-8")
    bad += [f"{f.relative_to(ROOT)} heeft geen Nederlandse pagina" for f in (ROOT / "en").rglob("*.html")
            if f not in want and not (f.parent.parent == ROOT / "en/insights" and (ROOT / "insights" / f.parent.name / "index.html").exists()) and "http-equiv" not in f.read_text(encoding="utf-8")]
    print("\n".join("FOUT " + b for b in bad) if bad else f"{len(pages)} Engelse pagina's in orde")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
