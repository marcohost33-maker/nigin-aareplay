# Änderungen · NIGIN Aareplay

Alle nennenswerten Änderungen an diesem Repository stehen hier. Die Form folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [Unreleased]

### Hinzugefügt

- Erste öffentliche Fassung: die Spieldatei (R17, inzwischen `NIGIN_Aareplay_R40.html`), die Quellen für ihren Neubau, Prüfungen und ein Prüflauf bei jedem Pull Request. Die Stände R1 bis R16 wurden hier nicht veröffentlicht.

### R40 · 31.12.2026

**Behoben**

- Neue Fenstergrösse bei offenem Menü oder offener Karte: Der Hintergrund wird nicht mehr schwarz. Die neue Grösse löscht die Zeichenfläche, und in der Pause wurde danach nicht mehr gezeichnet. Jetzt entsteht genau ein neues Bild in der neuen Grösse, ohne dass Zeit vergeht oder sich die Kamera bewegt. Betroffen waren die Grafikmodi mit WebGL.
- Verliert der Browser in der Pause die Grafik und bekommt sie zurück, wird das Bild einmal neu gezeichnet. Bisher blieb der Hintergrund bis zum Weiterspielen leer, weil sich die Fenstergrösse dabei nicht ändert.

**Prüfungen**

- `r40.test.mjs` dreht das Fenster bei offenem Menü und offener Karte hin und zurück. Gezeichnet wird je einmal, und am Schluss muss jeder Bildpunkt gleich sein wie vor der Pause. Dazu drei eingebaute Fehler in der Gegenprobe.
- Der Test misst jetzt Ort, Höhe, Blick und Spielzeit wirklich: Vier der sieben Werte fehlten in der Messung und waren deshalb immer gleich. Neu ist ein Test, der die Grafik in der Pause verliert und zurückholt, dazu ein eingebauter Fehler in der Gegenprobe.

### R39 · 30.12.2026

**Behoben**

- Passt die automatische Auflösung die Bildgrösse an, blitzt das Bild nicht mehr kurz leer auf. Die neue Grösse wurde bisher nach dem Zeichnen gesetzt und löschte das fertige Bild. Jetzt folgt sie direkt vor dem nächsten.

**Prüfungen**

- `r39.test.mjs` liest nach jedem Bild die Bildpunkte, während die Automatik die Auflösung zweimal wechselt. Dazu ein eingebauter Fehler in der Gegenprobe.

### R38 · 30.12.2026

Fasst die internen Stände R36, R37 und R38c sowie die Hangkorrektur H3 zusammen. Alle Änderungen am Spiel betreffen die Darstellung von Digi Cat.

**Behoben**

- Sprung bergauf: Der Rumpf stellt sich auf den Hang ein, sobald dieser näher kommt, auch wenn die Katze noch steigt. Die Stützpfote setzt am Boden auf statt darüber. Eine fliegende Pfote, die in den Hang gerät, wird je nach Grösse der Katze um bis zu 40 cm statt 20 cm angehoben.
- Die freie Sohle behält beim Abbremsen und an Stufen Abstand zum Boden, und ein begonnener Schritt wird auch im Stand sauber beendet. Am Steilhang rechnet die Kollision mit der wirklichen Oberfläche.

**Geändert**

- Beim Abheben dreht die Pfote weich aus dem Weltwinkel des Standes. Kleine freie Schritte gleiten weniger zur Seite. Schritte ab 10 cm bleiben unverändert, damit das Aufsetzen nicht ruckt.

**Prüfungen**

- `r36.test.mjs`, `r37.test.mjs` und `r38.test.mjs`, drei Dateien mit Modultests und zwölf eingebaute Fehler in der Gegenprobe. `messen.mjs` erfasst Schrittwechsel, Eindringtiefe und den stärksten Ausschlag über alle Sohlenpunkte.

### R35 · lokale Vorschau vom 29.12.2026

