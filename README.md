<h1 align="center">NIGIN · Aareplay</h1>

<p align="center"><b><a href="https://github.com/marcohost33-maker/nigin-aareplay/blob/main/NIGIN_Aareplay_R19.html">⬇ HTML herunterladen</a></b> &nbsp;·&nbsp; Version R19 · Vorschau</p>
<p align="center"><sub>Eine Datei · läuft offline · ohne Konto · die Welt sendet keine Daten</sub></p>

<p align="center"><img src="docs/screenshot.png" width="720" alt="Bildschirmfoto aus Aareplay: Der Fuchs Nigin steht von hinten gesehen auf einem Kieselweg zwischen Bäumen, rechts liegt der türkisblaue Fluss, dahinter Häuser und Berge. Oben links das Tierbild zum Wechseln, oben in der Mitte die Flusskarte, unten zwei runde Steuerfelder für Laufen und Blick sowie Knöpfe für Ruf, Schleichen, Karte, Blick, Spur und Sprung."></p>

Sei **Nigin**, der Fuchs, oder **Digi Cat**, die Katze, und streife frei durch eine kleine 3D-Welt am Aareufer. Nigin liest Spuren, Digi Cat klettert auf den Hochsitz, und beide springen. Es gibt acht Orte auf der Flusskarte und, wenn du magst, sechs Uferzeichen zum Aufspüren. Einen Zwang gibt es nicht: Du kannst auch einfach spazieren.

<p align="center"><img src="docs/hochsitz.jpg" width="720" alt="Bildschirmfoto aus Aareplay: Digi Cat, eine getigerte Katze, steht auf dem Holzboden eines Hochsitzes neben dem Baumstamm. Dahinter liegen ein Kieselweg, der nächste Hochsitz und der türkisblaue Fluss."></p>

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
| Umsehen | **Pfeiltasten** | Maus ziehen; rechtes Steuerfeld | rechter Stick |
| Springen | **Leertaste** | *Sprung* | A |
| Fähigkeit: Spur lesen (Nigin), klettern (Digi Cat) | **E** | *Spur* oder *Klettern* | B |
| Tier wechseln (nur am Boden) | **X** | Tierbild oben links | Select |
| Flusskarte | **M** | *Flusskarte* | – |
| Richtung zum Ziel zeigen / dem Weg folgen | **Q** / **G** | *Spüren* / *Folgen* (sobald ein Ziel gesetzt ist) | X / Steuerkreuz oben |
| Rufen, schleichen | **F**, **C** | *Ruf* oder *Miau*, *Schleichen* | L3, LB |
| Vollbild | **V** | Knopf oben rechts | – |
| Pause und Menü | **P** oder **Esc** | Knopf oben rechts | Start |

Auf der Flusskarte wählst du einen Ort oder einen eigenen Punkt und bestätigst mit *Ziel markieren*. Sie lässt sich mit **+**, **−** oder zwei Fingern vergrössern und mit den Pfeiltasten verschieben.

Alle Tasten in dieser Tabelle ausser **P** und **Esc** kannst du unter *Uferpause → Steuerung → Tasten umbelegen* ändern. Ein Knopf stellt um auf Laufen mit den Pfeiltasten, einer stellt den Standard wieder her. Die Wahl gilt bis zum Neuladen, weil das Spiel nichts im Browser speichert.

Unter *Uferpause → Steuerung* stellst du ausserdem ein, wie gross die Ruhezone der beiden Steuerfelder ist, und probierst sie bei *Beide Daumen testen* aus. Ruckelt das Bild, hilft unter *Bild & Ton* ein leichterer Grafikmodus oder eine kleinere Auflösung. Ohne WebGL zeichnet das Spiel auf dem Prozessor; auf langsamen Geräten kann das stark ruckeln.

## Barrierefreiheit

