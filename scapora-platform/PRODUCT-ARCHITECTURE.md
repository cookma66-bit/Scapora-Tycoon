# Scapora-Produktfamilie · 19. Dezember 2026

## Drei eigenständige Android-Apps

- Scapora Atlas (de.ceoka.scapora.atlas) ist das Artenlexikon mit separater Webansicht auf https://ceoka.de/apps/scapora-atlas/ und einer Android-Vorschau.
- Scapora ist der Aquariumplaner. Das bisherige technische Paket de.cookdesigns.aquariumstudio bleibt bestehen. Der sichtbare Name lautet Scapora.
- Scapora Tycoon bleibt das Spiel. Preise, Zeitabläufe und Zuchtregeln gehören zur Simulation.

## Gemeinsame Daten

Die einzige redaktionelle Datenquelle ist public/species/v1/catalog.json im Atlas. Die App muss auf keinem Gerät installiert sein, um anderen Apps Daten bereitzustellen. Webansicht und Android-Ausgabe werden aus demselben Katalog erzeugt. Die Android-Vorschau funktioniert mit einem lokalen Datenstand ohne Netzwerkberechtigung.

Der Zweig atlas/live liefert den gemeinsamen JSON-Stand. Der Client public/shared/atlas-source.js nutzt nach dem Laden von species-client.js dieselbe Validierung und denselben Rückfallspeicher. Die Referenz besteht aus Art-ID und optional einer artspezifischen Morph-ID. Der Tycoon-Schlüssel steht in integrations/tycoon-map.json. Die Konsumenten dürfen vorläufige Varianten zur Darstellung nutzen. Für automatische Besatzempfehlungen sind ausschließlich vollständig geprüfte Datensätze zulässig. Keine Übernahme von Haltungswerten als Spielregeln.

Die Einbindung der Datenabfrage in die beiden anderen installierten Apps ist noch offen. Das Atlas-Projekt ändert keine Spielstände und keine Kaufberechtigungen.

## Compatibility Surface für Atlas 0.5.0

Schema 1, Revision 6. Der Katalog behält alle Art- und Varianten-IDs. Alte Clients ignorieren zwei neue optionale Felder. Die Web- und Android-Ausgaben laden die Prüfung lokal mit dem gemeinsamen Client. Keine neuen Netzwerkdienste, Ereignisse, Schreibrechte oder Hintergrundjobs.

- `ScaporaAtlas.lookup(catalog, id)` gibt zusätzlich `portrait` und `screening` oder jeweils null zurück. Die bisherigen `illustration.views` bleiben unverändert. `portrait` enthält den erlaubten Tafelnamen ohne Endung, Breite, Höhe, Ausschnitt [x,y,Breite,Höhe] in Pixeln und Urheberhinweis. Tafeln liegen unter species/v1/art/. Eingebundene Clients müssen die Ressourcen mitliefern oder über den öffentlichen Pfad beziehen.
- `screening` enthält `note`, `sourceUrls` und `limits`. Je Schlüssel gilt [Untergrenze, Obergrenze] einschließlich beider Grenzen. null als Obergrenze bedeutet, dass es nur einen unteren Richtwert gibt. Ausgelassene Felder sind ungeprüft. Ein leeres Objekt erfordert manuelle Prüfung.
- `ScaporaSpecies.screen(catalog, id, tank)` und `ScaporaAtlas.screen` verwenden dieselbe Funktion. Validierten Katalog und numerische Eingaben für temperatureC, ph, ghD, khD, liters, lengthCm, depthCm und count übergeben, soweit verfügbar. count ist die Anzahl der aktuellen Art. Die Antwort enthält state (manual, invalid, outside, incomplete oder within), die Schlüssellisten missing, outside, invalid und immer approved=false. Beispiel für eine Vorprüfung mit unvollständigen Angaben ist `ScaporaAtlas.screen(catalog, "sc-0009", {liters:54,count:1})`.
- Nur ein vollständig geprüftes Profil mit review.status=verified darf planningCare liefern. Keines der 37 Profile setzt diesen Status. Vor einer fachlichen Freigabe sind die artspezifischen Hinweise, fehlende Grenzwerte, belastbare Besatzdichte, Verhalten und Wechselwirkungen gesondert zu prüfen. Das Ergebnis within betrifft nur die vorhandenen Kriterien. Keine automatische Besatzempfehlung oder Änderung im Spiel. Die Apps können unabhängig von diesem optionalen Lesezugriff betrieben werden.

## Compatibility Surface für Atlas 0.5.1

Schema 1, Revision 7. Die bisherigen Kennungen sc-0010, m-001 (Braun) und m-002 (Albino) bleiben erhalten. Die neuen Varianten m-003 bis m-008 sind innerhalb des Artprofils eindeutig. Ältere Clients können weiterhin das vorhandene portrait anzeigen. Die neuen Angaben betreffen allein die Darstellung und Suche. Der Prüfstatus bleibt unverändert.