- Icon und App-Angaben im Ordner `app/`: Die Webfassung lässt sich auf Android und iPhone als App installieren. Die Spieldatei bleibt unverändert.
- Optionaler Steuerring bei Berührung mit gleichbleibender Bedienfläche.
- Digi Cat verteilt die Drehung über den Pfotenwechsel und hebt die freie Sohle im Schrittbogen an.
- Kollision am Hang und Standkorrektur an Stufenkanten nachgebessert.
- Die Pfotenlupe erfasst jetzt die freien Pfoten zwischen den Standphasen und nennt die anderen Standpfoten.

### R34 · lokale Vorschau vom 29.12.2026

- Die Winkelanzeige bleibt ausserhalb des Daumenbereichs und berücksichtigt die Endlagen der Kamera.
- Digi Cat bremst an der Stufenkante auch beim unmittelbar folgenden Aufsetzen. Die Standbindung bleibt bei 45°.
- Vergleich mit 48 neuen Kontrollläufen, direkte Messung einzelner Takte und interaktive Pfotenlupe für die Nachprüfung.

### R33 · lokale Vorschau vom 29.12.2026

- Beim Antippen des rechten Steuerfeldes sind Richtung, Winkel und Abbruch vor dem Loslassen sichtbar. Auch die Übung zeigt die Vorschau.
- Digi Cat bereitet Kurven beim Abheben vor. Die Beinstellung am steilen Hang und der Abstand freier Pfoten an Geländekanten wurden korrigiert.
- Testreihen mit drei Körpergrössen, Kontrolle der Bewegung bei unveränderter Laufbahn, eigener Vergleich der CPU- und Shaderberechnungen und drei neue Gegenproben.

### R32 · lokale Vorschau vom 29.12.2026

- Wahlweise dreht ein kurzer Tipp die Sicht um 15°, 30° oder 45°. Die Steuerung berücksichtigt umbelegte Tasten, umgekehrte Blickhöhe am Stick und einen abgebrochenen Kontakt.
- Digi Cats Standpfoten halten ihre Ausrichtung, bis der Rumpf um mehr als 45° weitergedreht ist. Die Sohlen folgen dem Pfotengelenk, darüber blendet die Gewichtung weich aus.
- Vergleich gleicher Kontaktpaare mit mehreren Messpunkten, 36 zusätzlichen Steuerfolgen und vier neuen Fehlerszenarien. Prüfung der Exportversion R32 ergänzt.

### R31 · lokale Vorschau vom 29.12.2026

- Frei wählbarer Prüfumfang, feste Prüfszene und Rückkehr zur Spielkamera. Wegmarken, Umgebungstiere und Hundeschatten werden für den Vergleich ausgeblendet.
- Gerätevergleich v2 mit Prüfumfang und Tiergrösse. Der Python-Prüfer liest auch vorhandene v1-Dateien.
- Reichweitengrenze für beide Höhenrichtungen und seitliche Ziele. Direkter Gelenkvergleich im Test, 480 Grenzfälle, drei neue Gegenproben im Browser und eine separate Schattenprüfung.

### R30 · lokale Vorschau vom 29.12.2026

- Optionale dritte Berührung im pausierten Übungsfeld. Beide Sticks und die dritte Fläche müssen gleichzeitig belegt sein.
- Vergleich zweier Geräteprüfungen mit Rohdatenexport und unabhängiger Gegenrechnung. Kurze Reihen sind markiert. Ungleiche Einstellungen verhindern eine Prozentangabe.
- Die Geräteprüfung stellt auch die Kameradämpfung und Bewegung wieder her und endet bei geänderter Fenstergrösse. Die Spielstandversion bleibt unverändert.

### R29 · lokale Vorschau vom 29.12.2026

- Warnzeit beider Figuren im Menü aus der tatsächlichen Spielberechnung. Ohne Jagd bleibt die Einstellung gespeichert, aber inaktiv.
- Neutrale Menüeingabe beim ersten Anschluss und nach dem Öffnen. Eine verlorene linke Maustaste beendet auch den Pointer-Pfad.
- Messzeit und Zahl der langen Intervalle getrennt, Messgrenze sichtbar, neue Gegenrechnung und vollständige Einzeltestprotokolle.
- Drei Vorsprünge im 60-Sekunden-Vergleich. Die Auswertung verbindet beide früheren Messfenster, prüft alle Zuordnungen und verlängert laufende Jagden.

