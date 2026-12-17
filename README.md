# Structural Tables

[English](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/README.md) · [简体中文](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.zh-CN.md) · [繁體中文](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.zh-TW.md) · [日本語](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.ko.md) · [Deutsch](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.de.md) · [Français](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.fr.md) · [Español](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.es.md) · [Português (Brasil)](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.pt-BR.md) · [Русский](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.ru.md) · [Tiếng Việt](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.vi.md) · [العربية](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/i18n/README.ar.md)

Structural Tables adds merged cells, multi-row headers, row headers, and headerless tables to Obsidian's Markdown. Your notes stay in Markdown; simply viewing a table never rewrites its source.

Edit cells and rearrange tables in Live Preview, or read them without controls in Reading view. Tables can stay inside quotes, callouts, and lists. To convert one to an Obsidian Base, first move it outside those containers.

[Installation](#st-installation) · [Usage](#st-usage)

Examples and format details · [English](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/compatibility.md#table-exchange) · [简体中文](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/compatibility.zh-CN.md#table-exchange)

## Quick start

1. Put the cursor on a blank line in a note, with no text selected. In the command palette, run **Insert structural table** to insert a sample table.
2. Move the cursor outside the table in Live Preview, or switch to Reading view to see the merged cells.
3. In Live Preview, click a cell on desktop or double-tap it on a touchscreen. Type a value, then press Enter to save or Escape to cancel.

## Screenshots

### Three-line table in Reading view

Group columns under several header rows and merge repeated labels in the first columns. Three-line style shows separators for header groups without drawing borders around every cell.

![Three-line table with grouped column headers and merged regional row headers in Reading view](https://raw.githubusercontent.com/ZHYX91/obsidian-structural-tables/main/docs/assets/structural-tables-reading-view-en.png)

### Live Preview

Edit cells directly in Live Preview while keeping merged headers visible. The same table is shown here with the optional grid style; click a cell on desktop, or double-tap it on touch screens, to edit it in place.

![Editing a revenue cell in a grid table with merged headers in Live Preview](https://raw.githubusercontent.com/ZHYX91/obsidian-structural-tables/main/docs/assets/structural-tables-live-preview-en.png)

### Appearance settings

Choose Follow theme, Grid, or Three-line table independently of table layout and density. General, Views, and Appearance keep the settings organized in three tabs.

![Appearance settings showing three-line table style, layout, density, and alternating rows](https://raw.githubusercontent.com/ZHYX91/obsidian-structural-tables/main/docs/assets/structural-tables-settings-en.png)

The Appearance image uses the actual settings and table components in a browser fixture, not an Obsidian host capture.

<!-- section: features -->
## Features

- Merge cells with `<` (previous source column) and `^` (above). Use `||` for row headers, several column-header rows, or no column headers.
- Keep the same table structure in Reading view and Live Preview, including inside quotes, callouts, and lists.
- Edit cells in Live Preview; add, move, align, merge, split, or remove rows and columns through table controls.
- Transpose a whole table, keeping its headers and merged cells. Changes to column alignment or Markdown syntax require confirmation.
- Paste supported HTML tables from browsers, Excel, and Google Sheets with their row and column spans.
- Preview and convert supported Markdown tables to HTML and standalone HTML tables back to Markdown, with explicit warnings for unsupported content or lost styling.
- Copy or cut selected cells, paste compatible ranges, and copy whole tables as HTML, plain GFM, TSV, or CSV.
- Export a complete PNG on desktop, with a preview and options to copy the image or save it as a Vault attachment.
- Optionally edit ordinary GFM tables with Structural Tables controls; switching back to Obsidian's native UI does not alter Markdown.
- Turn a table into an Obsidian Base after previewing the generated record notes and Property mapping. Base membership survives moving those records.
- Protect hidden and unselected source content. Unsafe edits stop rather than dropping text; deliberate clearing and deletion remain available.

<!-- section: requirements-and-compatibility -->
## Requirements and compatibility

Structural Tables requires Obsidian 1.12.7 or later and supports desktop Obsidian and Android. Converting a table to a Base also requires Obsidian's Bases core plugin.

Other Markdown editors may not display headerless tables or row headers correctly. To share the layout, copy the table as HTML.

Inside a Structural Table, exact `<`, `^`, and delimiter `||` tokens have special meanings. If another enabled table plugin is known to use the same syntax, Structural Tables shows a one-time conflict warning.

For Advanced Tables, FakeLink, and Markdown-based image exporters, see the [compatibility notes](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/compatibility.md). They cover the source-editing handoff, third-party sorting risks, and the Obsidian 1.13.7 separate-window workaround.

### A note on table compatibility and an apology

<details>
<summary>Read the author’s note</summary>

*2026-10-31*

Like [Number Suite](https://github.com/ZHYX91/obsidian-number-suite), Structural Tables began as a small tool I made for my own niche needs while working with academic papers in Obsidian. I used only a small part of LaTeX, so extending Markdown a little seemed like a practical substitute. At first, I designed it around my own workflow without considering other users' needs or how the notes would work in other Markdown editors.

The original syntax for tables without column headers and for row headers does not follow GFM's table structure. As a result, some Markdown editors cannot recognize or display those tables correctly. That was an oversight in my design. I'm sorry for the difficulties this has caused when reading, sharing, or moving notes.

To address this, Structural Tables now offers conversion between Markdown and HTML tables. You can convert an extended Markdown table to HTML while keeping complex headers and merged cells, or convert a supported HTML table back to Markdown. When ordinary GFM can represent the structure, the converter uses it; otherwise it uses the existing Structural Tables markers. You can review the source and any content or formatting differences before replacing the table.

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## Installation

Install Structural Tables from Obsidian's Community plugins directory: open **Settings → Community plugins → Browse**, search for **Structural Tables**, select **Install**, and then enable the plugin.

For manual installation, download `structural-tables-<version>.zip` from the [latest release](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest) and extract it into `Vault/.obsidian/plugins/`. The archive contains the `structural-tables/` directory with `main.js`, `manifest.json`, and `styles.css`. Reload Obsidian, then enable Structural Tables under Community plugins.

**Manual upgrades:** Replace only `main.js`, `manifest.json`, and `styles.css` in the existing plugin folder with files from the same release. Keep `data.json` to preserve your settings.

<a id="st-usage"></a>

<!-- section: usage -->
## Usage

### Choose a workflow

- **Edit in the note:** use Live Preview. Reading view displays the table but does not edit it.
- **Share with Word or another app:** use the whole-table HTML copy command; PNG export is available on desktop.
- **Need ordinary Markdown:** preview a plain GFM conversion before copying or replacing the table. Merges and extra header roles will be flattened.
- **Need an Obsidian Base:** save the note and move any nested table to the top level, then review the conversion preview.

Use the **+** controls, row/column handles, and context menu for structural changes. To import a supported HTML table, paste it into the note's Markdown editor. Reading view remains display-only.

If the table looks wrong, run **Validate structural tables in current note** from the command palette. It reports syntax problems without editing Markdown.

### Advanced editing and safe deletion

Enter saves and moves down a row, adding one at the bottom. Tab moves to the next visible cell. Use Cmd/Ctrl+B or Cmd/Ctrl+I to format a draft; Undo affects that draft until you save. Alt-click a link label to edit it without opening the link.

Select cells with Shift+Arrow. By default, Delete or Backspace clears their contents and keeps the rows, headers and merges. To remove rows, columns or the whole table, choose the corresponding Delete action in its context menu. One Undo restores the change. In **General → Delete key behavior**, you can choose to delete the table when all cells are selected, or also delete fully selected rows and columns.

Click a row or column handle to select it. Shift-click another handle to extend the selection, then drag a selected handle to move the group.

### Table syntax

A structural table can combine multiple column-header rows and row headers:

```markdown
| Region  | Sales | <   |
| Quarter | Q1    | Q2  |
| ---     || ---  | --- |
| North   | 10    | 12  |
| ^       | 8     | 11  |
```

Rows immediately above the delimiter are column headers. The `||` divider does not add a column; it marks the source columns before it as row headers.

Tables follow the note’s text direction. In a right-to-left note, the first source column and row headers appear on the right. Changing the plugin language or typing Arabic in one cell does not reverse columns or change what `<`, `^`, and `||` mean.

A delimiter can also come first, which creates a table with no column header:

```markdown
| --- | --- |
| Alice | 10 |
| Bob   | 20 |
```

Select the complete column-header area and choose **Remove column headers** to keep the text but turn those rows into data. You can later select rows at the top and make them column headers again.

Merge markers must form one rectangle and cannot cross a header/data boundary. To show literal `<` or `^` text in a cell, write `\<` or `\^`.

### Transpose a table

Finish or cancel your cell edit, then choose **Transpose whole table (swap rows and columns)**. It swaps the whole table, including headers and merged cells. Review the confirmation if column alignment or Markdown syntax must change. One Undo restores the original. If nearby text blocks the change, add a blank line on either side of the table and try again.

### Editing, line breaks, and math

Shift+Enter adds a visual line break (`<br>`). If a formula contains a literal pipe, the plugin keeps the draft open because Markdown might read it as a column boundary. For simple absolute values or conditional probabilities, the cell menu can suggest a TeX rewrite.

### Ordinary GFM tables

Ordinary Markdown tables use Obsidian’s editor by default. Enable **Enable this plugin for ordinary Markdown tables** for Structural Tables controls. If a row contains more cells than the header, some text is hidden and the plugin blocks edits. Choose **Edit table source** and add the missing header columns or move the extra text.

### Pasting and copying

#### Import an HTML table

With **Keep merged cells when pasting tables** enabled, paste a table into the note’s Markdown editor to keep supported merged cells and line breaks. If the formatting cannot be preserved, the plugin may paste plain text or hand the paste back to Obsidian. If it cannot safely paste the content, your selection stays intact.

#### Copy or cut selected cells

Choose **Copy selected cells** or **Cut selected cells**. Paste into a range with the same merge layout, or select one unmerged cell as the starting point. From a single cell, the table can grow to fit. A merge extending outside the destination blocks the paste. Cut clears cells only after the copy succeeds. One Undo reverses a paste.

On mobile, the copied merge layout lasts until you change the clipboard or restart the plugin or Obsidian. To paste text from another app, open a cell for editing. To import an HTML table, paste it in the note’s Markdown editor.

#### Copy the whole table

For Word, choose **Copy whole table for Word / HTML** in the table menu, or run **Copy current table as HTML**. For spreadsheets, choose TSV or CSV. On mobile or without rich clipboard support, HTML copy falls back to tab-separated text; merges and formatting are lost.

### Convert to plain Markdown (GFM)

Choose **Convert to plain GFM table…** to see how the table will look in another Markdown editor. GFM has one header row and no merged cells. The preview repeats merged values and combines header levels. If your headers are on the side, try swapping rows and columns to keep those labels across the top.

Choose **Copy preview Markdown** to share the result and keep the original. In the editor, **Replace table** changes the note; one Undo restores it. Reading view offers copying. For the recommended orientation without opening the preview, use **Copy current table as plain GFM**.

### Convert between Markdown and HTML tables

Place the cursor in a Markdown table and run **Convert current Markdown table to HTML…**. To convert it back, place the cursor inside a complete standalone `<table>…</table>` block and run **Convert current HTML table to Markdown…**. Review the preview before replacing; one Undo restores the source. Edit the HTML in Source mode, or convert back to use the visual editor.

The converter accepts text, supported line breaks, headers and merges. It refuses content it cannot preserve, such as Markdown links or rich HTML inside cells. The preview asks before dropping HTML colors, widths or other styling.

### Export a table image

On desktop, finish or cancel any open cell edit and choose **Export whole table as image…** from the table menu. Preview the complete PNG, then choose **Copy image** or **Save PNG to Vault**. Saving creates a new attachment without inserting a link. Export uses the visible theme and loaded local images. The limit is 8192 pixels per side and 16 megapixels. If the whole table cannot be captured, no partial image is created. On mobile, use a text copy command.

### Convert to Base

Save the note, move the table outside any list, quote or callout, and split merged cells in the data area. The preview shows where the record notes will be created and how headers map to Properties. You can move those notes later without removing them from the Base.

With the cursor inside the Base, run **Create record for current Base** to add a blank record. **Restore table from current Base** restores the original snapshot from `_promotion.json` and keeps the generated notes. If conversion stops after creating some files, inspect the folder named in the message.

### Recovering an interrupted edit

A rejected cell edit stays open whenever possible. If an external change or view rebuild interrupts an unsaved draft, Structural Tables keeps a session-only recovery copy. Use **Recover interrupted cell drafts** to reopen the recovery dialog. Recovery copies disappear when Obsidian or the plugin restarts, so copy anything important before then.

<!-- section: settings -->
## Settings

The settings page has **General**, **Views**, and **Appearance** tabs.

Choose **Follow Obsidian** or select one of twelve interface languages: English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch, Français, Español, Português (Brasil), Русский, Tiếng Việt, and العربية. Automatic selection follows Obsidian and falls back to English when the language is unavailable. Your choice changes the plugin's menus and messages, not your note contents or table direction.

- **General**: usage guide and issue-reporting links, language, HTML-table paste conversion, delete key behavior, and conflict warnings.
- **Views**: Reading view, Live Preview, diagnostics, and the default-off **Enable this plugin for ordinary Markdown tables** option.
- **Appearance**: Follow theme, Grid, or Three-line table; table width/alignment; comfortable or compact spacing; optional alternating rows.

Choose **Follow theme** to keep the theme’s borders and header colors, **Grid** for visible cell borders, or **Three-line table** for horizontal rules around the table and below its column headers.

The sample updates as you change the settings. Your choices are saved automatically and apply to rendered tables throughout the vault.

Appearance settings affect only rendering; they never change Markdown.

**Export to Word:** Structural Tables uses extra Markdown syntax for merged cells and header structure. For compatible DOCX conversion, [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant) can work with the separate local DocWen application. Enable the Structural Tables **input** extension in **DocWen → Settings → Parse Markdown** (and the output extension in **Settings → Generate Markdown** when converting back to Markdown). This optional Assistant workflow supports Windows and Linux; it is unavailable on macOS and mobile.

<!-- section: limitations -->
## Limitations

Structural Tables is not a spreadsheet engine and does not calculate formulas. It does not support per-cell styling, captions, numbering, block-level Markdown inside cells, or true multiline Markdown cells.

Imported HTML cells are converted to plain text plus supported visual `<br>` breaks; rich HTML is not converted into Markdown formatting. Converting to a Base flattens table layout into Properties: multi-row column-header paths are joined with ` / `, row headers become normal Properties, and merged row-header values repeat for the records they cover. A merged data cell must be split before Base conversion.

Restoring a converted table requires the generated `_promotion.json` file to remain at the path recorded in the Base block.

<!-- section: privacy-and-security -->
## Privacy and security

Structural Tables processes tables locally and does not upload content or collect analytics. Cell contents are rendered by Obsidian, so remote images or embeds still follow Obsidian's own network behavior. Image export may read the active theme's font or decoration resources to embed them in the local PNG; offline export needs those resources available locally.

Simply rendering a table never changes its Markdown. Edits and menu commands are explicit and validated before replacement. Base conversion creates only the local files shown in its preview. If a conversion fails partway through, created files are kept for inspection rather than deleted automatically.

<!-- section: development -->
## Development

Use Node.js `24.19.0` and npm `11.17.0`. Install the locked dependencies with `npm ci`.

[Developer documentation](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/docs/README.md) · [Contributing](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/CHANGELOG.md) · [Security policy](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/SECURITY.md)

<!-- section: support -->
## Support

- [Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a): Usage and configuration questions.
- [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas): Early feature and workflow ideas.
- [Show and tell](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/show-and-tell): Tips, workflows, and reference implementations.
- Use [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) for reproducible bugs and concrete feature requests. Include the Obsidian version, editing mode, theme, relevant table Markdown, expected result, and actual result.
- Report vulnerabilities only through GitHub's [private vulnerability reporting](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new).

Never post real private Vault paths, note content, credentials, or personal information publicly.

<!-- section: license -->
## License

[MIT](https://github.com/ZHYX91/obsidian-structural-tables/blob/main/LICENSE) © ZhengYX
