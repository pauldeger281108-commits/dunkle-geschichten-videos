import json
import random
import unittest
from statistics import mean

from bewertung import kennzahlen, punkte
from quellen import kurse_lesen, news_lesen, passt
from rueckblick import KOSTEN, testen
from scanner import auswerten, bericht

G = {"volume": 1, "move": 1, "news": 1}


def reihe(n=30, seed=1):
    z, c, out = random.Random(seed), 100, []
    for i in range(n):
        c *= 1 + z.gauss(0, .01)
        out.append({"datum": f"{i:05}", "close": c, "volume": 1000})
    return out


class Tests(unittest.TestCase):
    def test_auffaellige_aktie_steht_oben(self):
        ruhig, laut = reihe(), reihe(seed=2)
        laut[-1] = {"datum": "x", "close": laut[-2]["close"] * 1.08, "volume": 4000}
        z = auswerten({"watchlist": {"R": ["Ruhig"], "L": ["Laut"]}, "weights": G}, {"R": ruhig, "L": laut}, {})
        self.assertEqual(z[0]["symbol"], "L")
        self.assertAlmostEqual(z[0]["volumen_x"], 4)
        self.assertAlmostEqual(z[0]["rendite"], .08)

    def test_zu_wenig_daten(self):
        self.assertIsNone(kennzahlen(reihe(21)))
        self.assertIsNotNone(kennzahlen(reihe(22)))

    def test_punkte_begrenzt(self):
        self.assertEqual(punkte({"volumen_x": 1e6, "bewegung": -99}, 999, G), 9)

    def test_laufender_tag_wird_ignoriert(self):
        roh = json.dumps({"chart": {"result": [{"timestamp": [100, 1000],
            "meta": {"currentTradingPeriod": {"regular": {"start": 1000, "end": 2000}}},
            "indicators": {"quote": [{"close": [1, 2], "volume": [5, 5]}]}}]}})
        self.assertEqual(len(kurse_lesen(roh, 1500)), 1)
        self.assertEqual(len(kurse_lesen(roh, 2500)), 2)

    def test_namen(self):
        self.assertTrue(passt("Apple's new phone", ["Apple"]))
        self.assertFalse(passt("An apple pie", ["Apple"]))
        self.assertFalse(passt("Intelligence report", ["Intel"]))

    def test_bericht_maskiert_fremden_text(self):
        roh = ("<rss><item><title>&lt;script&gt;x</title><link>javascript:1</link>"
               "<pubDate>Fri, 01 Jan 2027 10:00:00 GMT</pubDate></item></rss>")
        z = auswerten({"watchlist": {"A": ["A"]}, "weights": G}, {"A": reihe()}, {"A": news_lesen(roh, "q")})
        b = bericht(z, [])
        self.assertNotIn("<script>", b)
        self.assertNotIn("javascript:", b)

    def test_rueckblick_findet_bei_zufall_nichts(self):
        k = {str(s): reihe(1000, s) for s in range(15)}
        self.assertLess(abs(mean(testen(k, G, 1)) + KOSTEN), .0015)


if __name__ == "__main__":
    unittest.main()