### R28 · lokale Vorschau vom 29.12.2026

- Feste Schritte mit ganzzahligen Zeitanteilen, eigenem Nullzeitpunkt und Schutz vor rückläufigen Zeitstempeln. Messintervalle behalten ihre ursprüngliche Auflösung.
- Verbindungsabbrüche werden beim Ereignis und bei der Abfrage behandelt. Nach der Rückkehr ist eine neutrale Stellung erforderlich.
- Zusätzliche Mausbedienung auf den beiden Steuerfeldern und getrennte Schaltschwellen für die Sprint-Rückmeldung.
- Fortlaufende Bildzeiten mit sieben Klassen, Balken für Gesamtverlauf und letztes Fenster, längster Serie und Spitzenwert. Lokale Gegenrechnung für exportierte Intervalle.
- Neue Tests für die Eingabe, Zeitfenster, Abbrüche und Testauswertung. Eine fehlgeschlagene Prüfung zählt nur, wenn der ausgewählte Test die erwartete Zusicherung verletzt.

### R27 · lokale Vorschau vom 29.12.2026

- Die Bilanz im Talentmenü zeigt pro Tier den Ausgang der letzten Jagd und die Zahlen seit Start oder Laden.
- Ein Fang beendet auch parallele Such- und Bellphasen ohne Fluchtbonus. Talentpunkte sind im selben Spielschritt sichtbar. Der Richtungspfeil priorisiert laufende Angriffe vor dem Vorsprung eines zweiten Hundes.
- Paarweise Messung mit festen Startlagen, vertauschter Reihenfolge und längerem Nachlauf für offene Fälle. Zusätzliche Prüfungen für gleichzeitige Hunde, Fangschutz, kleine Anzeigen und fehlerhafte Messdaten.

### R26 · gegenüber R25

- Mehr Zeit zum Loslaufen ist einzeln wählbar. Eine laufende Warnung bleibt beim Tierwechsel gleich lang. Ein Hund kann während seiner Warnung nicht fangen.
- Dringlichkeit und Abstand entscheiden über die Richtung im Bild. Auf kleinen Bildschirmen bekommt die Warnung Vorrang vor dem Falterzähler. Die passende Fähigkeit wird beim Annähern hervorgehoben.
- Der Zufallsstrom für Geräusche beeinflusst keine Tiere mehr. Erholung wird je Tier geführt. Neustart und Laden räumen alte Jagdzustände auf. Ein weit abgehängter Hund wird genau einmal gezählt.
- Messung meldet offene Jagden gesondert. Zusätzliche Tests für Grenzwerte, Figurenwechsel und Ton.

### R25 · gegenüber R24

**Hinzugefügt**

- Zehn Talente mit Punkten für beide Tiere: Stärke, Gewicht, Grösse, Antritt, Geschwindigkeit, Agilität, Reaktion, Sprungkraft, Gesundheit und Balance. Beide haben gleich viele Stufen, aber anders verteilt. Neuer Reiter *Uferpause → Talente* mit Balken, Vergleich zum anderen Tier, Wirkung in Zahlen und kostenlosem Umverteilen. Am Menüknopf steht, wie viele Punkte frei sind.
- Spezialfähigkeiten: Nigin schlägt im Sprint einen *Haken*, Digi Cat springt den *Riesensatz* (beide mit **E** oder dem goldenen Knopf). Je drei weitere schaltet ein hohes Talent frei: Blitzstart, Feine Nase und Rempler, Samtpfoten, Doppelsprung und Neun Leben.
- Herzen: Ein Fang kostet ein Herz statt gleich der Falter. Ruhe und Verstecke heilen.
- Windlinien im Sprint, fliegende Grashalme und ein weiterer Blick, der näher am Tier bleibt. Bei reduzierter Bewegung ohne Windlinien und ohne Blickwechsel.
- Fünf Browsertests, 17 eingebaute Fehler in der Gegenprobe, `messen.mjs flucht` mit Spezialfähigkeit, Wahl des Tiers und Reaktionszeit, `messen.mjs dinge` für die Sicht dicht an Ballen, Felsen, Holz und Mauern.

