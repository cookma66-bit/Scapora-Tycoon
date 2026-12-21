# Scapora Atlas · Web und Android

Eigenständiges Projektverzeichnis, vorläufig im bestehenden Tycoon-Repository gehostet. Es enthält keine Änderungen an Tycoon-Spielwerten oder Android-Dateien.

## Komponenten
- public/species/v1/catalog.json: öffentliche, lesende JSON-Schnittstelle (Schema 1, Revision 14).
- public/shared/species-client.js: Validierung, Suche, Cache und Synchronisation; in beliebige WebViews übernehmbar.
- public/atlas/: eigenständiger Atlas.
- integrations/tycoon-map.json: stabiler Schlüsselabgleich; noch keine aktive Integration.
- admin-editor.html: lokaler Entwurfseditor; kein öffentliches Schreib-API.

## Datenvertrag
Art-IDs und Morph-IDs niemals wiederverwenden. Bei Änderungen Revision erhöhen, Schema 1 beibehalten, Daten vor Veröffentlichung validieren. Unbekannte Werte bleiben null. Draft-Datensätze dürfen keine Haltungswerte enthalten. Partial = einzelne quellengestützte Angaben, keine vollständige Prüfung. Verified = redaktionell freigegebener vollständiger Eintrag. Fotos benötigen Nutzungsrechte, Urheber, Lizenz und Lizenzlink. Die ursprünglichen Spielprofile sind keine Haltungsquelle. Keine Übernahme von Preisen, Wachstumszeiten oder Zuchtwahrscheinlichkeiten.

## Deployment
Das Verzeichnis public kann unverändert auf einen eigenen HTTPS-Webspace kopiert werden. Der Browserpfad für Atlas ist atlas/, für die Schnittstelle species/v1/catalog.json. Bei getrennter Origin für Studio/Tycoon CORS für lesende Requests konfigurieren; keine Schreibrechte im öffentlichen Client. Bei Offline-Nutzung nach erstem erfolgreichen Abruf nutzt der Client den letzten gültigen Katalog. Für native Apps einen geprüften Snapshot mitliefern und atomar aktualisieren.

## Freigabe und Pflege
Lokalen Editor öffnen, Katalog importieren, Entwurf bearbeiten, JSON exportieren. Anschließend redaktionell prüfen und validierten Katalog als neue Revision veröffentlichen. Der Editor schreibt nicht auf den Server. Ein geschütztes Admin-Backend mit Login, Rollen, Änderungsverlauf und Backups ist eine nächste Stufe. Die Einträge sind vorläufig, drei Artprofile enthalten erste Angaben aus OATA-Merkblättern, eigene Illustrationen sind getrennt von Fotos erfasst.

## Integration
Tycoon: ausschließlich geprüfte Lexikonfelder per ID anzeigen; Simulation, Kaufregeln und Spielstand bleiben unabhängig. Scapora: erst Datenstruktur des vorhandenen Quellcodes abgleichen; nur freigegebene, passende Daten für Besatzberatung verwenden. Scapora und Tycoon benötigen keine getrennte Atlas-Installation.

## Atlas 0.2.0
Mobile Fotokarten, Detailfotos, Variantenraster, begrenzte Ergebnisanzahl pro Seite und zusätzliche optionale quellengestützte Felder. Noch keine neuen Fotos oder Haltungswerte. Siehe [Admin-Architektur](ADMIN-ARCHITECTURE.md). Die öffentliche Katalogrevision bleibt unverändert.

## Historie · Scapora 0.3.0
Die bisherige gemeinsame Startseite unter `public/index.html` verbindet Atlas und den bisherigen externen Studio-Planer. Die native Integration bleibt offen. Siehe [Produktarchitektur](PRODUCT-ARCHITECTURE.md). Die zentrale API und der Tycoon-Code bleiben unverändert.

## Atlas 0.3.1 · Illustrationen
Revision 2 ergänzt das optionale Feld `illustration` im Katalog. Acht Artprofile verwenden 30 Ansichten aus dem Naturmodus von Scapora Tycoon 0.14.18 (Commit d745d92). Die vier WebP-Dateien sind unveränderte, separat nutzbare Kopien der Bilddaten aus `natureData149`, `natureFishData1413` und den beiden Betta-Ressourcen. Die Web-App lädt keine Spielskripte. Künftige Grafikänderungen in Tycoon werden erst nach Prüfung der Zuordnung als neue Katalogrevision übernommen.

