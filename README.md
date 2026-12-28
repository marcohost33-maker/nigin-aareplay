<h1 align="center">NIGIN · Aareplay</h1>

<p align="center"><b><a href="https://github.com/marcohost33-maker/nigin-aareplay/blob/main/NIGIN_Aareplay_R20.html">⬇ HTML herunterladen</a></b> &nbsp;·&nbsp; Version R20 · Vorschau</p>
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

Alle Tasten in dieser Tabelle ausser **P** und **Esc** kannst du unter *Uferpause → Steuerung → Tasten umbelegen* ändern. Ein Knopf stellt um auf Laufen mit den Pfeiltasten, einer stellt den Standard wieder her. Direkt darunter liegt *Gamepad umbelegen* für alle Knöpfe ausser Start. Das Spiel speichert nichts im Browser: Die Belegung gilt bis zum Neuladen und steht im Spielstand, wenn du ihn unter *Uferpause → Spielstand* sicherst.

Unter *Uferpause → Steuerung* stellst du ausserdem ein, wie gross die Ruhezone der beiden Steuerfelder ist, und probierst sie bei *Beide Daumen testen* aus. Ruckelt das Bild, hilft unter *Bild & Ton* ein leichterer Grafikmodus oder eine kleinere Auflösung. Welcher Modus auf deinem Gerät am schnellsten ist, misst dort *Gerät prüfen* in rund 25 Sekunden. Ohne WebGL zeichnet das Spiel auf dem Prozessor; auf langsamen Geräten kann das stark ruckeln.

## Barrierefreiheit

- **Reduzierte Bewegung:** Meldet das System „Bewegung reduzieren“, startet das Spiel mit ausgeschaltetem Wind. Er lässt sich unter *Bild & Ton* auch jederzeit umschalten.
- **Grosse Schrift:** *Uferpause → Bild & Ton → Grosse Schrift* verdoppelt die Schrift im Menü.
- **Tastatur:** Laufen, Karte und Menü gehen ohne Maus; angewählte Knöpfe zeigen einen deutlichen Rahmen. Die Spieltasten sind frei belegbar.
- **Gamepad:** Alle Knöpfe ausser Start sind frei belegbar.
- **Hoher Kontrast:** Gewählte Reiter und eingeschaltete Knöpfe bleiben im Kontrastmodus des Systems erkennbar.
- **Kamera:** drei Geschwindigkeiten, senkrechte Achse umkehrbar.
- **Noch nicht:** Das Menü mit dem Gamepad bedienen und die Sticks tauschen.

## Was es ist und was (noch) nicht

- Die Landschaft ist an die Aare angelehnt, aber frei modelliert. Es sind keine Geodaten, Fotos oder fremden Bilder eingebaut.
- **Keine Gerätetests:** R20 ist in Chromium, Firefox und WebKit mit Software-Rendering und simulierten Berührungen geprüft, noch nicht auf echten Telefonen oder Tablets. Bildrate, Wärme und Akkuverbrauch auf Geräten sind unbekannt. Hilfreich ist der Text aus *Uferpause → Bild & Ton → Gerät prüfen*.
- **Pfoten:** Beide Tiere benutzen denselben Schrittplaner. Eine tragende Pfote bleibt liegen, bis das Bein zu kurz wird; die Zahlen stehen unten. Dafür hebt die Katze ihre Pfoten früher als in R17: Beim Wenden stehen etwa 11 % weniger Pfoten am Boden. In 2 bis 7 % der Bilder berührt keine den Boden.
- **Hang:** Der Rumpf neigt sich in Laufrichtung zu drei Vierteln und quer dazu zur Hälfte mit, den Rest gleichen die Beine aus. Steht Digi Cat ganz quer am steilsten Hang (25 bis 45°), bleiben ihre talseitigen Pfoten bis 4 cm über dem Boden. An einer senkrechten Stufe kann eine Sohle seitlich hineinragen.
- **Sicht:** Laub zwischen Kamera und Tier wird durchscheinend, am Hochsitz auch der Stamm. Das gilt auch für Hecken und Blumen am Atelierhaus. Über Gelände steigt die Kamera hinweg. Dicht an Häusern verdecken Hausteile das Tier noch selten: in 2 von 12 000 zufälligen Lagen zu mehr als der Hälfte.
- Das Spiel erzeugt auf Wunsch eine kleine Datei mit deinen Uferzeichen für das *Uferbuch*. Dieses Begleitheft gehört nicht zu diesem Repository.

