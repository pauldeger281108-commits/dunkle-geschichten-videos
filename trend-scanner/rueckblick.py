#!/usr/bin/env python3
"""Hätten die Signale früher etwas gebracht? Test mit Kurs und Volumen.

Alte Nachrichten sind nicht kostenlos verfügbar und fehlen hier. Kauf zum
Schlusskurs am Tag NACH dem Signal, damit kein Wissen aus der Zukunft einfließt.
"""
import json
import sys
from statistics import mean, stdev

from bewertung import kennzahlen, punkte
from quellen import alle_kurse
from scanner import ORDNER

KOSTEN = 0.002  # Kauf + Verkauf inkl. Spread, Annahme
TOP = 3


def testen(kurse, gewichte, halten, nur_steigend=True):
    """-> Liste der Überrenditen je Signaltag (Top-Aktien minus Durchschnitt aller)."""
    pro_tag = {}
    for tage in kurse.values():
        for i in range(len(tage) - 1 - halten):
            k = kennzahlen(tage, i)
            if k:
                r = tage[i + 1 + halten]["close"] / tage[i + 1]["close"] - 1
                pro_tag.setdefault(k["datum"], []).append((punkte(k, 0, gewichte), k["rendite"], r))
    out = []
    for datum in sorted(pro_tag)[::halten]:  # keine überlappenden Zeiträume
        alle = pro_tag[datum]
        wahl = sorted((x for x in alle if x[1] > 0 or not nur_steigend), key=lambda x: -x[0])[:TOP]
        if len(alle) >= 10 and len(wahl) == TOP:
            out.append(mean(x[2] for x in wahl) - KOSTEN - mean(x[2] for x in alle))
    return out


def main():
    cfg, fehler = json.loads((ORDNER / "config.json").read_text("utf-8")), []
    kurse = alle_kurse(cfg["watchlist"], "5y", fehler)
    for f in fehler:
        print("FEHLER", f, file=sys.stderr)
    for halten in (1, 5):
        r = testen(kurse, cfg["weights"], halten)
        if len(r) < 30:
            sys.exit("Zu wenig Kursdaten für einen Test.")
        t = mean(r) / (stdev(r) / len(r) ** .5)
        urteil = "statistisch auffällig" if abs(t) > 2 else "nicht von Zufall zu unterscheiden"
        print(f"{halten} Tag(e) halten: {mean(r):+.2%} pro Trade gegenüber dem Durchschnitt "
              f"der Liste, nach Kosten ({len(r)} Zeiträume, t={t:.1f}, {urteil})")


if __name__ == "__main__":
    main()