**Geändert**

- Sprint 13 (Nigin) und 12 m/s (Digi Cat) statt 11, beide Tiere galoppieren: Der Rumpf streckt und beugt sich, der Hals geht vor, die Ohren legen sich an.
- Hunde auf *Wachsam* sind deutlich leichter: Sie warnen rund eine Sekunde statt einer halben, sind im Verhältnis zum Tier langsamer und werden nach jedem Fang etwas langsamer. Neue Stufe *Scharf* für alle, denen das zu leicht ist.
- Der Spielstand schreibt Revision 8, sobald Punkte verteilt oder Hunde abgehängt sind. Alte Stände laden weiter.
- Die Gegenprobe läuft auf GitHub auf zwei Rechnern nebeneinander.

**Behoben**

- Standen Ballen, Felsen oder Holz zwischen Kamera und Tier, sah man oft nur den Ballen (seit R23): Dicht daneben war das Tier in 68 von 1200 zufälligen Lagen praktisch unsichtbar, jetzt in keiner. Die Kamera steigt so weit, dass sie darüber hinwegschaut.
- Wer aus dem Sprint auf einem Strohballen landete und losliess, rutschte oft auf der anderen Seite hinunter (aus 10 m/s auf 7 von 13 Ballen). Beide Tiere finden oben jetzt Halt, und beim Hochziehen an der Kante bleibt kein Schwung übrig, der sie darüber hinausträgt.

### R24 · gegenüber R23

**Hinzugefügt**

- Nigin kommt auf Bäume: Mit vollem Anlauf rennt der Fuchs den Stamm hinauf bis auf den Ast, mit zu wenig Schwung stösst er sich wieder ab. Hinunter springt er.
- 16 Bäume mit tiefem Ast auf den Wiesen, auf denen die Hunde streifen. Vorher standen dort fast keine.
- Haken schlagen: Hunde rennen im vollen Lauf weite Bögen, schiessen an einer scharfen Wende vorbei und müssen bremsen.
- Auswahl *Gemütlich* für die Hunde: Sie jagen so langsam wie in R23.
- Staub beim Sprint, bei scharfen Wenden, harten Landungen und unter bremsenden Hunden; nach einer harten Landung federt das Tier ein. Bei reduzierter Bewegung kein Staub.
- Hinweis, dass hohes Gras nicht hilft, wenn der Hund schon zusieht.
- Vier Browsertests, zehn eingebaute Fehler in der Gegenprobe, `messen.mjs flucht` mit Haken, Fuchsbaum und Wahl der Hunde.

**Geändert**

- Verstecken lohnt sich jetzt. In R23 entkam man jedem Hund schon durch Geradeausrennen. Neu warnen die Hunde eine halbe Sekunde, sind dann rund sieben Sekunden schneller als das Tier und folgen bis 108 m weit.
- Am Telefon nennen die Hinweise den Knopf («Abstieg») statt einer Taste.

**Behoben**

- *Gerät prüfen* gab ab rund sechs Sekunden je Bild «nicht gemessen» aus, weil die Messung nach zwölf Sekunden mit zwei Bildern endete. Der Prüflauf auf GitHub zu R23 war deshalb rot. Der Test dazu hängt nicht mehr davon ab, wie schnell der Rechner ist.
- Beim Abstieg vom Ast und beim Griff an den Stamm oberhalb des Asts fiel Digi Cat in einem einzigen Bild bis 1,8 m.
- Auf dem Weg zur Leiter glitt Digi Cat auf den Hinterbeinen über die Wiese.
- Beim Sprung hangaufwärts sank das Tier bis 24 cm in den Boden.
- In der README von R23 stand die Prüfsumme von R22 neben der Spieldatei, `SHA256SUMS.txt` war richtig. `tools/pruefen.mjs` vergleicht jetzt auch Stand, Dateiname und Prüfsumme in README und Startseite.

### R23 · gegenüber R22

**Hinzugefügt**

