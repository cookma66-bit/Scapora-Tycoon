# Atlas 0.2 – geschützter Redaktionsbereich (Entwurf)
## Hosting und Grenzen
GitHub Pages bleibt öffentliche, rein lesende Auslieferung. Der bisherige lokale JSON-Editor bleibt außerhalb von public. Kein Admin-Passwort, Schreibtoken oder privater Entwurf in der PWA. Vorgeschlagen: eigener HTTPS-Host auf Ceoka, PHP 8.x mit PDO und MariaDB (konkrete Version und Verfügbarkeit vor Umsetzung prüfen). Frontend und API können unabhängig vom Tycoon-Repo betrieben werden.
## Rollen und Sicherheit
- Administrator: Benutzer, Rollen, Veröffentlichungen und Wiederherstellungen. Redaktion: Entwürfe, Medien, Quellen. Prüfer: fachliche Freigabe. Rollen serverseitig an jedem Endpunkt prüfen.
- Passwort-Hash Argon2id (bcrypt als geprüfter Fallback); einmaliger Setup-Prozess, optional MFA; Secure/HttpOnly/SameSite-Cookies, Sitzungsrotation, CSRF-Schutz, Rate Limits, parametrisierte SQL-Abfragen, keine öffentlichen Schreibendpunkte. Keine Secrets im Repository.
- Uploads ausschließlich JPG/PNG/WebP nach MIME- und Dekodierprüfung, Größen- und Pixelgrenzen, Metadaten entfernen, neu kodieren, zufällige Dateinamen, nicht ausführbarer Speicher. Originalrechte und Urheber separat dokumentieren.
## Modell
species (stabile ID), species_revision (immutable Snapshot), morph (ID innerhalb Art), source (URL, Titel, Prüfdatum), field_evidence (Artrevision, Feld, Quelle), media (Art, optional Morph, Originalquelle, Urheber, Lizenz, Lizenzlink, Prüfstatus, Größen), users, audit_events, releases. Kein Spielpreis und keine Simulation im Katalog.
## Workflow
Entwurf → in Prüfung → fachlich freigegeben → veröffentlicht. Änderungsdiff und Audit-Protokoll mit Nutzer, Zeitpunkt, Aktion und Revision. Veröffentlichte Revisionen unveränderlich. Freigabe bei Änderungen an relevanten Feldern erneut einholen. Ungeprüfte öffentliche Namensstubs als solche sichtbar; keine neuen privaten Entwürfe publizieren.
## Veröffentlichung und Backups
Serverseitig validierten Snapshot generieren, referenzierte Quellen/Bilder prüfen, stabile IDs und bestehende Clients testen; Dateien zunächst versioniert staging schreiben, dann atomar auf neue Revision umschalten. Öffentliche v1-URL bleibt stabil, CORS nur GET/HEAD. Bei Rücknahme alten Inhalt als höhere Revision veröffentlichen (Downgrade-Schutz). Datenbank- und Medienbackup verschlüsselt, getrennt vom Webroot, täglicher Rhythmus; Wiederherstellung regelmäßig testen.
## V1-Erweiterung
Optionale facts: origin, habitat, lifespan, tankDimensions, groupSize, compatibility, sexDifferences, difficulty, zone, specialNotes. Jedes vorhandene Feld: {value: string, sourceUrls: string[]} mit Verweisen auf review.sources. Unbekannt: fehlt oder null. Draft darf keine Fakten enthalten. Bilder können morphId tragen; ohne morphId handelt es sich um Artfoto. Bilder werden erst nach Identitäts- und Lizenzprüfung eingestellt; kein generiertes Ersatzbild. Die v1-Kategorien bleiben zunächst unverändert; crab und Pflanzen-Fachmodell werden erst nach Prüfung der Studio/Tycoon-Verbraucher eingeführt. Bestehende IDs und Datensätze bleiben unverändert.
## Abnahmekriterien vor Livebetrieb
Login/Logout, unberechtigte Schreibversuche, CSRF, Upload-Missbrauch, Rollen, parallele Bearbeitung, Audit, Freigabe, atomare Publikation, Client-Kompatibilität, Backup/Restore. Dies ist ein Architekturentwurf, kein bereitgestelltes Admin-Backend.
