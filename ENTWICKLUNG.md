# Hinweise für Änderungen an der App

- Die ganze App steckt in `index.html`: erst CSS, dann JavaScript ohne Baukasten. `sw.js` macht sie offline nutzbar.
- **Bei jeder Veröffentlichung** in `sw.js` die Nummer in `const NAME = 'familie-NN'` um eins erhöhen, sonst bekommen die Geräte die neue Fassung nicht.
- GitHub Pages veröffentlicht den Zweig `main` von selbst, das dauert etwa eine Minute.
- `S` ist der Stand vom Server, `Q` die noch nicht gesendeten Änderungen, `D` beides zusammen. Geändert wird mit `tu('name', …)`. Der Name muss im Google-Skript bekannt sein, das liegt nicht hier. Was lokal passiert, steht in `lokal`.
- Neue Einstellungen für alle Geräte brauchen kein neues Skript: `tu('zustaendig', 'app:schluessel', 'Text bis 500 Zeichen')`, lesen mit `D.zu['app:schluessel']`. Nur für dieses Gerät: `schreib('name', wert)` und `lies('name', vorgabe)`.
- Klicks: `data-a="name"` ruft `AKT.name(dataset)`. Formulare: `data-f="name"` ruft `FORM.name()`. Fenster: `dialog(html)`. Eingaben von Menschen immer mit `esc()` ausgeben.
- Namen und CSS-Klassen vor dem Anlegen suchen: Doppelte Namen legen die App lahm, `.mehr` und `reihe` gibt es zum Beispiel schon.
- Kein Lookbehind in regulären Ausdrücken, ältere iPhones können das nicht.
- Texte: Deutsch, Du-Form, kurz, ohne Gedankenstriche. Tippflächen mindestens 44 Pixel. Hell, freundlich, wie der Rest.
- Prüfen: `python3 pruefung/pruefung.py`, danach die Bilder in `/tmp/pruefung` ansehen und die neue Funktion selbst durchklicken.
- Dieses Verzeichnis ist öffentlich. Hier stehen niemals Namen, Adressen, Kennungen, Zugangscodes oder die Adresse des Skripts.
- Spartöpfe: Beträge und PIN stehen nur im Arbeitsspeicher (`TF`). Sie dürfen nie in `localStorage`, in Mitteilungen, auf die Startseite oder in den Bilderrahmen. Die Rechnung macht das Google-Skript. Die Blätter dazu in der Tabelle nicht lesen und nicht ändern.
