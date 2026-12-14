# Zwei Produkte – Scapora und Scapora Tycoon
## Verbindliche Produktgrenze
- Scapora (bestehendes Android-Paket de.cookdesigns.aquariumstudio): reale Aquaristik. Atlas und Studio sind interne Module, kein drittes Play-Store-Produkt.
- Scapora Tycoon: separates Spiel, eigener Paketname, eigene Spielpreise, Regeln, Grafiken und Speicherstände.
- Scapora Species: eigenständiger lesender Datenservice mit stabilen IDs, unabhängig von installierten Apps. Kein eigener App-Store-Eintrag.
## Erster Integrationsschritt
public/index.html ist die gemeinsame Scapora-Startseite. Das Atlas-Modul ist unter atlas/ direkt nutzbar und verlinkt zur Startseite. Beide Seiten nutzen die gemeinsame Scapora-PWA-Identität. Alte Atlas-Bookmarks und API-URLs bleiben gültig. Der bisherige Studio-Webplaner ist als externer Link eingebunden; seine Erreichbarkeit, Android-Bridge und API sind nicht verifiziert. Keine Einbettung per iframe, keine Übertragung von Zugangsdaten, keine nachgebaute KI-Logik.
## Weitere Integration im vorhandenen Studio-Quellcode (noch offen)
Quellpaket identifizieren, importieren und gegen bestehende KI-Routen, Play Integrity, Session-Token und Pro-Entitlements prüfen. Die bestehende Android-App beibehalten, Atlas als lokal ausgeliefertes Modul integrieren, gemeinsamen Navigationsrahmen einführen, Katalog-Snapshot mitliefern und serverseitig kontrolliert synchronisieren. Keine neue App-ID und keine Migration von Nutzerkäufen ohne Prüfung. Bestehende Studio-Fotoanalyse, Planer, Shopping-Liste und Kontingente durch Regressionstests absichern.
## Datennutzung
API: species/v1/catalog.json, unveränderter Vertrag Schema 1. Tycoon darf nur reale Lexikoninformationen anhand stabiler IDs verwenden; nie Haltungsempfehlungen als Simulationswerte übernehmen. Studio nutzt ausschließlich fachlich freigegebene, für die Beratung geeignete Informationen. Teilgeprüfte Informationen kennzeichnen, Entwürfe nicht als Beratung verwenden. Admin-Backend bleibt separater geschützter Dienst.
## Veröffentlichung
Die gemeinsame Webvorschau enthält Atlas, eine Navigation und einen externen Studio-Verweis, keine vollständige native Zusammenführung. Vor Android-Veröffentlichung: Geräte-, Offline-, Sicherheits-, Performance- und KI-Regressionsprüfungen. Keine Änderung an Tycoon in diesem Schritt.
