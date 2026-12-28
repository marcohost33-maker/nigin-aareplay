# Änderungen · NIGIN Aareplay

Alle nennenswerten Änderungen an diesem Repository stehen hier. Die Form folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [Unreleased]

### Hinzugefügt

- Erste öffentliche Fassung: die Spieldatei (R17, jetzt `NIGIN_Aareplay_R18.html`), die Quellen für ihren Neubau, Prüfungen und ein Prüflauf bei jedem Pull Request. Die Stände R1 bis R16 wurden hier nicht veröffentlicht.

### R18 · gegenüber R17

**Hinzugefügt**

- *Tasten umbelegen* im Menü unter *Steuerung*: jede Spieltaste einzeln, mit Tausch bei Doppelbelegung, Laufen mit den Pfeiltasten auf Knopfdruck und Zurück zum Standard. Alle Hinweise im Spiel zeigen die gewählte Taste.
- Laub zwischen Kamera und Tier wird durchscheinend, am Hochsitz auch der Stamm. Das gilt in allen drei Grafikmodi.
- Browsertests an der Spieldatei für Pfoten, Hochsitz, Tasten und Fehlermeldung sowie `tests/messen.mjs` für eigene Messungen.

**Geändert**

- Neuer Schrittplaner für Digi Cat: Pfoten setzen dort auf, wo sich die Hüfte während des Stehens bewegen wird, und heben ab, bevor das Bein zu kurz wird. Nach dem Anhalten stellt die Katze ihre Pfoten nacheinander zurecht.
- Die Kamera fährt nach einem Hindernis weich wieder aus. Beim Auf- und Abstieg am Hochsitz sprang sie um bis zu 5,8 m je Takt, jetzt höchstens um 0,6 m.

**Behoben**

- Standpfoten der Katze glitten beim Wenden bis 24 cm und beim Anhalten bis 58 cm in einem Takt. Zahlen dazu stehen in der README.
- Am Hochsitz sass die Kamera 1,6 m neben der Katze im Laub; die Katze war in 880 von 1152 geprüften Einstellungen verdeckt.
- Bei steilem Blick verdeckten Baumkronen am Uferweg das Tier.
- Ein Skriptfehler nach dem Start, zum Beispiel aus einer Browser-Erweiterung, zeigte fälschlich *Die 3D-Welt konnte nicht starten*.
- Auf dem Mac konnte eine Lauftaste nach einem Kürzel mit Cmd hängen bleiben.

**Bekannte Grenzen**

- Beim Wenden stehen etwas weniger Pfoten am Boden als in R17; Zahlen in der README.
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

- Pfoten können beim Wenden über den Boden rutschen. Zahlen dazu stehen in der README.
- Noch keine Tests auf echten Telefonen und Tablets.
