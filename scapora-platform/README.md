# Scapora – Atlas, Studio und Species API

Eigenständiges Projektverzeichnis, vorläufig im bestehenden Tycoon-Repository gehostet. Es enthält keine Änderungen an Tycoon-Spielwerten oder Android-Dateien.

## Komponenten
- public/species/v1/catalog.json: öffentliche, lesende JSON-Schnittstelle (Schema 1, Revision 1).
- public/shared/species-client.js: Validierung, Suche, Cache und Synchronisation; in beliebige WebViews übernehmbar.
- public/atlas/: integriertes Atlas-Lexikonmodul.
- integrations/tycoon-map.json: stabiler Schlüsselabgleich; noch keine aktive Integration.
- admin-editor.html: lokaler Entwurfseditor; kein öffentliches Schreib-API.

## Datenvertrag
Art-IDs und Morph-IDs niemals wiederverwenden. Bei Änderungen Revision erhöhen, Schema 1 beibehalten, Daten vor Veröffentlichung validieren. Unbekannte Werte bleiben null. Draft-Datensätze dürfen keine Haltungswerte enthalten. Partial = einzelne quellengestützte Angaben, keine vollständige Prüfung. Verified = redaktionell freigegebener vollständiger Eintrag. Fotos benötigen Nutzungsrechte, Urheber, Lizenz und Lizenzlink. Die ursprünglichen Spielprofile sind keine Haltungsquelle. Keine Übernahme von Preisen, Wachstumszeiten oder Zuchtwahrscheinlichkeiten.

## Deployment
Das Verzeichnis public kann unverändert auf einen eigenen HTTPS-Webspace kopiert werden. Der Browserpfad für Atlas ist atlas/, für die Schnittstelle species/v1/catalog.json. Bei getrennter Origin für Studio/Tycoon CORS für lesende Requests konfigurieren; keine Schreibrechte im öffentlichen Client. Bei Offline-Nutzung nach erstem erfolgreichen Abruf nutzt der Client den letzten gültigen Katalog. Für native Apps einen geprüften Snapshot mitliefern und atomar aktualisieren.

## Freigabe und Pflege
Lokalen Editor öffnen, Katalog importieren, Entwurf bearbeiten, JSON exportieren. Anschließend redaktionell prüfen und validierten Katalog als neue Revision veröffentlichen. Der Editor schreibt nicht auf den Server. Ein geschütztes Admin-Backend mit Login, Rollen, Änderungsverlauf und Backups ist eine nächste Stufe. Die Einträge sind vorläufig, drei Artprofile enthalten erste Angaben aus OATA-Merkblättern, keine Bilder sind enthalten.

## Integration
Tycoon: ausschließlich geprüfte Lexikonfelder per ID anzeigen; Simulation, Kaufregeln und Spielstand bleiben unabhängig. Studio: erst Datenstruktur des vorhandenen Quellcodes abgleichen; nur freigegebene, passende Daten für Besatzberatung verwenden. Scapora und Tycoon benötigen keine getrennte Atlas-Installation.

## Atlas 0.2.0
Mobile Fotokarten, Detailfotos, Variantenraster, begrenzte Ergebnisanzahl pro Seite und zusätzliche optionale quellengestützte Felder. Noch keine neuen Fotos oder Haltungswerte. Siehe [Admin-Architektur](ADMIN-ARCHITECTURE.md). Die öffentliche Katalogrevision bleibt unverändert.

## Scapora 0.3.0 – zwei Produkte
Die gemeinsame Startseite unter `public/index.html` verbindet Atlas und den bisherigen externen Studio-Planer. Die native Integration bleibt offen. Siehe [Produktarchitektur](PRODUCT-ARCHITECTURE.md). Die zentrale API und der Tycoon-Code bleiben unverändert.
