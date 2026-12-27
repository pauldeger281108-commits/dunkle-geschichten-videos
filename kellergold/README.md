# Kellergold

Raum filmen, Verkäufliches finden, Preis schätzen, Anzeige schreiben, Verkäufe mitzählen.

- `index.html`: Oberfläche und Gestaltung
- `app.js`: Bildauswahl aus Videos, KI-Anfragen, Funde, Teilen-Bild

Die KI läuft über die `sample`-Funktion von claude.ai-Artefakten (mit Bildern und Websuche).
Außerhalb davon funktionieren nur Beispiel und gespeicherte Funde. Für eine eigene App
braucht es einen Server mit API-Schlüssel, der `sample` ersetzt.
Funde liegen im `localStorage` des Geräts.
