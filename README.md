# Calm Down

**Calm Down** ist ein Add-on für HypeRate Desktop. Wenn sich dein Puls gegenüber dem
Durchschnitt der vorherigen Messwerte um den eingestellten Prozentsatz verändert, erscheint
im Overlay ein ruhiger Neon-Hinweis zum Durchatmen.

## Berechtigungen und Netzwerkzugriff

- `heartRate`: Liest die aktuelle Herzfrequenz, um die prozentuale Veränderung zu erkennen.
- `overlay`: Zeigt den Warnhinweis im HypeRate-Overlay an.
- Netzwerkzugriff: keiner. Das Add-on sendet keine Herzfrequenzdaten an externe Dienste.

## Einstellungen

- **Veränderung (%)**: Prozentuale Abweichung, ab der der Hinweis erscheint.
- **Vergleichszeitraum (Sekunden)**: Zeitraum, aus dessen vorherigen Messwerten der Durchschnitt gebildet wird.
- **Erkennen**: Reagiert auf Anstieg und Abfall oder nur auf eine der beiden Richtungen.
- **Hinweis anzeigen (Sekunden)**: Anzeigedauer des Warnhinweises.
- **Pause zwischen Hinweisen (Sekunden)**: Mindestabstand zwischen zwei Hinweisen.

Nach dem Start oder einer Messpause sammelt das Add-on zunächst zehn Sekunden lang
Vergleichsdaten. Eine Hysterese verhindert wiederholte Hinweise, wenn der Puls nahe am
eingestellten Grenzwert schwankt.

## Ausprobieren

1. Öffne in HypeRate Desktop unter **Integrationen** die Kachel **Calm Down**.
2. Aktiviere das Add-on und bestätige die Berechtigungen.
3. Schalte das HypeRate-Overlay ein.
4. Starte unter **Try it out** den Test **Heart rate rises**.

Mit den Standardeinstellungen erscheint nach der anfänglichen Vergleichsphase ein kleiner
Neon-Hinweis mit „Einmal durchatmen“. Du kannst das Hinweisfenster wie das normale
Herzfrequenz-Widget an die gewünschte Stelle ziehen.

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](LICENSE).
