# Trend-Scanner

Zeigt, welche Aktien deiner Liste gerade auffallen (Volumen, Bewegung, Nachrichten) und warum.
Er sagt keine Kurse voraus, gibt keine Kaufempfehlung und hat keinen Zugriff auf ein Konto.

Benötigt nur Python 3.10 oder neuer, keine weiteren Pakete.

    python3 scanner.py        # aktueller Bericht -> bericht.html
    python3 rueckblick.py     # Test der Signale mit 5 Jahren Kursdaten
    python3 test_scanner.py   # Selbsttest

Aktien, Nachrichtenquellen und Gewichtung stehen in `config.json`.

## Grenzen

- Kurse sind Tagesschlusskurse, nicht live. Für Daytrading in Echtzeit reicht das nicht.
- Yahoo Finance ist eine inoffizielle, kostenlose Quelle und kann jederzeit ausfallen.
- Meldungen werden nur gezählt, nicht als gut oder schlecht bewertet. Gesucht wird der Firmenname im Titel.
- Der Rückblick testet nur Kurs und Volumen, ohne Nachrichten. Die Liste besteht aus heute bekannten
  Aktien, und die Handelskosten (0,2 %) sind eine Annahme.