## Datenschutz

- Die Welt läuft vollständig lokal; die Datei lädt nichts nach und baut von sich aus keine Netzwerkverbindungen auf. Eine Content-Security-Policy sperrt sie zusätzlich.
- Im Browser wird nichts gespeichert. Den Spielstand sicherst und lädst du selbst als Datei.
- *Gerät prüfen* und die Bildzeitmessung im Menü bleiben auf deinem Gerät. Texte und Dateien daraus verlassen es nur, wenn du sie weitergibst. Der Text enthält Bildgrösse und Zeiten, aber keine Angaben zu Gerät oder Browser.
- Keine Konten, keine Cookies, keine Analyse oder Werbung.

## Prüfsumme

SHA-256 (auch in `SHA256SUMS.txt`):

```
a2c576fd9b7982969eb0b661d75167d0bd478b57770c7c62ab18a3f4ff03efd4  NIGIN_Aareplay_R20.html
```

## Bauen und prüfen

Die Spieldatei entsteht aus den Quellen in `quelle/`. Der Bau braucht nur Python 3 (geprüft mit 3.12), die Prüfungen zusätzlich Node.js ab Version 22.

```
python quelle/build.py --pruefen          # Neubau ist Byte für Byte gleich, schreibt nichts
node tools/pruefen.mjs                    # Content-Security-Policy und Prüfsumme
node --test "tests/module/test_*.mjs"     # Rechenmodule, ohne Browser
node --test tests/browser.test.mjs        # Spieldatei im Browser (braucht die Pakete playwright und axe-core)
node tests/gegenprobe.mjs                 # baut Fehler ein und prüft, ob die Browsertests sie finden
```

- Nach einer Änderung in `quelle/` schreibt `python quelle/build.py` die Spieldatei samt Policy neu, danach erneuert `node tools/pruefen.mjs schreiben` die Prüfsumme.
- `tests/module/test_schritt.mjs` lädt Schrittplaner und Sichtkorridor direkt aus `quelle/`. Die übrigen Dateien in `tests/module/` sind herausgelöste Rechenmodule (Steuerfelder, Projektion, Wegsuche, Spielmodus). `kontakt.mjs` und `plant16.mjs` beschreiben zum Teil den älteren Schrittplaner bis R17. Sie prüfen Rechenregeln, nicht die Spieldatei.
- `tests/browser.test.mjs` prüft die Spieldatei selbst: Start in allen drei Grafikmodi, Tastatur und Umbelegung, Karte und Pause, Wege zwischen allen acht Orten, Pfoten beider Tiere beim Wenden, Halten, Springen, quer am Hang und an einer steilen Böschung, die Schrittfolge beim Schleichen, die Kamera im Gelände, am Hochsitz und am Atelierhaus, Gamepad und Belegung im Spielstand, *Gerät prüfen*, Barrieren nach WCAG A und AA mit axe-core, die Bedienung auf vier Bildschirmgrössen in Maus- und Touch-Ansicht, auch mit 30 % grösserer Schrift und den Textabständen aus WCAG 2.2, 1.4.12, den Verlust der Grafik und den Hinweis ohne JavaScript. Jede Netzanfrage zählt als Fehler. `AARE_BROWSER=firefox` oder `webkit` wählt einen anderen Browser. Er läuft mit Software-Rendering und ersetzt keinen Test auf echten Geräten.
- `tests/gegenprobe.mjs` prüft die Prüfungen. Jeder der eingebauten Fehler muss genau den Test rot machen, der ihn finden soll; Abstürze und Zeitüberschreitungen zählen nicht.
- `node tests/messen.mjs gang wenden 420 444 fuchs`, `node tests/messen.mjs hang`, `node tests/messen.mjs garten 600 1`, `node tests/messen.mjs gelaende 25` und `node tests/messen.mjs sicht` geben die Messwerte der folgenden Tabellen aus. Mit `AARE_FILE=<pfad>` messen sie auch eine ältere Fassung.

