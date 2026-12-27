# Das Haus verliert

Prototyp: Begleiter für Menschen, die mit dem Glücksspiel aufhören wollen, und eine Vertrauensperson.
Kein Medizinprodukt, keine Therapie. Inhalte sind noch nicht fachlich geprüft.

- Kern: 15-Minuten-Knopf, "Nachricht von danach", Casino zerfällt pro nicht abgegebener Wette
- Fest: keine Zufallsbelohnungen, kein Zurücksetzen nach Rückfall, Notfallhilfe immer kostenlos
- Daten liegen nur im `localStorage`; Benachrichtigungen an die Vertrauensperson fehlen noch
- `casino/`: 15 gerenderte Stufen (00 heil bis 14 Trümmer), erzeugt mit `modell/casino.py`
  (Python 3.13, `bpy==5.1.2`, Schrift Archivo Black als `f.ttf` daneben):
  `python casino.py -- 0,1,2,...,14 1040 56`, danach PNG nach WebP umwandeln