- Die Bildadresse lautet relativ zum Katalog `art/{sheet}.webp`. Für guppies-shrimp und livebearers ist jede Ansicht 480 × 220 Pixel groß. Die Zeile des Männchens steht in `row`, die des Weibchens in der nächsten Zeile.
- Auf betta-long und betta-short ist jede Zeile 384 Pixel hoch. Der linke Ausschnitt beginnt bei x = 0 und ist 520 Pixel breit. Der rechte beginnt bei x = 522 und ist 502 Pixel breit.
- `illustration.views[].id` bezeichnet die Form im Profil. Die Kombination aus Art-ID, Form und Ansicht ergibt einen Direktlink wie `atlas/#sc-0009/crown/both`. Ansichten sind m, w und both. Die Farbformen behalten ihre eigenen Morph-IDs.
- Alle Abbildungen sind KI-Illustrationen. Sie werden weder als lizenzgeprüfte Fotos noch als Nachweis eines Merkmals eingestuft. Die Angaben zu den Flossenformen verweisen über `illustration.sourceUrls` auf die Quellen des Profils.

Tests vom Repository-Stamm mit `node scapora-platform/test.cjs`. Die Tests prüfen unter anderem die Bildabmessungen, Ausschnitte, Suchbegriffe, Quelldaten, Offline-Ressourcen und die Kompatibilität mit älteren Katalogen.

## 0.4.0 · Eigenständiger Atlas

Aktueller Stand in PRODUCT-ARCHITECTURE.md. Die gemeinsame Datenquelle ist der Katalog in Revision 3, mit 25 Artprofilen und 77 Farb- und Zeichnungsvarianten. Die neue Ansicht verwendet colors.js für modellhafte Illustrationen auf Basis der bestehenden Tycoon-Texturen. Die zusätzliche optionale Morph-ID im Link merkt die Farbe, etwa atlas/#sc-0009/half/both/m-003.

Unter mobile mit JDK 17, Android SDK 35 und Gradle 8.11.1 den Befehl gradle :app:assembleDebug ausführen. Die Aufgabe bundleAtlas generiert den Android-Datenstand aus public. Keine Zugangsdaten, keine Play-Store-Signatur.

Für Scapora und Tycoon zuerst public/shared/species-client.js und dann public/shared/atlas-source.js als Anwendungsressourcen einbinden. ScaporaAtlas.sync({snapshot, storage, signal}) lädt die aktuelle Revision mit Rückfall auf lokalen Katalog oder Snapshot. ScaporaAtlas.lookup(data, id) und ScaporaAtlas.tycoon(data, mapping, gameKey) greifen über dieselben Art-IDs zu. Für die Planung bleibt planningCare bei unbestätigten Angaben null.

## Atlas 0.4.1 · Katalogrevision 4

37 Artprofile, davon 22 mit Quellen und 15 Entwürfe. Neun Fische, zwei Garnelen und eine Schnecke ergänzen den Katalog. Sieben vorherige Entwürfe haben jetzt Quellen. Die 89 Farbeinträge enthalten auch Wildzeichnungen sowie eine ältere Spielbezeichnung. Eine Angabe zur Standardlänge schließt die Schwanzflosse aus.

Schema 1 bleibt kompatibel. Die IDs sc-0026 bis sc-0037 stehen vorerst nur im Atlas. Alle 25 Tycoon-Verweise bleiben erhalten. sc-0012 bezeichnet weiterhin Pangio semicincta. Die historische Zuordnung sc-0012/m-002 bleibt auflösbar und ist ausdrücklich als ungeklärt markiert. Pangio oblonga besitzt die eigene ID sc-0026. Keine automatische Umdeutung alter Spielstände. Der Planer erhält bei teilgeprüften Einträgen weiterhin keine Haltungswerte.

Der Standardbuild behält de.ceoka.scapora.atlas. Für einen unabhängigen Test neben einer anders signierten älteren APK erzeugt gradle :app:assembleDebug -PparallelPreview eine isolierte Installation mit der Endung .preview041 und eigener Merkliste.

## Atlas 0.4.2 · Katalogrevision 5

Die 15 früheren Entwürfe haben jetzt Beschreibungen, Quellen, Haltungsangaben, Ernährung, Sozialverhalten und Fortpflanzung. Alle 37 Profile sind mit Quellen belegt und redaktionell teilgeprüft. Gattungsprofile kennzeichnen die Reichweite der Angaben im Steckbrief. Für die automatische Besatzplanung bleibt der bisherige Status verified erforderlich. Weder das Schema noch die IDs oder die Zuordnung zum Spiel haben sich geändert.

