# Compatibility notes

This page collects version-specific workarounds and interactions with other Obsidian plugins. For normal usage, see the [Structural Tables README](../README.md).

## Desktop context menus

Menus owned by Structural Tables use Obsidian's HTML menu, including when the system-native menu preference is enabled. Native menu dismissal can reach the plugin before the selected action and incorrectly invalidate its frozen selection. HTML menus keep dismissal and activation in the same renderer; stale-source and dismissed-menu checks remain enforced. Ordinary tables with takeover disabled keep Obsidian's own menu and applicable plugin contributions.

## Advanced Tables and other source-editing plugins

Structural Tables uses the exact `<`, `^`, and delimiter-row `||` tokens for merges and row headers. Another table plugin may interpret those same characters differently.

For source-based commands such as Advanced Tables, right-click a rendered cell and choose **Edit table source**. Opening a toolbar or dialog keeps the original source selection in place. Advanced Tables controls its own Tab/Enter bindings; switch to Obsidian Source mode when necessary.

After a third-party sort or row/column move, check both the displayed values and merge relationships. Syntactically valid Markdown does not prove that a transformation kept the original meaning. Structural Tables shows diagnostics for invalid structural syntax; it does not silently repair another plugin's changes.

## Conversion to and from HTML

The conversion commands work on complete source-owned tables, not arbitrary HTML fragments. Markdown to HTML retains supported header roles and spans but refuses cells with Markdown links, formatting, formulas or ambiguous syntax. HTML to Markdown accepts text and supported line breaks; unsupported rich cell content is refused and any nonstructural HTML styles or attributes require acknowledgement before replacement. Opening the note in Source mode makes HTML blocks easier to target. The original compact syntax (`<`, `^`, `||`) remains the only structural dialect.

Other Markdown editors may recognize the exported HTML table without interpreting Structural Tables' Markdown extensions. HTML inside a Markdown block does not automatically parse Markdown syntax; review text semantics before conversion.

Source conversion requires an unindented table opener and blank-line separation. Preserved-whitespace HTML and hidden content are refused rather than flattened. Literal HTML cell punctuation is encoded safely in Markdown and can be converted back to HTML. The reverse converter decodes supported numeric and basic named text entities once, then escapes the result as HTML text; it never interprets encoded markup as active syntax. Unknown named entities and invalid/control-code numeric entities remain unsupported. Explicit leading, trailing and repeated `<br>` elements are preserved; collapsible HTML formatting whitespace is still trimmed. Each confirmed replacement has its own Undo step and is bound to the original attached editor.

When a plain GFM table contains an image description with a pipe inside angle-bracket markup, the export preserves its displayed alternative text. If Markdown escaping would change that description, the export writes an HTML image with the current destination and title.

Direct CSV and TSV copies recover plain text encoded during HTML import. A value such as `AT&T` keeps its ampersand, and a literal `&#38;` keeps that spelling. Cells containing authored Markdown code, links or math retain their source spelling.

<a id="table-exchange"></a>

## Exchange formats and worked examples

### Line breaks and formulas

Shift+Enter, the cell-editor menu, and multiline paste can insert a visual line break. Ordinary text is saved with canonical `<br>`; hand-written `<br>`, `<br/>`, and `<br />` spellings are preserved when the table is only formatted.

Single-line TeX is kept as written when it can be stored safely. A bare pipe inside math, such as `$|x|$` or `$P(A|B)$`, is ambiguous in a Markdown table, so the plugin refuses to save it automatically and keeps the draft open. For those two simple patterns, the cell menu can apply an explicit `\lvert … \rvert` or `\mid` rewrite. More complex expressions must be corrected manually.

### HTML tables from a clipboard

For text with preserved spaces, tabs, line breaks or heading boundaries, the plugin uses the complete plain-text alternative. This keeps the text but may lose table layout or rich formatting. If no safe alternative is available, the paste is blocked and your current selection is kept.

A body-only HTML table stays headerless instead of having its first row turned into a header. Real `thead`/`th` markup is used when the source provides it.