- **Reduzierte Bewegung:** Meldet das System „Bewegung reduzieren“, startet das Spiel mit ausgeschaltetem Wind. Er lässt sich unter *Bild & Ton* auch jederzeit umschalten.
- **Grosse Schrift:** *Uferpause → Bild & Ton → Grosse Schrift* verdoppelt die Schrift im Menü.
- **Tastatur:** Laufen, Karte und Menü gehen ohne Maus; angewählte Knöpfe zeigen einen deutlichen Rahmen. Die Spieltasten sind frei belegbar.
- **Kamera:** drei Geschwindigkeiten, senkrechte Achse umkehrbar.
- **Noch nicht:** Gamepad-Knöpfe umbelegen und eine Belegung über das Neuladen hinaus behalten.

## Was es ist und was (noch) nicht

- Die Landschaft ist an die Aare angelehnt, aber frei modelliert. Es sind keine Geodaten, Fotos oder fremden Bilder eingebaut.
- **Keine Gerätetests:** R19 ist in Chromium, Firefox und WebKit mit Software-Rendering und simulierten Berührungen geprüft, noch nicht auf echten Telefonen oder Tablets. Bildrate, Wärme und Akkuverbrauch auf Geräten sind unbekannt.
- **Pfoten:** Beide Tiere benutzen denselben Schrittplaner. Eine tragende Pfote bleibt liegen, bis das Bein zu kurz wird; die Zahlen stehen unten. Dafür hebt die Katze ihre Pfoten früher als in R17: Beim Wenden stehen etwa 11 % weniger Pfoten am Boden. In 3 bis 5 % der Bilder berührt keine den Boden.
- **Hang:** Der Rumpf neigt sich in Laufrichtung mit, aber nicht seitlich. Quer zum steilen Hang gleichen allein die Beine aus.
- **Sicht:** Laub zwischen Kamera und Tier wird durchscheinend, am Hochsitz auch der Stamm. Über Gelände steigt sie hinweg. Häuser und Zäune können das Tier weiterhin kurz verdecken.
- Das Spiel erzeugt auf Wunsch eine kleine Datei mit deinen Uferzeichen für das *Uferbuch*. Dieses Begleitheft gehört nicht zu diesem Repository.

## Datenschutz

- Die Welt läuft vollständig lokal; die Datei lädt nichts nach und baut von sich aus keine Netzwerkverbindungen auf. Eine Content-Security-Policy sperrt sie zusätzlich.
- Im Browser wird nichts gespeichert. Den Spielstand sicherst und lädst du selbst als Datei.
- Die Bildzeitmessung im Menü bleibt auf deinem Gerät. Ihre Dateien verlassen es nur, wenn du sie weitergibst.
- Keine Konten, keine Cookies, keine Analyse oder Werbung.

## Prüfsumme

SHA-256 (auch in `SHA256SUMS.txt`):

```
58d2e49d01db63d19776cdb71212a97a181c6c4562cef0830b95d3d95f0c2cc7  NIGIN_Aareplay_R19.html
```

## Bauen und prüfen

Die Spieldatei entsteht aus den Quellen in `quelle/`. Der Bau braucht nur Python 3 (geprüft mit 3.12), die Prüfungen zusätzlich Node.js ab Version 22.

```
python quelle/build.py --pruefen          # Neubau ist Byte für Byte gleich, schreibt nichts
node tools/pruefen.mjs                    # Content-Security-Policy und Prüfsumme
node --test "tests/module/test_*.mjs"     # Rechenmodule, ohne Browser
node --test tests/browser.test.mjs        # Spieldatei im Browser (braucht das Paket playwright)
```