Der Atlas zeigt nur belegte Zahlenfelder an. Der Quellenfilter erscheint bei älteren oder späteren Katalogen mit Entwürfen automatisch wieder. Die getrennte Testausgabe für Android nutzt mit -PparallelPreview die Endung .preview042. Sie hat einen eigenen lokalen Speicher. Ohne diese Option bleibt die reguläre Paketkennung erhalten.

## Atlas 0.5.0 · Katalogrevision 6

37 Artprofile mit 89 Farbformen und je mindestens zwei Quellen. Acht interaktive Ansichten mit Geschlechtervergleich bleiben erhalten. Für die übrigen 29 Profile gibt es je eine exemplarische KI-Illustration auf fünf transparenten WebP-Tafeln. Die Beispielbilder dienen der Orientierung. Sie sind kein Nachweis für Artbestimmung, Geschlecht oder Zuchtform.

In einem Artprofil „Mein Becken prüfen“ öffnen und die bekannten Werte eintragen. Der Atlas merkt sich die Beckenwerte bis zum Neuladen und die Tierzahl je Art. „Alle Eingaben löschen“ setzt beides zurück. Es werden keine Beckenwerte versendet. Fünf Sammelprofile bleiben manuell. Die übrigen 32 Profile prüfen nur die jeweils angezeigten Felder. Fehlende Kriterien lassen sich daraus nicht ableiten.

Prüfbereiche basieren auf den angegebenen Quellen. Bei unterschiedlichen Angaben nutzt der Atlas im Allgemeinen engere gemeinsame Bereiche und höhere Platzrichtwerte. Bei Gruppen sind teils vorsichtige Richtgrößen gewählt. Die Werte im Steckbrief können breiter sein. Die Vorprüfung bewertet keine Maximaldichte, keine Mischbesätze und keine Wasserqualität im laufenden Betrieb. Die vollständige fachliche Freigabe steht aus. Die Integrationsgrenzen stehen in PRODUCT-ARCHITECTURE.md.

Tests vom Repository-Stamm mit `node scapora-platform/test.cjs`. Die Android-Vorschau mit `-PparallelPreview` nutzt die eigene App-ID de.ceoka.scapora.atlas.preview050 und eine separate Merkliste.

## Atlas 0.5.1 · Katalogrevision 7

37 Artprofile und 95 Farbformen. Beim Antennenwels (sc-0010) sind acht Farb- und Augenvarianten mit je einer männlichen und einer weiblichen KI-Illustration hinterlegt. Die Standardansicht vergleicht ausgewachsene Tiere. „Kopf vergrößern“ zeigt die Schnauzen im Detail. Die Darstellung lässt sich zusammen mit der Farbwahl als Link teilen. Die Formen stehen für Beispiele aus dem Handel, die keine sichere Artbestimmung oder Aussage zur Abstammung erlauben.

Die Android-Testversion de.ceoka.scapora.atlas.preview051 ist parallel installierbar und verwaltet ihre Merkliste separat.

## Atlas 0.5.2 · Katalogrevision 8

Dynamische Einfärbung ist die feste Projektentscheidung für neue Farbvarianten in Scapora. Die Vorgabe steht in AGENTS.md. Der Antennenwels verwendet für acht Varianten ein transparentes Bildpaar. Körper, Musterung, Flossen und Augen entstehen beim Anzeigen. Das Vergleichsbild und der Kopfzoom verwenden dieselbe berechnete Ansicht. Die Android-Vorschau de.ceoka.scapora.atlas.preview052 hat eine eigene Merkliste.

## Atlas 0.6.0 · Katalogrevision 9

Neun zusätzliche Profile verwenden dynamische Farben. Beim Zebrabärbling, Molly, Metallpanzerwels und Honiggurami lassen sich beide Geschlechter in jeder dieser Farben nebeneinander oder im Kopfzoom betrachten. Bei vier Schneckenprofilen und dem Zwergflusskrebs gibt es eine gemeinsame Ansicht je Farbform.

Die 37 Profile enthalten 100 sichtbare Einträge. Die alte Zuordnung Dunkelbraun beim Halbgebänderten Dornauge bleibt für existierende Spielstände lesbar. Das Profil verweist auf das Braune Dornauge. Die Android-Vorschau de.ceoka.scapora.atlas.preview060 lässt sich separat installieren und hat eine eigene Merkliste.

