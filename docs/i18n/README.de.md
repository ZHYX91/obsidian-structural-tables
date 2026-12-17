# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

Erweitert Markdown-Tabellen um verbundene Zellen, mehrere Kopfzeilen, Zeilenüberschriften und Tabellen ohne Spaltenüberschriften. Das Anzeigen einer Tabelle verändert den Markdown-Text nicht.

Hier finden Sie die wichtigsten Handgriffe und Einschränkungen. Details stehen in der [englischen](../../README.md) und [chinesischen Anleitung](README.zh-CN.md).

[Installation](#st-installation) · [Verwendung](#st-usage)

Beispiele und Formatdetails · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## Erste Tabelle

1. Setzen Sie den Cursor ohne Textauswahl auf eine leere Zeile. Führen Sie in der Befehlspalette **Strukturtabelle einfügen** aus, um eine Beispieltabelle einzufügen.
2. Bewegen Sie den Cursor in der Live-Vorschau aus der Tabelle oder wechseln Sie in die Leseansicht, um die verbundenen Zellen zu sehen.
3. Klicken Sie in der Live-Vorschau auf eine Zelle oder tippen Sie auf einem Touchscreen zweimal darauf. Geben Sie Text ein. Enter speichert, Escape verwirft die Änderung.

## Screenshots

### Dreilinientabelle in der Leseansicht

Mehrzeilige Spaltenüberschriften und verbundene Zeilenüberschriften werden angezeigt, ohne jede Zelle vollständig zu umranden.

![Dreilinientabelle mit verbundenen Zellen in der Leseansicht](../assets/structural-tables-reading-view-en.png)

### Bearbeiten in der Live-Vorschau

Auf dem Desktop eine Zelle anklicken, auf Touchgeräten doppelt antippen, um Text direkt zu bearbeiten.

![Zellen in der Live-Vorschau bearbeiten](../assets/structural-tables-live-preview-en.png)

### Darstellungseinstellungen

![Darstellungseinstellungen von Structural Tables](../assets/structural-tables-settings-en.png)

Das Darstellungsbild zeigt die echten Einstellungs- und Tabellenkomponenten in einem Browser-Testaufbau, keine Aufnahme aus Obsidian.

<!-- section: features -->
## Funktionen

- Markdown- und HTML-Tabellen lassen sich nach Vorschau in beide Richtungen umwandeln; Einschränkungen werden angezeigt.

- Mit `<` wird eine Zelle mit der vorherigen Quellspalte verbunden, mit `^` mit der darüberliegenden Zelle.
- Ein direkt benachbartes `||` in der Trennzeile kennzeichnet Spalten als Zeilenüberschriften; mehrere Kopfzeilen sind möglich.
- Leseansicht und Live-Vorschau zeigen dieselbe Verbindungsstruktur.
- Zeilen und Spalten hinzufügen, verschieben, löschen oder die gesamte Tabelle transponieren.
- Als HTML, normales GFM, TSV oder CSV kopieren; auf dem Desktop als PNG exportieren.
- Unterstützte HTML-Tabellen aus Browsern und Tabellenkalkulationen einfügen.
- Tabellen nach Vorschau in eine Obsidian Base umwandeln.
- Unbeabsichtigter Verlust nicht ausgewählter Inhalte wird verhindert; ausdrücklich gewähltes Löschen bleibt möglich.

<!-- section: requirements-and-compatibility -->
## Voraussetzungen und Kompatibilität

Benötigt Obsidian 1.12.7 oder neuer. Unterstützt Desktop und Android. Für die Umwandlung in eine Base muss das Obsidian-Kernplugin Bases aktiviert sein.

`<`, `^` und `||` sind zusätzliche Markdown-Syntax und werden in anderen Editoren möglicherweise anders angezeigt. Für Advanced Tables zuerst „Tabellenquelltext bearbeiten“ wählen und nach externem Sortieren Inhalt und Verbindungen prüfen.

### Zur Tabellenkompatibilität – eine Erklärung und Entschuldigung

<details>
<summary>Anmerkung des Autors lesen</summary>

*2026-10-31*

Wie [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.de.md) entstand Structural Tables zunächst als kleines Werkzeug für meine eigenen Aufgaben beim Arbeiten mit wissenschaftlichen Texten in Obsidian. Ich brauchte nur wenige LaTeX-Funktionen und wollte sie mit einer kleinen Erweiterung von Markdown ersetzen. Anfangs habe ich dabei zu wenig an andere Nutzer und die Kompatibilität ihrer Notizen mit anderen Markdown-Editoren gedacht.

Die ursprünglichen Erweiterungen für Tabellen ohne Spaltenüberschriften und für Zeilenüberschriften entsprechen nicht dem GFM-Tabellenformat. Manche Markdown-Editoren erkennen oder zeigen diese Tabellen deshalb nicht richtig an. Das war ein Fehler in meinem Entwurf. Für Schwierigkeiten beim Lesen, Teilen und Übertragen von Notizen möchte ich mich entschuldigen.

Um das zu verbessern, können Tabellen nun zwischen Markdown und HTML umgewandelt werden. Erweiterte Markdown-Tabellen lassen sich mit komplexen Überschriften und verbundenen Zellen nach HTML übertragen; unterstützte HTML-Tabellen können wieder Markdown werden. Wo gewöhnliches GFM ausreicht, wird es verwendet, sonst die bestehenden Erweiterungen. Vor dem Ersetzen können Quelltext und mögliche inhaltliche oder optische Unterschiede geprüft werden.

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## Installation

Unter „Einstellungen → Externe Erweiterungen → Durchsuchen“ nach Structural Tables suchen, installieren und aktivieren.

Zur manuellen Installation `structural-tables-<version>.zip` nach `Vault/.obsidian/plugins/` entpacken, Obsidian neu laden und die Erweiterung aktivieren.

[GitHub Releases](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest).

**Manuelles Update:** Ersetzen Sie im vorhandenen Plugin-Ordner nur `main.js`, `manifest.json` und `styles.css` durch Dateien derselben Version. Behalten Sie `data.json`, damit Ihre Einstellungen erhalten bleiben.

<a id="st-usage"></a>

<!-- section: usage -->
## Verwendung

```markdown
| Region | Umsatz | < |
| Quartal | Q1 | Q2 |
| --- || --- | --- |
| Norden | 10 | 12 |
| ^ | 8 | 11 |
```

`<` verbindet mit der vorherigen Quellspalte (bei RTL-Darstellung kann diese rechts liegen), `^` mit der Zelle darüber. `||` in der Trennzeile kennzeichnet die Zeilenüberschriften, ohne eine Spalte hinzuzufügen.

Wenn eine Tabelle falsch dargestellt wird, verwenden Sie **Strukturtabellen in der aktuellen Notiz prüfen**. Der Befehl meldet Syntaxfehler, ohne den Markdown-Text zu ändern.

In der Live-Vorschau eine Zelle anklicken. Enter speichert und wechselt, Shift+Enter fügt einen Umbruch ein, Escape bricht ab. Zeilen oder Spalten lassen sich am Griff ziehen.

Beenden Sie die Zellbearbeitung und erweitern Sie die Auswahl mit Umschalt und den Pfeiltasten. Standardmäßig leert `Delete` oder `Backspace` den Inhalt. Zeilen, Spalten, Kopfzellen und verbundene Zellen bleiben erhalten. Um ganze Zeilen, Spalten oder die Tabelle zu entfernen, verwenden Sie den passenden Löschbefehl im Kontextmenü. Mit einmal Rückgängig stellen Sie den vorherigen Zustand wieder her.

**Verhalten der Löschtasten** — Nur Inhalt leeren · Bei vollständiger Auswahl Tabelle löschen · Ganze Zeilen, Spalten oder Tabellen löschen

„**Ganze Tabelle transponieren (Zeilen und Spalten vertauschen)**“ vertauscht Zeilen und Spalten der ganzen Tabelle, auch wenn nur einige Zellen ausgewählt sind. Prüfen Sie die Rückfrage, wenn sich Spaltenausrichtung oder Markdown-Syntax ändern müssen. Mit einmal Rückgängig erhalten Sie die ursprüngliche Tabelle zurück.

### Normale Markdown-Tabellen

Normale GFM-Tabellen werden zunächst mit Obsidians eigenem Editor bearbeitet. Erst die Option „Auch normale Tabellen mit diesem Plugin bearbeiten“ aktiviert die Bedienelemente dieses Plugins. Wenn eine Datenzeile mehr Quellzellen als die Kopfzeile enthält, können unsichtbare Inhalte vorhanden sein. Bearbeiten Sie diese erst über „Tabellenquelltext bearbeiten“, statt sie stillschweigend zu verlieren.

### Formeln und Zeilenumbrüche

Shift+Enter fügt einen sichtbaren Zeilenumbruch ein, der als unterstütztes `<br>` gespeichert wird. Ein nicht maskiertes `|` innerhalb einer Formel kann wie ein Tabellentrenner wirken. In diesem Fall bleibt der Entwurf erhalten und das Speichern wird abgelehnt. Verwenden Sie je nach Bedeutung die TeX-Befehle `\lvert`, `\rvert` oder `\mid`.

### Einfügen und Kopieren

Wählen Sie beim Einfügen kopierter oder ausgeschnittener Zellen einen Bereich mit denselben Zellverbindungen oder eine einzelne unverbundene Startzelle. Bei einer Startzelle wächst die Tabelle bei Bedarf. Reicht eine Verbindung über den Zielbereich hinaus, wird das Einfügen abgebrochen. Einmal Rückgängig nimmt die Änderung zurück. Auf Mobilgeräten bleibt die kopierte Struktur nur bis zum nächsten Wechsel des Zwischenablageninhalts oder Neustart erhalten.

HTML-Tabellen werden nur dann in Markdown umgewandelt, wenn die Zellstruktur sicher übernommen werden kann. Bei schwierigen Formatierungen wird gegebenenfalls der vollständige Klartext eingefügt oder Obsidians normale Einfügefunktion verwendet. Klartext bewahrt weder Zellverbindungen noch Formatierung. Nach einer Umwandlung in gewöhnliches GFM sollten Sie das Ergebnis im Zielprogramm prüfen.

### In einfaches GFM umwandeln

Klicken Sie mit der rechten Maustaste auf die Tabelle und wählen Sie „In einfache GFM-Tabelle umwandeln…“. Im Editor können Sie den Cursor auch in den Tabellenquelltext setzen und den Befehl zur Umwandlung aufrufen.

GFM erlaubt eine Kopfzeile und keine verbundenen Zellen. In der Vorschau werden verbundene Werte wiederholt und Kopfzeilen zusammengefasst. Stehen die Überschriften am Rand, tauschen Sie probeweise Zeilen und Spalten.

Kopieren Sie die Vorschau, um das Original zu behalten. Nur das Ersetzen im Editor ändert die Notiz und lässt sich mit einem Schritt rückgängig machen. In der Leseansicht können Sie nur kopieren.

### PNG-Grenzen und Base-Wiederherstellung

Auf dem Desktop können Sie die komplette Tabelle als PNG prüfen, kopieren und speichern. Ungespeicherte Zellbearbeitungen fehlen im Bild. Auf Mobilgeräten steht der PNG-Export nicht zur Verfügung.

Speichern Sie die Notiz und verschieben Sie die Tabelle aus Listen oder Zitaten. Überschriften werden zu Eigenschaften. Teilen Sie verbundene Datenzellen vor der Umwandlung. Beim Wiederherstellen bleiben die erzeugten Datensatznotizen erhalten. Danach können Sie den Cursor in den Base-Block setzen und mit **Datensatz für die aktuelle Base erstellen** einen leeren Datensatz anlegen.

PNG-Bilder sind auf 8192 Pixel je Seite und 16 Megapixel begrenzt. Wenn nicht die ganze Tabelle erfasst werden kann, entsteht kein beschnittenes Bild. Die Base-Umwandlung erstellt Datensatznotizen und die Datei `_promotion.json`. Die Wiederherstellung setzt die ursprüngliche Tabelle zurück, übernimmt keine späteren Base-Änderungen und löscht die erzeugten Notizen nicht.

### Tabellen zwischen Markdown und HTML umwandeln

Setzen Sie den Cursor in eine Markdown-Tabelle und starten Sie **Aktuelle Markdown-Tabelle in HTML umwandeln…**. Für den Rückweg setzen Sie den Cursor im Markdown-Quelleditor in einen vollständigen, eigenständigen `<table>…</table>`-Block und starten **Aktuelle HTML-Tabelle in Markdown umwandeln…**. Eine Vorschau geht jeder einzelnen rückgängig machbaren Ersetzung voraus.

Wenn normales GFM genügt, wird es verwendet; andernfalls kommen `<`, `^` und `||` zum Einsatz. Nicht unterstützte Links, Formeln oder komplexe Formatierungen werden abgelehnt. Der Verlust von HTML-Farben, Breiten und anderen Attributen erfordert ausdrückliche Zustimmung. HTML-Tabellen können nicht mit dem visuellen Zelleditor des Plugins bearbeitet werden; wandeln Sie sie dafür zurück in Markdown.

Nach einer unterbrochenen Bearbeitung können Sie mit **Unterbrochene Zellentwürfe wiederherstellen** den Text sichern. Nach einem Neustart von Obsidian oder dem Plugin gehen die Entwürfe verloren.

<!-- section: settings -->
## Einstellungen

„Allgemein“: Sprache, HTML-Einfügen, Konfliktwarnungen. „Ansichten“: Leseansicht, Live-Vorschau, Hinweise und Übernahme normaler GFM-Tabellen. „Darstellung“: Tabellenstil, Breite, Abstand und wechselnde Zeilenfarben.

Wählen Sie „Dem Theme folgen“, Raster oder Dreilinientabelle. Darstellung und Oberflächensprache verändern weder Markdown noch die Schreibrichtung der Notiz.

Unter „Linien und Schattierung“ und „Layout und Abstände“ zeigt eine Beispieltabelle Änderungen sofort an. Sie verwendet festen Text und liest oder bearbeitet keine Notiz. Die Einstellungen gelten für Tabellen im gesamten Vault und werden automatisch gespeichert.

Verbundene Zellen und mehrzeilige Spaltenüberschriften verwenden zusätzliche Markdown-Syntax, die gewöhnliche Konverter möglicherweise nicht verstehen. [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.de-DE.md) und die separate lokale DocWen-App können unterstützte Tabellen in Word umwandeln. Öffnen Sie in den DocWen-Einstellungen „Markdown einlesen“ und aktivieren Sie die Eingabeerweiterung für Structural Tables. Exportieren Sie die Notiz mit DocWen Assistant als DOCX. Öffnen Sie in den DocWen-Einstellungen „Markdown erzeugen“ und aktivieren Sie die Ausgabeerweiterung für Structural Tables. Konvertieren Sie anschließend die DOCX-Datei in Markdown. Diese Konvertierung mit DocWen Assistant ist auf Windows- und Linux-Computern verfügbar.

<!-- section: limitations -->
## Einschränkungen

Dies ist keine Tabellenkalkulation und berechnet keine Formeln. Zellbezogene Formatierung, Beschriftungen, Block-Markdown und echte mehrzeilige Quellzellen werden nicht unterstützt.

Importiertes HTML wird zu Text und unterstützten visuellen `<br>`-Zeilenumbrüchen. Normales GFM kann nicht jede Verbindung darstellen; die Base-Konvertierung verflacht die Kopfstruktur.

<!-- section: privacy-and-security -->
## Datenschutz und Sicherheit

Tabellen werden lokal verarbeitet. Notizen werden nicht hochgeladen und es werden keine Analysedaten gesammelt. Reines Anzeigen ändert kein Markdown.

Externe Bilder und Schriftarten unterliegen den Netzwerkeinstellungen von Obsidian und des Themes. Veröffentlichen Sie keine vertraulichen Notizinhalte oder Pfade in Issues.

<!-- section: development -->
## Entwicklung

Verwenden Sie Node.js `24.19.0` und npm `11.17.0`. Installieren Sie die im Lockfile festgeschriebenen Abhängigkeiten mit `npm ci`.

[Entwicklerdokumentation](../README.md) · [Mitwirken](../../CONTRIBUTING.md) · [Änderungsprotokoll](../../CHANGELOG.md) · [Sicherheitsrichtlinie](../../SECURITY.md)

<!-- section: support -->
## Hilfe

Fragen unter Q&A, Ideen unter Ideas und reproduzierbare Fehler unter GitHub Issues melden. Bitte Obsidian-Version, Theme, Tabellen-Markdown sowie Soll- und Ist-Ergebnis angeben.

[Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a) · [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas) · [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) · [Sicherheitsproblem vertraulich melden](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)

Sicherheitslücken ausschließlich vertraulich über die private Meldestelle melden.

<!-- section: license -->
## Lizenz

[MIT](../../LICENSE) © ZhengYX