### Messwerte R19 und R20

Je Zeile 24 zufällige Steuerfolgen mit zusammen 3600 Takten auf sechs Feldern von eben bis steil, Folgen 420 bis 443. Alle Lagen stammen aus dem gezeichneten Netz, nicht aus den Angaben des Schrittplaners. Eine tragende Pfote rutscht in keiner der beiden Fassungen über 10 mm.

| R19 → R20 | Sohle unter 1 cm Höhe wandert über 100 mm je Takt | dasselbe im Takt der Landung | Takte ohne tragende Pfote | tragende Sohle über (+) oder im (−) Boden, Extremwerte |
|---|---|---|---|---|
| Nigin, Wenden | 0 → 0 | 0 → 0 | 4,6 → 4,4 % | −7 bis 0 → −7 bis 0 mm |
| Nigin, Anhalten | 1 → 1 | 0 → 0 | 3,0 → 2,9 % | −7 bis 0 → −7 bis 0 mm |
| Nigin, Springen | 0 → 0 | 4 → 0 | 5,1 → 5,7 % | −7 bis 0 → −7 bis 0 mm |
| Digi Cat, Wenden | 1 → 2 | 0 → 0 | 4,7 → 4,8 % | +1 bis +15 → +1 bis +7 mm |
| Digi Cat, Anhalten | 8 → 1 | 0 → 0 | 3,1 → 3,1 % | +1 bis +7 → +1 bis +7 mm |
| Digi Cat, Springen | 0 → 0 | 11 → 0 | 4,9 → 4,6 % | +1 bis +7 → +1 bis +7 mm |

Drei weitere Reihen (Folgen 700 bis 723, 900 bis 923 und 1000 bis 1023) bestätigen das. Über alle vier Reihen zusammen sinken die Wege über 100 mm bei der Landung von 24 auf 0 (Nigin) und von 53 auf 0 (Digi Cat). Keine tragende Katzenpfote steht dort höher als 7 mm (R19: 68 mm). Nigins Pfoten reichen an einer steilen Böschung noch 19 statt 81 mm in den Boden, an einer 8 cm hohen Stufe unverändert 70 mm.

| Quer am Hang, je 8 Stellen | R19 | R20 |
|---|---|---|
| Neigung des Rumpfs bei 15 bis 20° Steigung, Nigin und Digi Cat | 0° und 0° | 8° und 8° |
| Neigung des Rumpfs bei 25 bis 45° Steigung | 0° und 0° | 18° und 17° |
| grösste Höhe tragender Katzenpfoten auf der Talseite, 25 bis 45° | 113 mm | 38 mm |

| Garten am Atelierhaus (1200 zufällige Lagen) | R19 | R20 |
|---|---|---|
| Fuchs zu mehr als der Hälfte verdeckt | 58 | 0 |
| davon ganz oder fast ganz | 36 | 0 |

| Kamera im Gelände (24 528 Einstellungen) | R18 | R19 und R20 |
|---|---|---|
| Auge im Boden oder weniger als 12 cm darüber | 242 | 0 |
| Gelände verdeckt die Rumpfmitte | 230 | 3 |
| tiefste Lage des Auges | 4,6 m unter der Wiese | 35 cm darüber |

Am Hochsitz ist Digi Cat in allen 1152 geprüften Einstellungen zu sehen, im Mittel zu 88, 88 und 91 % (R17: in 880 ganz oder fast ganz verdeckt).

R20 zeichnet mit Software-Rendering so schnell wie R19 (Median am Atelierhaus und auf dem Kiesweg: Leicht 168 → 171 ms, Detail 231 → 232 ms, CPU 29 → 28 ms). Am Boden lag R19 bei R17 (höchstens 5 % Unterschied). Am Hochsitz rechnen die leichte Ansicht rund ein Viertel und die CPU-Ansicht rund ein Drittel länger als R17. Ein Versuch ohne Sichtkorridor zeigt, dass dieser davon nur 1 ms von 7 ms in der CPU-Ansicht ausmacht. Der Rest entsteht, weil dort jetzt die Landschaft statt nahem Laub im Bild ist.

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