- Beide Tiere springen auf Strohballen, Felsen, Holzstapel, Kisten, Tische, Mauern, Bänke und Stämme und ziehen sich an Kanten hoch. Dafür stehen 25 neue Stellen mit Ballen, Felsen, Holz und Rastplätzen in der Landschaft, dazu 23 Büsche und 20 Flächen mit hohem Gras.
- Digi Cat klettert auf alle 256 Bäume: mit **E**, im Sprung oder im Sprint gegen den Stamm. Oben trägt ein Ast, vom Stamm kann sie abspringen.
- Sechs Hunde (Bäri, Luna, Blässli, Rocky, Kira, Nero) streifen durchs Tal, sehen und hören, suchen und jagen. Busch und hoher Platz schützen, hohes Gras nur ungesehen. *Uferpause → Bild & Ton* stellt sie auf *Wachsam*, *Zahm* oder *Keine*.
- Schmetterlinge in sechs Arten, die beide Tiere haschen, und ein *Falterbuch*.
- Anzeige für Falter und Hunde unter der oberen Leiste, kurze Vibration auf Telefonen (abschaltbar).
- Sechs Browsertests, 16 eingebaute Fehler in der Gegenprobe und `messen.mjs flucht`, das Begegnungen mit Hunden nachspielt.

**Geändert**

- Sprint 11 statt 7,6 m/s, mit Anlauf und kurzem Bremsweg. Das Tempo wächst mit dem Ausschlag des Steuerfelds, das Höchste liegt ganz aussen.
- Das Steuerfeld zum Laufen ist auf Telefonen gut anderthalbmal so gross (151 statt 97 Bildpunkte im Hochformat, 151 statt 90 im Querformat) und zeigt mit einem goldenen Ring, wo der Sprint beginnt.
- Kurz gedrückt springt das Tier niedriger, länger gehalten höher. Im Sprint nimmt es niedrige Hindernisse von selbst.
- *Weiterlaufen* hält auch an, wenn das Tier nur noch an einem Hindernis entlangkriecht.
- Der Spielstand schreibt Revision 7, sobald ein Falter im Buch steht. Alte Stände laden weiter.

**Behoben**

- Digi Cat kletterte die Leiter zum Hochsitz kopfüber hinauf, mit dem Bauch nach aussen (seit R17).
- Harte Kanten in Wolken, Bergen und Wiese auf manchen Telefonen: Das Rauschmuster hing davon ab, wie der Grafikchip den Sinus grosser Zahlen rechnet. Es entsteht jetzt aus ganzen Zahlen.
- Der Schwanz von Digi Cat sah aus wie eine Perlenkette. Er verjüngt sich jetzt gleichmässig.
- Hing am Steilhang eine Katzenpfote in der Luft, hingen die drei anderen für einen Takt mit.

### R22 · gegenüber R21

**Hinzugefügt**

- *Weiterlaufen* mit **B** oder dem Steuerkreuz nach unten: Ein Druck genügt, danach lenkt der Blick. Der nächste eigene Schritt, ein zweiter Druck, Ruhen, Klettern, das Menü oder ein Hindernis hält an.
- *Einrasten* unter *Uferpause → Steuerung*: Ein Druck schaltet den Sprint ein und der nächste wieder aus, und das Steuerfeld zum Laufen bleibt nach dem Loslassen in seiner Richtung, bis du es antippst.
- *Sticks tauschen* tauscht jetzt auch die beiden Steuerfelder auf dem Bildschirm.
- `tests/module/test_tempo.mjs` lässt die automatische Auflösung auf zwölf nachgebildeten Geräten laufen. Dazu drei Browsertests und sieben eingebaute Fehler in der Gegenprobe.

**Geändert**

