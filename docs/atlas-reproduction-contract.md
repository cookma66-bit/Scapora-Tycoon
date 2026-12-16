# Scapora Atlas — Erweiterung des biologischen Fortpflanzungsprofils (Vorschlag, 16.12.2026)

Die Atlas-Datenbank bleibt die gemeinsame Quelle für überprüfte biologische Fakten. Tycoon bleibt offline eigenständig; die aktuelle Simulation 0.13.8 nutzt lokale Spielparameter. Atlas wird in seinem separaten Projekt weiterentwickelt. Dieser Vorschlag verändert weder den Atlas-Katalog noch seine API.

## Optionales Feld pro stabiler Art-ID: reproduction

- sexSystem: separate / simultaneous_hermaphrodite / other / unknown
- sexIdentification: reliable_adult / subtle_adult / not_reliable_external / unknown
- sexIdentificationNotes: Text, einschließlich Alter und sichtbarer Merkmale
- reproductiveModes: Liste aus egg_laying, live_bearing, brooding, parthenogenesis, self_fertilization
- predominantMode: Hauptmodus, falls belegt
- spermStorage: yes / no / unknown; optionale durationRangeDays nur mit artspezifischer Quelle
- multiplePaternity: documented / possible / unknown, nicht automatisch aus Samenspeicherung ableiten
- freshwaterDevelopment: complete / saline_larval_stage / unknown
- matingNotes, incubationRangeDays, clutchSizeRange: optional; fehlende Werte null
- evidence: je Merkmal Quelle, Art/Gattung/Familie als Evidenzebene, Prüfdatum, Prüfstatus.

Biologie ist nicht gleich Spielbalance. Tycoon behält eigene Biotage, Wurfgrößen, Fortpflanzungswahrscheinlichkeiten, maximale Anzahl von Spendern, Reservenverbrauch, Freischaltungen, Zuchtgrade und Verkaufswerte. Keine realen Haltungsdaten durch Spielparameter überschreiben. Bei Änderungen des Geschlechtsmodells alte Spielstände migrieren statt neu auslosen. Unbekannte Angaben nicht als Nein interpretieren. Die App darf erst nach Schemaabgleich auf freigegebene biologische Daten zugreifen.

## Erste Referenzen für die Recherche

- Guppy, Mehrfachvaterschaft: https://pubmed.ncbi.nlm.nih.gov/18494765/
- Guppy, Konkurrenz frischer und gespeicherter Spermien: https://pmc.ncbi.nlm.nih.gov/articles/PMC5882737/
- Platy, Samenspeicherung: https://pubmed.ncbi.nlm.nih.gov/10906746/
- Zahnkarpfen, Familienüberblick: https://academic.oup.com/jeb/article/35/7/948/7317829
- Posthornschnecke, Selbstbefruchtung und Kreuzung: https://pubmed.ncbi.nlm.nih.gov/3271940/
- Planorbella trivolvis, Samenspeicherung (Gattungshinweis, nicht artspezifisch für P. duryi): https://academic.oup.com/mollus/article/91/1/eyae056/8051561
- Turmdeckelschnecke: https://invasions.si.edu/nemesis/species_summary/71533
- Tylomelania, Brutpflege: https://academic.oup.com/biolinnean/article-abstract/85/4/513/2691623
- Rennschnecke, Identifikation und Fortpflanzung: https://aquainfo.nl/en/article/vittina-natalensis-zebra-nerite-snail/
- Cambaridae, Samenspeicherung (Familienhinweis, keine artspezifische Dauer für CPO): https://pmc.ncbi.nlm.nih.gov/articles/PMC3804581/

## Tycoon 0.13.8
Mehrere Spender-Snapshots mit Ablaufdatum und Verbrauch; getrennte Liste für laufende Trächtigkeit, Vater pro Nachwuchs gewichtet gezogen. Posthornschnecken Geschlecht z, Eigelege, selten Selbstbefruchtung. TDS überwiegend parthenogenetisch, gelegentliche sexuelle Vermehrung. Renn-/Geweihschnecken Eikapseln ohne Süßwasser-Nachzucht. Modell für CPO: ein gespeichertes Spenderprofil, begrenzte Reserve. Keine artspezifisch belegten Wahrscheinlichkeiten behaupten.
