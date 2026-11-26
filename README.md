# Box Breathing

**Box Breathing** erkennt einen einstellbaren Pulsanstieg gegenüber den vorherigen Messwerten
und startet dann eine geführte quadratische Atmung: Einatmen, Halten, Ausatmen und erneut
Halten. Der Fortschritt läuft im Uhrzeigersinn an den vier Rändern einer kompakten Karte
entlang. In ihrer Mitte zeigt eine klare Anweisung, was gerade zu tun ist und wie viele
Sekunden noch bleiben.

## Berechtigungen und Netzwerkzugriff

- `heartRate`: Vergleicht den aktuellen Puls mit dem Durchschnitt der vorherigen Messwerte.
- `overlay`: Zeigt die kompakte Atemkarte im normalen Overlay an.
- Netzwerkzugriff: keiner. Das Add-on sendet keine Daten an externe Dienste.

## Einstellungen

- **Pulsanstieg (%)**: Prozentuale Erhöhung, ab der die Atemübung startet.
- **Vergleichszeitraum (Sekunden)**: Zeitraum für den vorherigen Pulsdurchschnitt.
- **Atemrunden**: Anzahl vollständiger Box-Breathing-Runden pro Start.
- **Pause bis zum nächsten Start (Sekunden)**: Mindestabstand zwischen zwei Übungen.
- **Einatmen (Sekunden)**: Dauer der Einatmung.
- **Halten nach Einatmen (Sekunden)**: Erste Haltephase.
- **Ausatmen (Sekunden)**: Dauer der Ausatmung.
- **Halten nach Ausatmen (Sekunden)**: Zweite Haltephase.
- **Farbe**: Farbe des Kantentimers und der hervorgehobenen Phase.

Die klassische Atemeinstellung ist 4–4–4–4 Sekunden. Nach dem Start oder einer längeren
Messpause sammelt das Add-on zunächst zehn Sekunden Vergleichsdaten.

## Ausprobieren

1. Öffne in [HypeRate Desktop](https://www.hyperate.io) unter **Integrationen** die Kachel **Box Breathing**.
2. Aktiviere das Add-on und bestätige die Berechtigungen.
3. Schalte das normale Overlay ein.
4. Starte unter **Try it out** den Test **Heart rate rises**.

Mit der Standardgrenze von 20 % löst der simulierte Pulsanstieg die Übung aus. Am Kartenrand
läuft oben **Einatmen**, rechts **Halten**, unten **Ausatmen** und links die zweite
**Halten**-Phase ab. Die Karte kann wie das Herzfrequenz-Widget an die gewünschte Stelle
gezogen und in der Größe angepasst werden.

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](LICENSE).

Made for [HypeRate Desktop](https://www.hyperate.io), your heart rate in games and streams.