- Die automatische Auflösung ist auf allen Geräten die Vorgabe, bisher nur auf Telefonen und Tablets. Sie misst über die Zeit statt über 90 Bilder und reagiert darum auch auf langsamen Geräten innert Sekunden. Jede Änderung ist ein Versuch: Kommen die Bilder dadurch nicht schneller, kehrt das scharfe Bild zurück.
- Auf Telefonen mit hoher Pixeldichte darf die Auflösung tiefer sinken als bisher, aber nicht wesentlich unter einen Bildpunkt je CSS-Pixel.
- Der Spielstand schreibt Revision 6, wenn *Einrasten* eingeschaltet oder *Weiterlaufen* umbelegt ist, sonst bleibt das Format gleich. Alte Stände laden weiter. Lag darin schon etwas auf **B** oder dem Steuerkreuz unten, behält es seinen Platz, und *Weiterlaufen* bekommt eine freie Taste.

**Behoben**

- Drei lange Bilder nacheinander, etwa beim Start, schalteten für den Rest der Sitzung auf die CPU-Ansicht. Jetzt bleibt sie nur, wenn sie klar schneller ist, und das Spiel prüft später WebGL erneut.
- Zeichnet ein Telefon im Stromsparmodus nur 30-mal pro Sekunde, blieb das Bild unscharf, ohne dass es etwas brachte.
- An der Grenze zwischen flüssig und ruckelnd wechselte die Auflösung ständig hin und her, in der Nachbildung alle sieben Sekunden.
- *Gerät prüfen* liess auf sehr langsamen Geräten einzelne Ansichten als *nicht gemessen* stehen. Es genügen jetzt drei Bilder, der Text nennt wie bisher ihre Zahl.

### R21 · gegenüber R20

**Hinzugefügt**

- Menü, Karte und *Gerät prüfen* lassen sich mit dem Gamepad bedienen: Steuerkreuz oder linker Stick bewegt den Fokus, A wählt, B geht zurück, LB und RB wechseln den Reiter oder zoomen die Karte, der rechte Stick blättert. Jedes Bedienelement ist so erreichbar.
- *Sticks tauschen* unter *Gamepad umbelegen*. Die Wahl steht im Spielstand (Revision 5, nur wenn getauscht; sonst bleibt das Format gleich).
- `tests/messen.mjs gang` misst auch an zufälligen Orten, am Steilhang und an Stufen, dazu den Winkel zwischen Sohle und Boden und eine Prüfzahl des Laufwegs. Neue Browsertests dafür, für das Ausruhen und für das Gamepad im Menü, dazu sieben weitere eingebaute Fehler in der Gegenprobe.

**Geändert**

- Die Pfoten legen sich an den Hang, statt waagrecht zu bleiben. An Stufen zählt die ganze Sohle statt nur ihre Mitte.
- Ab etwa 17° Steigung ducken sich beide Tiere etwas, und die Beine beugen sich bergseitig stärker. In Laufrichtung neigt sich der Rumpf am Steilhang fast ganz mit.
- Nigin legt sich beim Ausruhen sanft hin statt in einem Bild.
- Der Prüflauf bricht ältere Läufe nicht mehr ab. Sonst meldete *Alles geprüft* dort einen Fehler, den es nicht gab.

**Behoben**

- Am Steilhang lag jede zehnte tragende Katzenpfote und die meisten Fuchspfoten mehr als 15 mm neben dem Boden, einzelne bis 28 cm. An Stufen waren es 4 bis 5 %.
- Nach dem Laden am Hang stand das Tier einige Bilder lang gerade und richtete sich erst dann aus.
- *Stand laden* und *Vollbild* sagen beim Druck mit dem Gamepad, dass der Browser dafür eine Taste, Maus oder Finger verlangt. *Stand laden* blieb sonst stumm.

**Berichtigt**

- Zu R20 hiess es, keine tragende Katzenpfote stehe höher als 7 mm. Das galt nur für die sechs festen Messfelder.

### R20 · gegenüber R19

**Hinzugefügt**