- ScaporaAtlas.lookup liefert zusätzlich aliases. Die Einträge in morphs unterstützen optional aliases und pair. ScaporaSpecies.matchMorph(art, suchbegriff) liefert die passende Variante oder null. Die Suche läuft lokal.
- pair ist bei allen oder keiner Variante eines Profils gesetzt. sheet benennt die zugelassene WebP-Tafel in species/v1/art. width und height sind die Originalmaße. Die Zeile ab top mit Höhe rowHeight enthält links das Männchen und rechts das Weibchen, jeweils in halber Bildbreite. Artbezogene Hinweise kommen aus facts.sexDifferences. note beschreibt die gezeigte Variante, credit nennt die Bildherkunft und sourceUrls verweist auf review.sources.
- Beispiel für einen Direktlink zur vergrößerten Kopfansicht beider Tiere in Schildpatt ist #sc-0010/pair/both/m-005/head. Für ein einzelnes Tier m oder w anstelle von both verwenden. Ohne /head erscheint das ganze Tier. Es gibt keine zusätzlichen Dienste, Berechtigungen oder Ereignisse. Weder Spielstände noch Besatzregeln werden verändert.

## Compatibility Surface für Atlas 0.5.2

Projektstandard für Atlas, Studio und Tycoon ist die dynamische Einfärbung transparenter anatomischer Vorlagen. Änderungen an weiteren Apps und deren Veröffentlichungen erfolgen eigenständig.

- Schema 1, Revision 8. ScaporaAtlas.lookup liefert optional pigmentation mit model, sheet, width, height, top und rowHeight. Fehlt es, gilt das bisherige Darstellungsverfahren. Für ancistrus-v1 enthält die transparente Tafel ancistrus-white.webp beide Geschlechter nebeneinander. Ab Zeile 24 stehen links das Männchen und rechts das Weibchen mit je 1086 × 676 Pixeln.
- Jede Farbform enthält pigment mit body, fin, mark und eye als RGB-Hexwerten und pattern als plain, spots oder marble. Der Renderer verwendet diese Werte unabhängig vom Anzeigenamen. Die bisherigen pair-Koordinaten und Bilddateien bleiben für ältere Clients im Repository verfügbar. Die neue Webansicht und die APK verwenden nur die gemeinsame Tafel. Kein neues Motiv pro Farbform erzeugen.
- public/shared/pigment.js stellt ScaporaPigment.tint(image, side, recipe) bereit. image ist ein unskaliertes ImageData einer der beiden Ansichten. side ist m oder w, recipe der validierte pigment-Eintrag. Die Funktion verändert die RGB-Kanäle des übergebenen Puffers und gibt dasselbe Objekt zurück. Die Alpha-Werte bleiben unverändert. Für jede neue Berechnung mit einer frischen Kopie der Ausgangsdaten beginnen. Erst nach dem Einfärben skalieren oder vergrößern. Der Atlas hält höchstens vier berechnete Antennenwels-Ansichten im Arbeitsspeicher.
- Keine externen Dienste, Hintergrundprozesse, Ereignisse oder neuen Berechtigungen. Die Funktion benötigt keine Spielstände und trifft keine Aussagen zu Genetik oder Besatz.

## Compatibility Surface für Atlas 0.6.0

- Schema 1, Revision 9. ScaporaAtlas.lookup liefert optional colorView. Die Felder model, sheet, width und height identifizieren eine lokale, validierte Bildtafel. rect gibt Startpunkt und Größe eines Ausschnitts in Originalpixeln an (x, y, Breite, Höhe). Bei paired=true folgt rechts der gleich große Ausschnitt für das Weibchen. Bei paired=false dient der einzige Ausschnitt beiden Geschlechtern.
- ScaporaPigment.colorView(image, model, side, pigment) verarbeitet die RGBA-Daten des unskalierten Ausschnitts direkt und gibt dasselbe ImageData zurück. side ist m oder w, bei einfacher Ansicht m. Das Rezept der Farbform enthält pattern sowie die Hexfarben body, fin, mark und eye. Die Flächen entsprechen je nach Modell auch Fuß und Gehäuse. colorNote erläutert die Darstellung. Einfärbung und Muster haben keine genetische oder wirtschaftliche Wirkung.
- Frühere Clients können portrait und die bisherigen Kennungen weiterverwenden. Der optionale Marker legacyOnly schließt sc-0012/m-002 aus der aktiven Anzeige und Zählung aus. Er löst keine Migration auf sc-0026 aus. Der Antennenwels verwendet weiterhin pigmentation und tint.
- Reiner Lesezugriff ohne neue Berechtigungen, Events oder Hintergrunddienste. Web und Android verwenden denselben Katalog. Kopfzoom und Farbauswahl laufen lokal. Keine Abhängigkeit von Studio oder Tycoon.