## Atlas 0.7.0 · Katalogrevision 10

Die 37 Profile enthalten 120 sichtbare Farbformen. Bei Neocaridina stehen 18 Formen mit getrennten Körperansichten für beide Geschlechter zur Wahl. Die Suche findet auch Handelsnamen wie Black Rose. Neonsalmler, Roter Neon und Keilfleckbärbling nutzen ihre bisherigen transparenten Vorlagen. Beim Schmetterlingsbuntbarsch lassen sich vier Varianten nebeneinander nach Geschlecht vergleichen. Alle Farben und Muster werden lokal berechnet.

Android verwendet dieselben Daten. Die Vorschau de.ceoka.scapora.atlas.preview070 verwaltet ihre Merkliste separat.

## Atlas 0.8.0 · Katalogrevision 11

37 Artprofile enthalten 140 sichtbare Farbformen. Guppy, Endler-Guppy, Platy und Schwertträger haben zusammen 36 auswählbare Varianten. Die vorhandenen transparenten Vorlagen beider Geschlechter dienen der Ganzansicht und den Ausschnitten für Afterflosse und Schwanz. Beim Endler-Guppy verwenden alle Varianten dasselbe dezente Weibchen als Vergleich.

Die offline nutzbare Android-Vorschau de.ceoka.scapora.atlas.preview080 hat ihre eigene Merkliste.

## Atlas 0.9.0 · Katalogrevision 12

Die 37 Profile enthalten 160 Farb- und Musteransichten. Für die fünf Garnelenprofile stehen zusammen 46 Ansichten zur Auswahl. Neocaridina, Bienen- und Amanogarnelen lassen sich nach Geschlecht und im Detail vergleichen. Die Detailauswahl zeigt den Kopf oder den Hinterleib. Für die beiden Fächergarnelen gibt es Ausschnitte von Fächern und Panzer.

Bei den Bienengarnelen steht die Zuchtgruppe Taiwan Bees zum Vergleich in einem eigenen Abschnitt. Die natürlichen Farbtöne der Fächergarnelen sind als Beispiele gekennzeichnet. Die Android-Vorschau de.ceoka.scapora.atlas.preview090 hat eine eigene Merkliste und nutzt alle Ansichten offline.

## Atlas 0.10.0 · Katalogrevision 13

37 Profile enthalten 165 sichtbare Farb- und Musteransichten. Beim Funkensalmler, Perlhuhnbärbling, Moskitobärbling, Mosaikfadenfisch und Diamant-Regenbogenfisch lassen sich beide Geschlechter in der Ganzansicht sowie an Kopf und Flossen vergleichen. Dezent und Kräftig zeigen die natürliche Farbintensität derselben Farbform. Die Auswahl bleibt beim Wechsel des Geschlechts und des Ausschnitts erhalten.

Die Android-Vorschau de.ceoka.scapora.atlas.preview0100 läuft offline und führt eine eigene Merkliste.

## Atlas 0.11.0 · Katalogrevision 14

Alle 37 Profile bieten interaktive Bilder. Die 173 Farb- und Musteransichten zählen auch natürliche Farbtöne und vorübergehende Veränderungen der Zeichnung. Zwergpanzerwels, Panda-Panzerwels und Otocinclus zeigen den Geschlechtervergleich von oben. Die Seitenansicht dient als gemeinsames Artbeispiel. Beim Panda-Panzerwels lässt sich auch die Zuchtform Snow White auswählen. Beide Dornaugen haben eigene Seitenprofile mit Kopf- und Bauchausschnitt.

Die Rüsselbarbe zeigt den Längsstreifen in zwei Zuständen. Bei Turmdeckelschnecke und Raubschnecke gibt es vergrößerte Kopf- und Gehäuseansichten. Für diese drei Profile ist keine Geschlechterauswahl vorgesehen.

Die lokale Android-Vorschau de.ceoka.scapora.atlas.preview0110 enthält alle Vorlagen und hat eine eigene Merkliste.

## Atlas 0.11.1

Zwergpanzerwels, Otocinclus und Panda-Panzerwels öffnen sich in der Seitenansicht. Die Draufsicht und der Ausschnitt für die Körperbreite stehen direkt über dem Bild zur Auswahl. Die Android-Vorschau de.ceoka.scapora.atlas.preview0111 verwendet eine eigene Merkliste.