- Nach einer Änderung in `quelle/` schreibt `python quelle/build.py` die Spieldatei samt Policy neu, danach erneuert `node tools/pruefen.mjs schreiben` die Prüfsumme.
- `tests/module/test_schritt.mjs` lädt Schrittplaner und Sichtkorridor direkt aus `quelle/`. Die übrigen Dateien in `tests/module/` sind herausgelöste Rechenmodule (Steuerfelder, Projektion, Wegsuche, Spielmodus). `kontakt.mjs` und `plant16.mjs` beschreiben zum Teil den älteren Schrittplaner bis R17. Sie prüfen Rechenregeln, nicht die Spieldatei.
- `tests/browser.test.mjs` prüft die Spieldatei selbst: Start in allen drei Grafikmodi, Tastatur und Umbelegung, Karte und Pause, Wege zwischen allen acht Orten, Pfoten beider Tiere beim Wenden, Halten und Springen, die Schrittfolge beim Schleichen, die Kamera im Gelände und am Hochsitz, die Bedienung auf vier Bildschirmgrössen in Maus- und Touch-Ansicht, auch mit 30 % grösserer Schrift und den Textabständen aus WCAG 2.2, 1.4.12, den Verlust der Grafik und den Hinweis ohne JavaScript. Jede Netzanfrage zählt als Fehler. `AARE_BROWSER=firefox` oder `webkit` wählt einen anderen Browser. Er läuft mit Software-Rendering und ersetzt keinen Test auf echten Geräten.
- `node tests/messen.mjs gang wenden 420 444 fuchs`, `node tests/messen.mjs gelaende 25` und `node tests/messen.mjs sicht` geben die Messwerte der folgenden Tabellen aus. Mit `AARE_FILE=<pfad>` messen sie auch eine ältere Fassung.

### Messwerte R18 und R19

Je Zeile 24 zufällige Steuerfolgen mit zusammen 3600 Takten auf sechs Feldern von eben bis steil, Folgen 420 bis 443. Diese Folgen wurden beim Entwickeln nicht benutzt. Alle Lagen stammen aus dem gezeichneten Netz, nicht aus den Angaben des Schrittplaners. Chromium, Firefox und WebKit liefern in einer Stichprobe dieselben Werte.

| R18 → R19 | tragende Pfote rutscht über 10 mm | Sohle unter 1 cm Höhe wandert über 100 mm je Takt | Takte ohne tragende Pfote | tragende Sohle über (+) oder im (−) Boden, Extremwerte |
|---|---|---|---|---|
| Nigin, Wenden | 86 → 0 | 89 → 0 | 10,4 → 4,6 % | −7 bis +4 → −7 bis 0 mm |
| Nigin, Anhalten | 55 → 0 | 59 → 1 | 9,9 → 3,0 % | −7 bis +4 → −7 bis 0 mm |
| Nigin, Springen | 33 → 0 | 28 → 0 | 18,1 → 5,1 % | −7 bis +3 → −7 bis 0 mm |
| Digi Cat, Wenden | 0 → 0 | 15 → 1 | 5,0 → 4,7 % | −51 bis +42 → +1 bis +15 mm |
| Digi Cat, Anhalten | 0 → 0 | 23 → 8 | 3,3 → 3,1 % | −49 bis +57 → +1 bis +7 mm |
| Digi Cat, Springen | 0 → 0 | 6 → 0 | 5,1 → 4,9 % | −42 bis +42 → +1 bis +7 mm |

Nicht in der dritten Spalte steht der Takt der Landung, weil dort der ganze Körper noch fliegt (Digi Cat 10 → 11 Wege über 100 mm, Nigin 0 → 4).

| Kamera im Gelände (24 528 Einstellungen) | R18 | R19 |
|---|---|---|
| Auge im Boden oder weniger als 12 cm darüber | 242 | 0 |
| Gelände verdeckt die Rumpfmitte | 230 | 3 |
| tiefste Lage des Auges | 4,6 m unter der Wiese | 35 cm darüber |

Am Hochsitz ist Digi Cat in allen 1152 geprüften Einstellungen zu sehen, im Mittel zu 88, 88 und 91 % (R17: in 880 ganz oder fast ganz verdeckt).

Die Bildzeit am Boden liegt im Vergleich mit Software-Rendering bei R17 (höchstens 5 % Unterschied). Am Hochsitz rechnen die leichte Ansicht rund ein Viertel und die CPU-Ansicht rund ein Drittel länger als R17. Ein Versuch ohne Sichtkorridor zeigt, dass dieser davon nur 1 ms von 7 ms in der CPU-Ansicht ausmacht. Der Rest entsteht, weil dort jetzt die Landschaft statt nahem Laub im Bild ist.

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
