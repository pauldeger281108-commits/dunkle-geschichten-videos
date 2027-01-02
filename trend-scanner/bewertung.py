"""Berechnet, wie ungewöhnlich sich eine Aktie verhält. Keine Kursprognose."""
import math
from statistics import median, stdev

FENSTER = 20


def kennzahlen(tage, i=-1):
    """Vergleicht Tag i mit den 20 Tagen davor. None bei zu wenig Daten."""
    i = i if i >= 0 else len(tage) + i
    if i < FENSTER + 1:
        return None
    c = [t["close"] for t in tage[i - FENSTER - 1:i + 1]]
    renditen = [b / a - 1 for a, b in zip(c, c[1:])]
    streuung = stdev(renditen[:-1])
    return {"datum": tage[i]["datum"], "kurs": c[-1], "rendite": renditen[-1],
            "volumen_x": tage[i]["volume"] / median(t["volume"] for t in tage[i - FENSTER:i]),
            "bewegung": renditen[-1] / streuung if streuung else 0.0}


def punkte(k, anzahl_news, gewichte):
    """Auffälligkeit, jede Komponente von 0 bis 3 begrenzt."""
    g = lambda x: max(0.0, min(3.0, x))
    return (gewichte["volume"] * g(math.log2(k["volumen_x"]) if k["volumen_x"] > 0 else 0)
            + gewichte["move"] * g(abs(k["bewegung"]))
            + gewichte["news"] * g(math.log2(1 + anzahl_news)))