- *Gerät prüfen* unter *Bild & Ton*: Ein Knopf zeigt drei feste Ansichten in jedem Grafikmodus, misst die Zeit bis zum fertigen Bild und gibt einen Text zum Kopieren aus. Das Spiel steht solange still und geht danach unverändert weiter.
- Gamepad-Knöpfe umbelegen. Eine geänderte Tasten- oder Gamepadbelegung steht im Spielstand und kommt beim Laden zurück. Ohne eigene Belegung bleibt das Dateiformat gleich, alte Stände laden weiter.
- Der Rumpf beider Tiere neigt sich auch quer zum Hang.
- Kontrastmodus des Systems: Gewählte Reiter und eingeschaltete Knöpfe bleiben erkennbar.
- Browsertests für Querhang, Garten, Gamepad, Spielstand, *Gerät prüfen* und Barrieren (axe-core). `tests/gegenprobe.mjs` baut Fehler ein und prüft, ob die Tests sie finden. Ein Sammellauf *Alles geprüft* fasst alle Läufe zusammen.

**Geändert**

- Hecken, Blumen und schlanke Bäume am Atelierhaus werden zwischen Kamera und Tier durchscheinend.
- Vor der Landung schwingen die Pfoten gegen die Laufrichtung zurück. Im letzten Takt in der Luft bewegen sie sich noch 3 bis 4 cm über dem Boden weiter statt 7 bis 13 cm.
- Hinweise bleiben so lange stehen, wie ihre Länge zum Lesen braucht. Bisher verschwand *Spring über den Stamm oder lauf aussen vorbei.* nach 1,3 Sekunden.

**Behoben**

- Im Garten am Atelierhaus füllte oft ein Busch das ganze Bild.
- Beim Landen glitten die Pfoten beider Tiere in einem Takt 7 bis 13 cm über den Boden, weil sie noch einen Takt mit dem Körper wanderten.
- An einer steilen Böschung steckten Nigins Pfoten für einige Bilder bis 8 cm im Boden, Digi Cats schwebten bis 7 cm darüber.
- Blieb Digi Cat mitten im Schritt stehen, fiel die freie Pfote auf den Boden und rutschte zum Platz.
- Die Zeichen auf der Reiseseite trugen ihre Beschriftung ohne Rolle, Vorleseprogramme durften sie übergehen.
- Zwei Prüfungen waren blind: Der Schleichtest hätte auch einen Trab durchgelassen, und das Warten auf das Spiel hing vom Zufall ab.

**Bekannte Grenzen**

- Auf echten Geräten ist weiterhin nichts gemessen.
- An senkrechten Stufen kann eine Sohle bis 7 cm seitlich hineinragen.

### R19 · gegenüber R18

**Hinzugefügt**

- Beide Tiere neigen den Rumpf mit dem Hang.
- Beim Schleichen gehen beide Tiere im Schritt: zwei bis drei Pfoten am Boden, auf jede Hinterpfote folgt die Vorderpfote derselben Seite.
- Browsertests für Nigins Pfoten, Kamera im Gelände, Schrittfolge, Bedienung auf vier Bildschirmgrössen in Maus- und Touch-Ansicht, Grafikverlust und Ansicht ohne JavaScript. Der Prüflauf testet zusätzlich in Firefox und WebKit.

**Geändert**

- Nigin benutzt jetzt den Schrittplaner von Digi Cat mit eigenen Massen, auch im Sprung und bei der Landung. Bisher verlor der Fuchs bei jedem Sprung alle Fusspunkte.
- Nach einem Hindernis fährt die Kamera weich an statt mit voller Geschwindigkeit. In einer Stichprobe von 18 000 Takten dreht sich der Blick dabei je Takt höchstens um 11° statt 25°.
- In der CPU-Ansicht ist die Prüfung des Sichtkorridors doppelt so schnell, mit gleichem Ergebnis.

**Behoben**

