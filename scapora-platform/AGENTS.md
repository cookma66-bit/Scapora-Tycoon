# Projektentscheidung für Scapora

Marcus hat am 19.12.2026 die dynamische Einfärbung als Standard für Tiergrafiken in Atlas, Studio und Tycoon festgelegt.

- Verwende transparente Basisgrafiken. Erstelle eigene Vorlagen je Geschlecht oder Körper- und Flossenform, wenn sichtbare anatomische Unterschiede bestehen.
- Leite neue Farbvarianten zur Laufzeit aus diesen Vorlagen ab. Hinterlege Körperfarbe, Muster, Flossen und Augen als getrennte Parameter. Keine fertig eingefärbten Einzelbilder je Farbvariante anlegen.
- Bewahre Licht, natürliche Strukturen und Transparenz. Prüfe beide Geschlechter, die Kopfansicht und die Offline-Ausgabe, soweit vorhanden.
- Verwende die gemeinsamen, versionierten Daten und vorhandenen Funktionen in public/shared. Erhalte Art- und Varianten-IDs sowie die eigenständige Nutzbarkeit der Apps. Die Darstellung allein belegt keine Vererbungsregel.
