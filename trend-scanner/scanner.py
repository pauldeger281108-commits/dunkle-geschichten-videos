#!/usr/bin/env python3
"""Trend-Scanner: zeigt auffällige Aktien der Beobachtungsliste. Handelt nie."""
import html
import json
import sys
import time
from datetime import datetime
from pathlib import Path

from bewertung import kennzahlen, punkte
from quellen import alle_kurse, alle_news

ORDNER = Path(__file__).parent


def auswerten(cfg, kurse, news):
    zeilen = []
    for s, namen in cfg["watchlist"].items():
        k = kennzahlen(kurse.get(s, []))
        if k:
            n = news.get(s, [])
            zeilen.append({"symbol": s, "name": namen[0], **k, "news": n,
                           "punkte": punkte(k, len(n), cfg["weights"])})
    return sorted(zeilen, key=lambda z: -z["punkte"])


def warum(z):
    g = []
    if z["volumen_x"] >= 1.5:
        g.append(f"{z['volumen_x']:.1f}-faches Volumen")
    if abs(z["bewegung"]) >= 1.5:
        g.append(f"ungewöhnlich starke Bewegung nach {'oben' if z['rendite'] > 0 else 'unten'}")
    if z["news"]:
        g.append(f"{len(z['news'])} Meldung{'en' if len(z['news']) > 1 else ''}")
    return ", ".join(g) or "nichts Auffälliges"


def bericht(zeilen, fehler):
    e = html.escape
    link = lambda u: e(u) if u.startswith(("https://", "http://")) else "#"
    karten = "".join(
        f"<article><h2>{e(z['name'])} <small>{e(z['symbol'])}</small>"
        f"<b class={'p' if z['rendite'] >= 0 else 'm'}>{z['rendite']:+.1%}</b></h2>"
        f"<p>{e(warum(z))} · Auffälligkeit {z['punkte']:.1f} von 9 · Schlusskurs vom {z['datum']}</p><ul>"
        + "".join(f"<li><a href=\"{link(m['link'])}\">{e(m['titel'])}</a> <small>{e(m['quelle'])}</small></li>"
                  for m in z["news"][:5]) + "</ul></article>" for z in zeilen)
    warn = f"<p class=w>{len(fehler)} Abrufe fehlgeschlagen, der Bericht ist unvollständig.</p>" if fehler else ""
    return f"""<!DOCTYPE html><html lang=de><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1"><title>Trend-Scanner</title>
<style>:root{{color-scheme:light dark}}body{{font:16px/1.5 system-ui;max-width:44rem;margin:auto;padding:1rem}}
article{{border-top:1px solid #8886;padding:.5rem 0}}h2{{font-size:1.1rem;margin:.4rem 0}}h2 b{{float:right}}
p{{margin:.3rem 0}}small{{opacity:.7}}.p{{color:#16803c}}.m{{color:#d03030}}.w{{color:#b45309}}</style>
<h1>Trend-Scanner</h1><p>Stand {datetime.now():%d.%m.%Y %H:%M}. Zeigt, was gerade auffällt.
Das ist keine Vorhersage und keine Kaufempfehlung.</p>{warn}{karten}</html>"""


def main():
    cfg, fehler = json.loads((ORDNER / "config.json").read_text("utf-8")), []
    kurse = alle_kurse(cfg["watchlist"], "3mo", fehler)
    news = alle_news(cfg, fehler)
    zeilen = auswerten(cfg, kurse, news)
    for f in fehler:
        print("FEHLER", f, file=sys.stderr)
    if not zeilen:
        sys.exit("Keine Kursdaten erhalten, kein Bericht erstellt.")
    for z in zeilen[:10]:
        print(f"{z['punkte']:4.1f}  {z['symbol']:8} {z['rendite']:+6.1%}  {warum(z)}")
    (ORDNER / "bericht.html").write_text(bericht(zeilen, fehler), "utf-8")
    print("\nBericht: bericht.html (keine Vorhersage, keine Kaufempfehlung)")


if __name__ == "__main__":
    main()
