#!/usr/bin/env python3
"""Controleert de hele site voor ze online gaat. Nul fouten is de norm.

    python3 scripts/check-site.py

Kijkt naar: Engels gelijk aan Nederlands, openingsanimatie volgens intro.json, titels en beschrijvingen, canonical en taalregels,
gestructureerde gegevens, dode links en ankers, beelden, alt-teksten, sitemap, versiecodes van
stijl en script, locatie in foto's, en woorden die niet online horen.
"""
import hashlib, json, re, subprocess, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://antedesign.be"
NIET_ONLINE = ("scripts", "posts-src")
VERBODEN = r"Voorbeeldtekst|Voorbeeldversie|VOORLOPIG|Lorem ipsum|TODO|TESTIMONIAL|60 minuten|60 minutes|60-minute|\[PLACEHOLDER"
fouten = []


class Pagina(HTMLParser):
    def __init__(self, tekst):
        super().__init__()
        self.links, self.ids, self.meta, self.hreflang, self.ld, self.h1 = [], [], {}, {}, [], 0
        self.title = self.canonical = self.lang = self.refresh = None
        self.zonder_alt, self._in = [], None
        self.feed(tekst)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "h1":
            self.h1 += 1
        if tag == "meta":
            self.meta[a.get("name") or a.get("property")] = a.get("content")
            if a.get("http-equiv", "").lower() == "refresh":
                self.refresh = a["content"].split("url=")[-1]
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a["href"]
        elif tag == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            self.hreflang[a["hreflang"]] = a["href"]
        elif tag in ("a", "link") and a.get("href"):
            self.links.append(a["href"])
        if a.get("src"):
            self.links.append(a["src"])
        if tag == "img" and "alt" not in a:
            self.zonder_alt.append(a.get("src"))
        if tag == "title" and self.title is None:
            self._in, self.title = "title", ""
        if tag == "script" and a.get("type") == "application/ld+json":
            self._in = "ld"
            self.ld.append("")

    def handle_data(self, d):
        if self._in == "title":
            self.title += d
        elif self._in == "ld":
            self.ld[-1] += d

    def handle_endtag(self, tag):
        self._in = None


def fout(waar, wat):
    fouten.append(f"{waar}: {wat}")


