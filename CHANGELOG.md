# Änderungen · NIGIN Aareplay

Alle nennenswerten Änderungen an diesem Repository stehen hier. Die Form folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [Unreleased]

### Hinzugefügt

- Erste öffentliche Fassung: Spieldatei `NIGIN_Aareplay_R17.html`, die Quellen für ihren Neubau, Prüfungen und ein Prüflauf bei jedem Pull Request. Die Stände R1 bis R16 wurden hier nicht veröffentlicht.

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
