# Scapora-Produktfamilie · 19. Dezember 2026

## Drei eigenständige Android-Apps

- Scapora Atlas (de.ceoka.scapora.atlas) ist das Artenlexikon mit separater Webansicht auf https://ceoka.de/apps/scapora-atlas/ und einer Android-Vorschau.
- Scapora ist der Aquariumplaner. Das bisherige technische Paket de.cookdesigns.aquariumstudio bleibt bestehen. Der sichtbare Name lautet Scapora.
- Scapora Tycoon bleibt das Spiel. Preise, Zeitabläufe und Zuchtregeln gehören zur Simulation.

## Gemeinsame Daten

Die einzige redaktionelle Datenquelle ist public/species/v1/catalog.json im Atlas. Die App muss auf keinem Gerät installiert sein, um anderen Apps Daten bereitzustellen. Webansicht und Android-Ausgabe werden aus demselben Katalog erzeugt. Die Android-Vorschau funktioniert mit einem lokalen Datenstand ohne Netzwerkberechtigung.

Der Zweig atlas/live liefert den gemeinsamen JSON-Stand. Der Client public/shared/atlas-source.js nutzt nach dem Laden von species-client.js dieselbe Validierung und denselben Rückfallspeicher. Die Referenz besteht aus Art-ID und optional einer artspezifischen Morph-ID. Der Tycoon-Schlüssel steht in integrations/tycoon-map.json. Die Konsumenten dürfen vorläufige Varianten zur Darstellung nutzen. Für automatische Besatzempfehlungen sind ausschließlich vollständig geprüfte Datensätze zulässig. Keine Übernahme von Haltungswerten als Spielregeln.

Die Einbindung der Datenabfrage in die beiden anderen installierten Apps ist noch offen. Das Atlas-Projekt ändert keine Spielstände und keine Kaufberechtigungen.