def main():
    en = subprocess.run([sys.executable, str(ROOT / "scripts/en.py"), "--check"], capture_output=True, text=True)
    if en.returncode:
        fout("en", en.stdout.strip() or en.stderr.strip()[-300:])
    paginas = {}
    for f in sorted(ROOT.rglob("*.html")):
        rel = f.relative_to(ROOT)
        if rel.parts[0] in NIET_ONLINE or rel.parts[0].startswith((".", "google")):
            continue
        url = "/" + (str(rel.parent) + "/" if rel.name == "index.html" and rel.parent != Path(".") else "" if rel.name == "index.html" else str(rel))
        paginas[url] = (f, f.read_text(encoding="utf-8"))
    P = {u: Pagina(t) for u, (_, t) in paginas.items()}
    versie = {n: hashlib.sha1((ROOT / n).read_bytes()).hexdigest()[:10] for n in ("stijl.css", "site.js", "assets/css/shared.css", "assets/css/insights.css", "assets/css/starter-kit.css",
                                                                                     "assets/js/insights.js", "assets/js/starter-kit.js", "assets/js/gate.js", "assets/css/tool.css", "assets/js/tool.js")}
    # openingsanimatie: aan = op beide startpagina's, uit = nergens een spoor ervan
    try:
        intro = json.loads((ROOT / "intro.json").read_text(encoding="utf-8"))["aan"] is True
    except (OSError, ValueError, KeyError, TypeError):
        intro = False  # en.py meldt de fout hierboven al
    delen = [f"/{n}?v=" + hashlib.sha1((ROOT / n).read_bytes()).hexdigest()[:10] for n in ("intro.js", "intro.css")] + ['class="opening"']
    for u, (_, t) in paginas.items():
        if intro and u in ("/", "/en/"):
            if any(t.count(d) != 1 for d in delen):
                fout(u, "openingsanimatie staat aan in intro.json maar niet goed op de pagina, draai python3 scripts/en.py")
        elif re.search(r'/intro\.(js|css)|class="opening"', t):
            fout(u, "openingsanimatie hoort hier niet te staan volgens intro.json, draai python3 scripts/en.py")
    # call to action onderaan: overal dezelfde tekst en knop als op de landingspagina
    slot = lambda t: re.search(r'<section class="slot .*?</section>', t, re.S)
    plat = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h)).strip()
    cta = {l: plat(slot(paginas[u][1])[0]) for l, u in (("nl", "/"), ("en", "/en/"))}
    for u, (_, t) in paginas.items():
        m = slot(t)
        if not m:
            continue
        if u.startswith("/insights/") and "data-vast" not in t[:200]:  # 2 talen in 1 bestand
            ok = all(plat("".join(x[0] for x in re.finditer(rf'<(h2|p|a)\b[^>]*lang="{l}".*?</\1>', m[0], re.S))) == cta[l] for l in cta)
        else:
            ok = plat(m[0]) == cta["en" if u.startswith("/en/") else "nl"]
        if not ok:
            fout(u, "call to action onderaan is niet gelijk aan die van de landingspagina")
    titels, beschrijvingen = {}, {}
    for u, p in P.items():
        t = paginas[u][1]
        voorlopig = 'class="klein voorlopig"' in t  # case met voorbeeldtekst: mag online, maar blijft uit Google
        for m in re.finditer(VERBODEN, t):
            if voorlopig and m[0] == "Voorbeeldtekst":
                continue
            fout(u, f"hoort niet online: {m[0]}")
        for l in p.links + ([p.refresh] if p.refresh else []):
            s = urlsplit(l)
            if s.scheme and not l.startswith(BASE) or l.startswith("//"):
                continue
            pad = unquote(s.path) or u
            if not pad.startswith("/"):
                pad = u.rsplit("/", 1)[0] + "/" + pad
            doel = ROOT / pad.strip("/")
            if not (doel.is_file() or (doel / "index.html").is_file()):
                fout(u, f"dode link {l}")
            elif s.fragment and pad in P and s.fragment not in P[pad].ids and l != "#summary":  # opent het e-mailvenster
                fout(u, f"anker bestaat niet {l}")
            elif pad in P and P[pad].refresh and pad != u and not p.refresh:
                fout(u, f"link naar een verhuisde pagina {l}")
        if p.refresh:
            continue
        for l, v in re.findall(r"/(stijl\.css|site\.js|assets/(?:css|js)/[\w-]+\.(?:css|js))\?v=(\w+)", t):
            if versie[l] != v:
                fout(u, f"versiecode van {l} klopt niet, moet {versie[l]} zijn")
        dubbel = {i for i in p.ids if p.ids.count(i) > 1}
        if dubbel:
            fout(u, f"dubbele id {dubbel}")
        if p.zonder_alt:
            fout(u, f"beeld zonder alt {p.zonder_alt}")
        if u == "/404.html":
            continue
        if p.h1 != 1:
            fout(u, f"{p.h1} keer h1")
        for naam, w, uniek in (("titel", p.title, titels), ("beschrijving", p.meta.get("description"), beschrijvingen)):
            if not w:
                fout(u, f"geen {naam}")
            elif w in uniek:
                fout(u, f"zelfde {naam} als {uniek[w]}")
            uniek[w] = u
        if ("noindex" in (p.meta.get("robots") or "")) != voorlopig:
            fout(u, "voorbeeldtekst zonder noindex" if voorlopig else "staat op noindex")
        if p.canonical != BASE + u:
            fout(u, f"canonical is {p.canonical}")
        if not p.lang:
            fout(u, "geen taal")
        beeld = p.meta.get("og:image") or ""
        if not beeld.startswith(BASE) or not (ROOT / beeld[len(BASE) + 1:]).is_file():
            fout(u, f"deelbeeld ontbreekt: {beeld}")
        for l, h in p.hreflang.items():
            v = h[len(BASE):]
            if v not in P:
                fout(u, f"hreflang {l} wijst naar niets: {h}")
            elif P[v].hreflang != p.hreflang:
                fout(u, f"hreflang niet wederzijds met {v}")
        if not p.ld and not re.search(r"/(privacy|cookies|terms)/$", u):
            fout(u, "geen gestructureerde gegevens")
        for b in p.ld:
            try:
                json.loads(b)
            except ValueError as e:
                fout(u, f"gestructureerde gegevens kapot: {e}")
    if 'data-koppeling=""' in paginas["/contact/"][1]:
        fout("/contact/", "het formulier is nog niet gekoppeld (data-koppeling is leeg), antwoorden gaan verloren")
    kaart = re.findall(r"<loc>(.*?)</loc>", (ROOT / "sitemap.xml").read_text())
    wil = {BASE + u for u, p in P.items() if not p.refresh and u != "/404.html" and "noindex" not in (p.meta.get("robots") or "")}
    for x in sorted(set(kaart) ^ wil):
        fout("sitemap.xml", ("te veel: " if x in kaart else "ontbreekt: ") + x)
    for x in re.findall(r"\((https://antedesign\.be[^)]*)\)", (ROOT / "llms.txt").read_text()):
        if x[len(BASE):] not in P:
            fout("llms.txt", f"dode link {x}")
    for f in [*(x for x in (ROOT / "beeld").rglob("*") if x.is_file()), *(ROOT / "assets").rglob("*.jpg"), *(ROOT / "assets").rglob("*.png")]:
        b = f.read_bytes()
        if b"Exif\0\0" in b or b"EXIF" in b[:200] or b"GPSLatitude" in b:
            fout(f.relative_to(ROOT), "foto bevat verborgen gegevens (EXIF), verwijder ze")
    print("\n".join("FOUT " + x for x in fouten) if fouten else f"{len(P)} pagina's in orde")
    sys.exit(bool(fouten))


main()