## Compatibility Surface für Atlas 0.7.0

- Schema 1, Revision 10. Das optionale Feld colorModel verweist auf ein freigegebenes Modell im lokalen Bildregister. Der neue Aufruf ScaporaSpecies.colorView(art) liefert die passende Vorlage für colorModel oder die zuvor eingebettete colorView. ScaporaAtlas.lookup liefert weiterhin dieselbe Struktur. Leser vor 0.7.0 können die neuen Modellnamen ignorieren und portrait anzeigen.
- Die Modelle neon, cardinal und harlequin nutzen die Tafel plates-schools. Das Modell ramirezi nutzt die Tafel ramirezi mit zwei 768 × 512 Pixel großen Ansichten. Der Renderer ScaporaPigment.colorView berechnet die gewählte Variante aus dem Originalausschnitt vor dem Zoomen.
- ScaporaPigment.shrimp(image, side, pigment) verarbeitet die 480 × 220 Pixel großen Neocaridina-Ausschnitte der bestehenden Tafel guppies-shrimp vor der Skalierung und gibt dasselbe ImageData zurück. side ist m oder w. Das optionale Rezept enthält pattern, body, mark und opacity zwischen 0 und 1. Das Muster bestimmt, wo die Grundfarbe und die Akzentfarbe wirken. Die Transparenz des Bildrandes bleibt erhalten. Fehlen die Rezepte, steht das frühere Verfahren zur Verfügung.
- Keine neuen Berechtigungen, Events oder externen Dienste. Stabile Art- und Variantenkennungen bleiben erhalten. Die Farbrezepte begründen keine Vererbungs- oder Besatzregeln.

## Compatibility Surface für Atlas 0.8.0

- Schema 1, Revision 11. Die optionalen Felder pigment und colorNote gelten nun auch für die vier Profile sc-0001, sc-0004, sc-0006 und sc-0019. ScaporaSpecies.hasFinViews(art) zeigt die Unterstützung der Detailansichten an. Ältere Clients können weiterhin illustration und swatches verwenden. Die IDs und die Zuordnung zur Spielwelt bleiben erhalten.
- ScaporaPigment.livebearer(image, view, side, pigment) verarbeitet das RGBA-Bild des ausgewählten Geschlechts in Originalgröße von 480 × 220 Pixeln vor der Skalierung. side ist m oder w. Das Rezept enthält pattern sowie die Hexfarben body, fin, mark und eye. Die Darstellung ist beispielhaft und trifft keine Aussage über Vererbung oder Reinheit einer Linie.
- ScaporaPigment.finCrop(view, side, part) liefert für anal und tail den Ausschnitt als [x, y, Breite, Höhe]. Bei einer Ganzansicht oder fehlender Unterstützung gibt die Funktion null zurück. Die URLs verwenden weiterhin die Form #sc-0001/standard/both/m-008 mit optionalem Suffix /anal oder /tail.
- Die Oberfläche verwendet dasselbe berechnete Bild für alle Ausschnitte. Keine neuen Dateien für Farbformen, Berechtigungen, Events, externen Dienste oder Hintergrundprozesse.

## Compatibility Surface für Atlas 0.9.0

- Schema 1, Revision 12. Bisherige Art- und Variantenkennungen bleiben erhalten. displayGroup unterscheidet die Beispiele bee und shadow in sc-0013 sowie amano in sc-0014 und tone in sc-0035 und sc-0036. Die Farbrezepte enthalten pattern, body und mark. Diese Anzeigegruppen treffen keine Aussage über Vererbung oder Artzugehörigkeit. Ältere Clients können weiterhin swatches, illustration und portrait lesen.
- ScaporaSpecies.hasShrimpViews(art) zeigt, ob die Paaransicht für Kopf und Hinterleib verfügbar ist. ScaporaPigment.caridina(image, row, side, pigment) verarbeitet die unskalierte 480 × 220 Pixel große Ansicht auf der Tafel guppies-shrimp. Zeile 4 steht für Bienengarnelen und Zeile 6 für Amanogarnelen. side ist m oder w. Das vorherige Verfahren für Neocaridina bleibt erhalten.
- ScaporaSpecies.colorView und ScaporaAtlas.lookup liefern für Fächergarnelen die Modelle bamboo und gabon mit paired=false. ScaporaPigment.colorView verwendet die vorhandenen transparenten Ausschnitte aus plates-fans. Die Helligkeits- und Farbmasken werden vor dem Vergrößern berechnet.
- ScaporaPigment.detailCrop(view, side, part) liefert [x, y, Breite, Höhe] oder null. Die URL kann um /body oder /head bei Garnelenpaaren und /fan oder /shell bei Fächergarnelen ergänzt werden. anal und tail der Lebendgebärenden sowie finCrop bleiben verfügbar.
- Keine zusätzlichen Netzwerkanfragen, Berechtigungen, Events oder externen Abhängigkeiten. Alle Ansichten sind offline verfügbar.

