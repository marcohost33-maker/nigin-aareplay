<h1 align="center">NIGIN · Aareplay</h1>

<p align="center"><b><a href="https://github.com/marcohost33-maker/nigin-aareplay/blob/main/NIGIN_Aareplay_R17.html">⬇ HTML herunterladen</a></b> &nbsp;·&nbsp; Version R17 · Vorschau</p>
<p align="center"><sub>Eine Datei · läuft offline · ohne Konto · die Welt sendet keine Daten</sub></p>

<p align="center"><img src="docs/screenshot.png" width="720" alt="Bildschirmfoto aus Aareplay: Der Fuchs Nigin steht von hinten gesehen auf einem Kieselweg zwischen Bäumen, rechts liegt der türkisblaue Fluss, dahinter Häuser und Berge. Oben links das Tierbild zum Wechseln, oben in der Mitte die Flusskarte, unten zwei runde Steuerfelder für Laufen und Blick sowie Knöpfe für Ruf, Schleichen, Karte, Blick, Spur und Sprung."></p>

Sei **Nigin**, der Fuchs, oder **Digi Cat**, die Katze, und streife frei durch eine kleine 3D-Welt am Aareufer. Nigin liest Spuren, Digi Cat klettert auf den Hochsitz, und beide springen. Es gibt acht Orte auf der Flusskarte und, wenn du magst, sechs Uferzeichen zum Aufspüren. Einen Zwang gibt es nicht: Du kannst auch einfach spazieren.

*English summary:* Roam a small 3D river landscape as Nigin the fox or as Digi Cat. The fox follows tracks, the cat climbs, both jump; a river map shows eight places and six optional trail signs. A single HTML file that runs offline, needs no account and sends no data. The game texts are in German.

## So startest du

1. *HTML herunterladen* öffnen und dort den Knopf *Download raw file* drücken.
2. Die Datei mit Chrome, Edge, Firefox oder Safari öffnen. Es ist keine Installation nötig, nur JavaScript muss aktiv sein.
   - Auf iPhone und iPad zeigt die Vorschau der Dateien-App kein JavaScript. Die Datei dort über *Teilen* in einem Browser öffnen.

## Bedienung

| Aktion | Tastatur | Maus / Touch | Gamepad |
|---|---|---|---|
| Laufen | **W A S D** | linkes Steuerfeld | linker Stick |
| Sprinten | **Umschalt** | linkes Steuerfeld ganz auslenken | RB |
| Umsehen | Pfeiltasten | Maus ziehen; rechtes Steuerfeld | rechter Stick |
| Springen | **Leertaste** | *Sprung* | A |
| Fähigkeit: Spur lesen (Nigin), klettern (Digi Cat) | **E** | *Spur* oder *Klettern* | B |
| Tier wechseln (nur am Boden) | **X** | Tierbild oben links | Select |
| Flusskarte | **M** | *Flusskarte* | – |
| Richtung zum Ziel zeigen / dem Weg folgen | **Q** / **G** | *Spüren* / *Folgen* (sobald ein Ziel gesetzt ist) | X / Steuerkreuz oben |
| Rufen, schleichen | **F**, **C** | *Ruf* oder *Miau*, *Schleichen* | L3, LB |
| Vollbild | **V** | Knopf oben rechts | – |
| Pause und Menü | **P** oder **Esc** | Knopf oben rechts | Start |

Auf der Flusskarte wählst du einen Ort oder einen eigenen Punkt und bestätigst mit *Ziel markieren*. Sie lässt sich mit **+**, **−** oder zwei Fingern vergrössern und mit den Pfeiltasten verschieben.

Unter *Uferpause → Steuerung* stellst du ein, wie gross die Ruhezone der beiden Steuerfelder ist, und probierst sie bei *Beide Daumen testen* aus. Ruckelt das Bild, hilft unter *Bild & Ton* ein leichterer Grafikmodus oder eine kleinere Auflösung. Ohne WebGL zeichnet das Spiel auf dem Prozessor; auf langsamen Geräten kann das stark ruckeln.

## Barrierefreiheit

- **Reduzierte Bewegung:** Meldet das System „Bewegung reduzieren“, startet das Spiel mit ausgeschaltetem Wind. Er lässt sich unter *Bild & Ton* auch jederzeit umschalten.
- **Grosse Schrift:** *Uferpause → Bild & Ton → Grosse Schrift* verdoppelt die Schrift im Menü.
- **Tastatur:** Laufen, Karte und Menü gehen ohne Maus; angewählte Knöpfe zeigen einen deutlichen Rahmen.
- **Kamera:** drei Geschwindigkeiten, senkrechte Achse umkehrbar.
- **Noch nicht:** Tasten umbelegen.

## Was es ist und was (noch) nicht

