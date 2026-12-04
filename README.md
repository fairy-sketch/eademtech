# Eadem · Klick-Dummy megasoft IT

Statischer Prototyp für die Präsentation am 7. Dezember 2026. Kein Build-Schritt: `index.html` mit `fonts/`, `img/` und `media/`.

- Lokal ansehen: `python3 -m http.server` im Ordner, dann http://localhost:8000
- Netlify: Repo verbinden, Build command leer, Publish directory `.`
- Suchmaschinen sind per `X-Robots-Tag: noindex` ausgeschlossen.

## Claude für frei getippte Eingaben

`netlify/edge-functions/eadem.js` fragt Claude, wenn jemand selbst tippt: Startseite, Newsletter-Notiz, Social-Post, Signatur-Banner und Folien-Änderungen. Die Beispiel-Buttons bleiben vorbereitet.

- In Netlify unter *Site configuration → Environment variables* `ANTHROPIC_API_KEY` setzen, danach neu deployen.
- Ohne Schlüssel, bei Fehlern oder wenn es zu lange dauert läuft still die vorbereitete Version.
- Die Funktion nimmt nur feste Aufgaben an, nur von der eigenen Seite, höchstens 600 Zeichen Eingabe und 20 Anfragen pro Minute.
- Modelle: `claude-sonnet-5-5` für Texte, `claude-haiku-5-5` fürs Zuordnen. Ändern über `EADEM_MODEL` und `EADEM_MODEL_FAST`.
- Der Schlüssel gehört nie ins Repo. Nach der Präsentation in der Anthropic Console ein Ausgabenlimit setzen oder den Schlüssel löschen.