### Copying to another application

For other applications, range Copy also provides HTML and plain Markdown. Range HTML represents spans and shows the cell's Markdown as raw text. If another application retains the range marker while adding content or editing cells, Structural Tables refuses to restore that stale range. Your target remains unchanged. Copy an unchanged range again, use Paste as plain text inside a cell, or paste the complete content into the note editor. Plain Markdown uses the first copied row as a header and retains structural markers where representable; it does not guarantee the same merge layout in other applications, including vertical merges.

Copied HTML records which headers belong to each data cell. Word may discard those associations when saving a DOCX, even if the table still looks correct. Tables with several row-header columns may therefore lose some header information.

### Ordinary GFM and header orientation

1. Choose **Keep rows and columns** or **Swap rows and columns**. For a table with only row headers, swapping is recommended: those labels become the top header row that GFM supports.
2. Check **Result preview**, switch to **Markdown source**, and review the listed changes. Merged-cell contents repeat across the formerly merged area. Multiple header levels are joined with ` / `; row-header roles that remain on the side become ordinary cells. Keeping a table without column headers adds an empty top header row and preserves every existing data row.
3. Choose **Copy preview Markdown** to use exactly this result elsewhere, or **Replace table** to replace the original table once. Reading View offers copying. One Undo restores an editor replacement; Close leaves the source unchanged. Finish any open cell edit first. If the original table or its file changes while the preview is open, reopen the preview.

For example, this table has only row headers:

```markdown
| --- || --- | --- |
| Name | Alice | Bob |
| Age | 28 | 31 |
| City | Hangzhou | Shanghai |
```

The recommended result is ordinary GFM, with the labels retained as column headers:

```markdown
| Name | Age | City |
| --- | --- | --- |
| Alice | 28 | Hangzhou |
| Bob | 31 | Shanghai |
```

**Copy current table as plain GFM** uses the recommended orientation directly. Use the preview when you want to choose the orientation. Neither option changes the source until you choose **Replace table**. If Obsidian hides extra source cells, the preview explains that they are absent from the copy and disables replacement; correct the source first to include them.

### PNG and Base conversion details

The snapshot uses the current theme, background, table appearance and density. It includes the complete table, merged headers, rendered text, supported math and loaded local image attachments, without editing controls or selection marks. Long content expands the image instead of being cropped. Save or cancel any active cell draft first; the export excludes that draft and never changes Markdown. A source, theme, or table-direction change during generation requires a fresh export; a completed preview retains its original snapshot.

Images use a fixed 2× scale and stop at 8192 pixels per side or 16 megapixels. If the table is too large, required content cannot be loaded, or an interactive or note embed cannot be captured, export reports a failure and does not create an incomplete PNG. If the note already uses a fallback font, the image keeps that visible font. Cross-origin images may be blocked by browser security; use local attachments. Export is local and has no upload service. Mobile image export is unavailable; use the text copy commands there.

New records are created under `<note-folder>/_structural-table-records/<table-id>/` by default. That folder is only the initial creation location: moving or renaming a record note does not remove it from the Base. The `structural-tables` list Property keeps the association.

Blank headers become `column_n`; non-empty headers, including numeric and leading-zero names, are kept as Property names when possible. Duplicate or reserved names receive a numeric suffix.

For a Base created by an older plugin version, run **Migrate legacy Structural Tables Base properties…** to preview changes to the membership property before confirming.

## FakeLink and separate windows

On Obsidian 1.13.7, some desktop plugin combinations with FakeLink can leave a newly opened separate window blank in Reading view. Switch to the main Obsidian window once, then return. If the note still does not render, use Reading view in the main window or Live Preview.

This is a version-specific workaround, not a general claim about every FakeLink or Obsidian version.

## Third-party image exporters

Markdown-renderer-based exporters can include Structural Tables' merged layout when **Reading view rendering** is enabled. Save the note before exporting and inspect the result. An exported fragment whose source cannot be matched unambiguously is left unchanged rather than guessed.