- Die Landschaft ist an die Aare angelehnt, aber frei modelliert. Es sind keine Geodaten, Fotos oder fremden Bilder eingebaut.
- **Keine Gerätetests:** R17 ist nur in Desktop-Browsern mit simulierten Berührungen geprüft, noch nicht auf echten Telefonen oder Tablets. Bildrate, Wärme und Akkuverbrauch auf Geräten sind unbekannt.
- **Pfoten rutschen noch:** Beim Wenden kann eine aufgesetzte Pfote sichtbar über den Boden gleiten. In einer Messreihe mit 64 Eingabefolgen und 15 226 Bildpaaren kam das 690-mal über mehr als 10 cm vor; in 674 dieser Fälle war die seitliche Reichweite des Beins beteiligt. Zwei Lösungsversuche machten die Summe der Rutschwege grösser und sind deshalb nicht im Spiel.
- Das Spiel erzeugt auf Wunsch eine kleine Datei mit deinen Uferzeichen für das *Uferbuch*. Dieses Begleitheft gehört nicht zu diesem Repository.

## Datenschutz

- Die Welt läuft vollständig lokal; die Datei lädt nichts nach und baut von sich aus keine Netzwerkverbindungen auf. Eine Content-Security-Policy sperrt sie zusätzlich.
- Im Browser wird nichts gespeichert. Den Spielstand sicherst und lädst du selbst als Datei.
- Die Bildzeitmessung im Menü bleibt auf deinem Gerät. Ihre Dateien verlassen es nur, wenn du sie weitergibst.
- Keine Konten, keine Cookies, keine Analyse oder Werbung.

## Prüfsumme

SHA-256 (auch in `SHA256SUMS.txt`):

```
a75b281a4d633aef5800a5d69fc5591e4fa01919e3da5e2502628ce1e0beb431  NIGIN_Aareplay_R17.html
```

## Bauen und prüfen

Die Spieldatei entsteht aus den Quellen in `quelle/`. Der Bau braucht nur Python 3 (geprüft mit 3.12), die Prüfungen zusätzlich Node.js ab Version 22.

```
python quelle/build.py --pruefen          # Neubau ist Byte für Byte gleich, schreibt nichts
node tools/pruefen.mjs                    # Content-Security-Policy und Prüfsumme
node --test "tests/module/test_*.mjs"     # Rechenmodule, ohne Browser
node --test tests/browser.test.mjs        # Rauchtest in Chromium (braucht das Paket playwright)
```

- Nach einer Änderung in `quelle/` schreibt `python quelle/build.py` die Spieldatei samt Policy neu, danach erneuert `node tools/pruefen.mjs schreiben` die Prüfsumme.
- `tests/module/` enthält herausgelöste Rechenmodule (Steuerfelder, Projektion, Pfotenkontakt, Wegsuche, Spielmodus). Sie prüfen die Rechenregeln, nicht die Spieldatei selbst.
- Der Rauchtest startet das Spiel, zeichnet mit WebGL und auf dem Prozessor, läuft ein Stück, wechselt das Tier, öffnet Karte und Pause und sucht Wege zwischen allen acht Orten. Er meldet jede Netzanfrage als Fehler. Er läuft mit Software-Rendering und ersetzt keinen Test auf echten Geräten.

Was sich je Version geändert hat, steht in [CHANGELOG.md](CHANGELOG.md).

## Lizenz

Kostenlos spielen und unverändert nicht-kommerziell weitergeben ist erlaubt, mit Herkunftsangabe. Alles Weitere regelt die [NIGIN Spielnutzungs-Lizenz](LICENSE.md).

## Die NIGIN-Welten

Nigin ist ein Füchslein, das mit Tierwesen durch verschiedene Welten zieht. Jede Welt ist eine eigene, offline spielbare Datei:

- [Drei Wesen](https://github.com/marcohost33-maker/nigin-drei-wesen), Fuchs, Rabe und Geist in einer kleinen 3D-Welt · [▶ spielen](https://marcohost33-maker.github.io/nigin-drei-wesen/)
- [Hauswelt](https://github.com/marcohost33-maker/nigin-hauswelt), Atelierhaus und Aarewelt zum Erkunden in 3D · [▶ spielen](https://marcohost33-maker.github.io/nigin-hauswelt/)
- [Wasserwelt](https://github.com/marcohost33-maker/nigin-wasserwelt), interaktive 3D-Wasserwelt mit Wetter und Unterwasser · [▶ spielen](https://marcohost33-maker.github.io/nigin-wasserwelt/)
- [Weltengenerator](https://github.com/marcohost33-maker/nigin-weltengenerator-studio), Landschaften aus Parametern und Hex-Baukasten · [▶ spielen](https://marcohost33-maker.github.io/nigin-weltengenerator-studio/)
- [Städtegenerator](https://github.com/marcohost33-maker/nigin-staedtegenerator), Stadtgenerator mit Comic-Studio und Missionen · [▶ spielen](https://marcohost33-maker.github.io/nigin-staedtegenerator/)
- [Vegetation Lab](https://github.com/marcohost33-maker/nigin-vegetation-lab), Wiese und Kornfeld auf Hexfeldern, mit Wind · [▶ spielen](https://marcohost33-maker.github.io/nigin-vegetation-lab/)
- **Aareplay**, frei am Aareufer als Fuchs oder Katze *(du bist hier)*

<sub>Coworker Research / Coworkerz · gebaut als Mensch-plus-KI-Zusammenarbeit</sub>
