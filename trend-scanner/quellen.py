"""Holt Kurse und Nachrichten. Nur Lesezugriffe auf öffentliche Seiten."""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

CHART = "https://query1.finance.yahoo.com/v8/finance/chart/{}?range={}&interval=1d"


def laden(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (trend-scanner)"})
    for pause in (5, 15, None):
        try:
            with urllib.request.urlopen(req, timeout=12) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or pause is None:  # 429 = zu viele Abrufe, kurz warten
                raise
            time.sleep(pause)


def kurse_lesen(rohdaten, jetzt=None):
    """Yahoo-JSON -> [{datum, close, volume}], nur abgeschlossene Handelstage.

    Ein laufender Tag hat erst einen Teil seines Volumens und würde den
    Vergleich mit ganzen Tagen verfälschen.
    """
    jetzt = jetzt or time.time()
    res = json.loads(rohdaten)["chart"]["result"][0]
    meta, quote = res["meta"], res["indicators"]["quote"][0]
    adj = res["indicators"].get("adjclose", [{}])[0].get("adjclose") or quote["close"]
    heute = meta.get("currentTradingPeriod", {}).get("regular", {})
    versatz = meta.get("gmtoffset", 0)
    tage = []
    for ts, close, vol in zip(res.get("timestamp", []), adj, quote["volume"]):
        if close is None or not vol:
            continue
        if heute and heute["start"] <= ts and jetzt < heute["end"]:
            continue
        datum = datetime.fromtimestamp(ts + versatz, timezone.utc).date().isoformat()
        tage.append({"datum": datum, "close": close, "volume": vol})
    return tage


def news_lesen(rohdaten, quelle):
    out = []
    for item in ET.fromstring(rohdaten).iter("item"):
        titel = (item.findtext("title") or "").strip()
        try:
            zeit = parsedate_to_datetime(item.findtext("pubDate"))
        except (TypeError, ValueError):
            continue
        if zeit.tzinfo is None:
            zeit = zeit.replace(tzinfo=timezone.utc)
        if titel:
            out.append({"titel": titel, "link": (item.findtext("link") or "").strip(),
                        "zeit": zeit.timestamp(), "quelle": quelle})
    return out


def passt(titel, namen):
    # Großschreibung zählt: "Apple" ja, "apple pie" nein; nur ganze Wörter.
    return any(re.search(rf"(?<!\w){re.escape(n)}(?!\w)", titel) for n in namen)


def parallel(aufgaben, fehler):
    """{schluessel: funktion} -> {schluessel: ergebnis}; Fehler werden gesammelt."""
    out = {}
    with ThreadPoolExecutor(2) as pool:
        laufend = {k: pool.submit(f) for k, f in aufgaben.items()}
        for k, f in laufend.items():
            try:
                out[k] = f.result()
            except Exception as e:
                name = " ".join(k) if isinstance(k, tuple) else k
                fehler.append(f"{name}: {e}")
    return out


def alle_kurse(symbole, zeitraum, fehler):
    return parallel({s: lambda s=s: kurse_lesen(laden(CHART.format(urllib.parse.quote(s), zeitraum)))
                     for s in symbole}, fehler)


def alle_news(cfg, fehler, jetzt=None):
    """-> {symbol: [meldung, ...]}, neueste zuerst, ohne doppelte Titel."""
    jetzt = jetzt or time.time()
    liste = cfg["watchlist"]
    jobs = {("feed", n): lambda n=n, u=u: news_lesen(laden(u), n) for n, u in cfg["feeds"].items()}
    if cfg.get("symbol_feed"):
        jobs |= {("aktie", s): lambda s=s: news_lesen(
            laden(cfg["symbol_feed"].format(symbol=urllib.parse.quote(s))), "Yahoo") for s in liste}
    meldungen = [m for ms in parallel(jobs, fehler).values() for m in ms]
    ab = jetzt - cfg["news_hours"] * 3600
    out = {}
    for s, namen in liste.items():
        treffer = {}
        for m in sorted(meldungen, key=lambda m: -m["zeit"]):
            if ab <= m["zeit"] <= jetzt + 3600 and passt(m["titel"], namen):
                treffer.setdefault(m["titel"].lower(), m)
        out[s] = list(treffer.values())
    return out