- Auf steilen Wiesen konnte die Kamera bis 6 m unter dem Boden liegen; das Tier war dann nicht zu sehen.
- Nigins Pfoten glitten beim Wenden bis 18 cm in einem Takt, und in jedem zehnten Takt trug keine Pfote. Beim Schleichen folgte auf jede Hinterpfote die Vorderpfote der falschen Seite.
- Am Steilhang steckten Digi Cats tragende Pfoten bis 5 cm im Boden oder schwebten bis 6 cm darüber.
- Beim Anhalten rückte eine fast gelandete Pfote in einem Takt bis 35 cm an ihren Platz. Vor der Landung am Hang tauchten Pfoten in den Boden.
- Digi Cats Rumpf sackte in jeder kurzen Flugphase beim Rennen um 2 cm ab.
- Ohne JavaScript, zum Beispiel in einer Dateivorschau, stand für immer *Das Ufer entsteht …*. Jetzt erklärt die Datei, was fehlt.
- WebKit 26.6 unter Linux stürzte beim Laden der Datei ohne JavaScript meistens ab.
- *Tasten umbelegen* zeigte leere Tastenfelder, bis man die erste Taste änderte.
- Knöpfe, Reiter und Kartenorte schnitten ihre Beschriftung ab, wenn die Schrift des Geräts gross und breit ist. Sie bricht jetzt um.
- Der Vollbildknopf fehlt jetzt auf Geräten, die kein Vollbild anbieten. Vollbild, Touch und Folgen melden Vorleseprogrammen ihren Zustand nicht mehr doppelt.

**Bekannte Grenzen**

- Der Rumpf neigt sich nicht seitlich. Häuser und Zäune können das Tier kurz verdecken.
- Noch keine Tests auf echten Telefonen und Tablets.

### R18 · gegenüber R17

**Hinzugefügt**

- *Tasten umbelegen* im Menü unter *Steuerung*: jede Spieltaste einzeln, mit Tausch bei Doppelbelegung, Laufen mit den Pfeiltasten auf Knopfdruck und Zurück zum Standard. Alle Hinweise im Spiel zeigen die gewählte Taste.
- Laub zwischen Kamera und Tier wird durchscheinend, am Hochsitz auch der Stamm. Das gilt in allen drei Grafikmodi.
- Browsertests an der Spieldatei für Pfoten, Hochsitz, Tasten und Fehlermeldung sowie `tests/messen.mjs` für eigene Messungen.

**Geändert**

- Neuer Schrittplaner für Digi Cat: Pfoten setzen dort auf, wo sich die Hüfte während des Stehens bewegen wird, und heben ab, bevor das Bein zu kurz wird. Nach dem Anhalten stellt die Katze ihre Pfoten nacheinander zurecht.
- Die Kamera fährt nach einem Hindernis weich wieder aus. Beim Auf- und Abstieg am Hochsitz sprang sie um bis zu 5,8 m je Takt, jetzt höchstens um 0,6 m.

**Behoben**

- Standpfoten der Katze glitten beim Wenden bis 24 cm und beim Anhalten bis 58 cm in einem Takt. Bei 192 Steuerfolgen sanken die Wege über 10 mm von 2149 auf 0.
- Am Hochsitz sass die Kamera 1,6 m neben der Katze im Laub; die Katze war in 880 von 1152 geprüften Einstellungen verdeckt.
- Bei steilem Blick verdeckten Baumkronen am Uferweg das Tier.
- Ein Skriptfehler nach dem Start, zum Beispiel aus einer Browser-Erweiterung, zeigte fälschlich *Die 3D-Welt konnte nicht starten*.
- Auf dem Mac konnte eine Lauftaste nach einem Kürzel mit Cmd hängen bleiben.

**Bekannte Grenzen**

- Beim Wenden stehen etwas weniger Pfoten am Boden als in R17.
- Noch keine Tests auf echten Telefonen und Tablets.

### R17 · gegenüber dem unveröffentlichten Stand R16

**Hinzugefügt**

- Ruhezone der beiden Steuerfelder in drei Stufen (Fein, Standard, Ruhig) und die Übung *Beide Daumen testen*.

**Geändert**

- Die Darstellung ohne WebGL berechnet gemeinsame Eckpunkte der Figuren nur noch einmal je Bild.

**Behoben**

- Firefox stellte nach dem Neuladen eine alte Ruhezone wieder her; jetzt beginnt jeder Start mit *Standard*.
- Bei 568 × 320 Pixeln lag eine Meldung der Daumenübung unter der Leiste *Weiterspielen*.

**Bekannte Grenzen**

- Pfoten können beim Wenden über den Boden rutschen.
- Noch keine Tests auf echten Telefonen und Tablets.