## Compatibility Surface für Atlas 0.10.0

- Schema 1, Revision 13. Die Felder displayModel und displayGroup mit dem Wert intensity bei den Varianten sind optional. Die bisherige Kennung m-001 bleibt erhalten. m-002 steht bei diesen fünf Profilen für eine kräftigere Darstellung derselben Farbform. Beide Einträge sind ausschließlich Ansichten und dürfen keine getrennten Zuchtlinien oder genetischen Merkmale begründen. Ältere Clients können weiterhin portrait und swatches anzeigen.
- ScaporaSpecies.colorView und ScaporaAtlas.lookup liefern für sc-0028, sc-0029, sc-0030, sc-0032 und sc-0034 die Modelle ember, galaxy, chili, pearl und rainbow. paired ist true. Die gemeinsame transparente Vorlage display-pairs.webp enthält links das Männchen und rechts das Weibchen. Nur bei side=w wird die Breite von rect zur X-Position addiert.
- ScaporaPigment.colorView(image, model, side, pigment) erhält den unskalierten Ausschnitt. body und fin bestimmen die Grundtöne für Männchen, bodyW und finW für Weibchen. eye und mark steuern Augen und artspezifische Zeichnung. pattern unterscheidet normal und intense. Die Alpha-Werte bleiben unverändert.
- ScaporaPigment.detailCrop unterstützt head und fins. Beispielsweise öffnet #sc-0032/pair/both/m-002/head beide Köpfe bei kräftiger Färbung. Keine neuen Berechtigungen, Events oder externen Dienste. Die Webansicht teilt sich eine Bilddatei für alle zehn Tiere. Die Offline-Ausgabe liefert sie lokal mit.

## Compatibility Surface für Atlas 0.11.0

- Schema 1, Revision 14. Das optionale Feld detailModel aktiviert die Detailansichten. Alte Clients lesen weiterhin portrait und swatches. Die Art- und Variantenkennungen bleiben erhalten. sc-0012/m-002 bleibt für alte Spielstände reserviert. legacyOnly ist von der Darstellung und dem Zuordnen aktiver Farbvarianten ausgeschlossen.
- ScaporaSpecies.colorView(art, part) liefert bei sc-0005, sc-0011 und sc-0020 die Draufsicht mit paired und dorsal. part mit dem Wert side liefert das einzelne Seitenbild. ScaporaAtlas.lookup liefert die Standardansicht. Die beiden Dornaugen sc-0012 und sc-0026 nutzen die Seitenansicht der transparenten Paarvorlage. Jede Zeile von bottom-pairs.webp enthält links das Männchen und rechts das Weibchen.
- Die Einzelansichten von sc-0003, sc-0023 und sc-0037 verwenden die bestehenden transparenten Bildausschnitte. ScaporaPigment.colorView berechnet die Farben aus body, mark, fin und eye sowie der Helligkeit der Vorlage. pattern unterscheidet natural, snow und pale. Nur snow bezeichnet hier eine eigene Zuchtform. Keine Ableitung von Spielwerten oder Vererbung aus der Grafik.
- ScaporaPigment.detailCrop liefert artspezifische Ausschnitte für body, head, shell oder tail. Seitenansichten der Welse teilen sich die Farbwahl mit der Draufsicht. Beispielpfad #sc-0020/pair/both/m-002/body. Die gespeicherte Geschlechterauswahl gilt wieder, sobald die Seitenansicht verlassen wird.
- Keine neuen Berechtigungen, Events oder externen Dienste. Eine weitere lokal verfügbare Bilddatei enthält alle zehn Geschlechtsvorlagen. Die Offline-Ausgabe liefert alle Bildquellen mit.

## Atlas 0.11.1 · Ansichtsauswahl

Die Atlas-Oberfläche öffnet die drei Profile mit Draufsicht standardmäßig von der Seite. Das gilt auch für Suchergebnisse mit vorausgewählter Farbe. Die Pfade /side, /whole und /body wählen Seitenansicht, Draufsicht und Körperbreite. Ältere direkte Links mit einem ausdrücklich gewählten Geschlecht ohne Ausschnitt öffnen weiterhin die entsprechende Draufsicht. Die öffentliche Schnittstelle ScaporaSpecies.colorView, die Artkennungen und die Katalogrevision 14 bleiben unverändert.
