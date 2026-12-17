---
doc_id: ux-spec
language: en
source_language: zh-CN
translation_status: synced
status: stable
last_synced: 2026-11-15
translation_of: ux-spec.zh-CN.md
---

[简体中文](ux-spec.zh-CN.md)

# Structural Tables — UX specification

See the [shared plugin interface](https://github.com/ZHYX91/obsidian-property-order/blob/main/docs/shared-ui.md) for cross-plugin interaction and visual conventions.

<!-- section: principles -->
## Principles

Source remains visible and recoverable; rendering interprets but never rewrites; unintended loss of unselected or hidden content is refused. Explicit clear/remove actions may discard the selected visible content, while other editing operations continue to check for unintended content loss.

<!-- section: live-preview -->
## Live Preview

A valid structural table is presented by a semantic block widget while its Markdown remains authoritative in the CodeMirror document. When the native CodeMirror source surface owns focus and its selection intersects the table, raw Markdown is shown for direct editing; opening an external control preserves that source-editing session and its exact selection. Visual cell interactions synchronize the logical source position without leaving presentation mode. **Edit table source** explicitly hands focus and the mapped cell position back to CodeMirror.

### Cell editing

- Desktop single-click, touch double-tap, or Enter/F2 opens the editor. A unique literal rendered text node maps to its original Markdown UTF-16 offset, including emphasis, inline code, link labels and emoji; proven HTML entities map only at valid decoded boundaries. Ambiguous or synthetic output places a collapsed caret at the end, never selects the full cell for accidental replacement. Normal link clicks still activate links; Alt-click intentionally edits their display text. Keyboard entry may select the draft.
- The editor overlays the existing cell without changing column width or adding a second visible input border. Its editing surface does not inherit the grid-range selection fill, so theme header/zebra/background and borders remain visible around the caret.
- Enter commits and opens the same logical column on the next row; at the last row the edit and appended row are one host transaction. Escape cancels, and Shift+Enter inserts a draft line break.
- Tab/Shift+Tab follows visible anchors and skips merged slots. A collapsed horizontal text boundary can navigate only with proven safe LTR text; mixed or RTL text keeps native cursor control. Up/Down exits only from a geometrically verified first/last visual row, preserving horizontal caret position on the destination's outer row; an unmeasurable or internal soft-wrapped line keeps native textarea behavior. Text selection and IME never trigger navigation.
- While the textarea owns editing focus, Cmd/Ctrl+B and Cmd/Ctrl+I toggle bold/italic only on its current draft selection and preserve the other emphasis style. Typing, composition input, paste, draft line breaks, and these format operations participate in one draft-local undo/redo history; inherited main-editor history and formatting commands must not touch saved source before commit. Other formatting commands remain source-oriented and require **Edit table source**.
- A rejected commit keeps the complete draft, does not navigate, and does not append a row.
- By default, outside the textarea, unmodified Delete/Backspace clears the complete visible owner set represented by the current grid selection. Clearing never removes rows, columns, header roles, alignments, merge topology, or the table itself; an already-empty selection is a no-op.
- The owned grid context menu offers the same clear intent plus explicit Delete selected rows, Delete selected columns, and Delete table actions. Explicit removal may discard the selected visible content without a pre-clear step, remains one undoable host transaction, and removes the whole table when all rows or all columns are explicitly selected.
- Shift+Arrow extends or shrinks a grid range from its original logical anchor/head and reuses merge-owner closure; it never replaces the logical head with expanded bounds. Textarea selection shortcuts remain text-local.
- Ordinary GFM retains Obsidian's native Delete behavior while takeover is disabled. When takeover is enabled, the same clear/removal policy applies; hidden GFM overflow remains read-only until its extra source cells are handled in Markdown.
- IME composition must not be committed early or have its keys intercepted.

### Lifecycle and focus

A complete pointerdown → blur → pointerup → click on another rendered cell must save a valid previous draft and open the new cell on that same gesture, across a table, between tables, or inside Callouts. Never focus the new cell during pointerdown: an old textarea blur can commit source and destroy the original click target. Resolve the target after the old commit and remount. A rejected draft or active composition keeps its input and cancels the jump; click-drag, text double-click selection and ordinary link activation retain their native intents.

Source-position changes, edits elsewhere in the note, or table-index shifts should keep an active edit bound to the same unchanged table. If an external change invalidates the target, stop the write and retain a recoverable draft.

After undo/redo, restore focus to the corresponding visible cell when possible. Callout tables follow the same rule and must not expose the whole source block merely because the host rerenders it.

A newly opened, unchanged cell with empty local undo and redo stacks hands history shortcuts back to the document, so opening B does not hide the committed edit to A. Pending input, composition, changed drafts and local redo branches retain draft ownership.

Holding and dragging within one rendered cell maps both proven endpoints to a partial draft selection; crossing into another cell switches to grid selection. A double click that opens the textarea on its first click selects the word at the original rendered position, even when Markdown markers shift the editor text.

Tapping the paragraph below a source-rendered table keeps its local horizontal position in both LTR and RTL notes. An unchanged cell leaves the same table mounted. A changed cell commits once and may replace its rendered table; preserve that table's horizontal position only for this exact replacement, after its contents finish rendering. New input, scrolling, source changes, another editor or a changed direction cancel any pending restoration. Native text selection, including deliberate double taps and long presses, remains native.

Clicking prose or editor whitespace above or below a long table must let the native pointer handler choose its destination without committing a changed draft in the middle of that handler. Keep the replacement's height stable from CodeMirror's initial height estimate through asynchronous cell rendering, then release it to the actual content size. A shorter result may naturally reduce the document height; do not retain an artificial height or force a collapsed selection to hide pointer conflicts.

Cell drafts use the browser's automatic direction for their current raw text and inherit the cell's alignment, including explicit left, center and right alignment. Markdown link addresses and other syntax visible in the draft can influence its direction even when the rendered cell hides them. Plugin language and note/table direction remain separate. Focusing an external control ends the old pointer intent; a fresh source click retains its own intent through the return of focus. Temporary height belongs to its original rendered table and is removed when rendering completes, even while that table is disconnected.

Edits complete only after the original active Source editor contains the exact proposed note. If the host rejects or rewrites a dispatch, keep its actual content and show an unconfirmed-edit notice. A cell draft stays editable when its original target remains available; otherwise it is available through **Recover interrupted cell drafts** for the current plugin session. Check the note before retrying, because a host error may occur after the edit was applied. Previews cannot write through an editor that has switched to Reading view.

### Ordinary GFM tables

Obsidian's native table UI remains the default. With **Enable this plugin for ordinary Markdown tables** enabled, ordinary GFM uses the same rendering and editing controls as structural tables while its source stays standard GFM. Turning the setting off restores the native UI immediately.

<!-- section: reading-view -->
## Reading view

Render with `thead`, `tbody`, `th`, `td`, `rowspan`, `colspan`, and suitable `scope` values. Continue to use Obsidian Markdown rendering inside cells.

<!-- section: commands -->
## Commands

**Insert structural table** inserts a working template at a single cursor on an empty line in an open Markdown note. If the cursor is inside a protected block or the insertion would change a neighboring table, choose another empty line outside that block or table. One Undo removes the inserted table and preserves edits made before the command.

Insert template, format, merge left, merge up, split, validate, copy HTML/GFM/TSV/CSV, preview and flatten to plain GFM, migrate a Sheets Extended separator, and migrate legacy Structural Tables Base properties are available in the command palette. Formatting and flattening to GFM first show a scrollable, selectable result preview and reparse the unchanged source table when the user confirms; neither changes source before confirmation. A merge from a non-empty cell explains the refusal and preserves source.

Plain GFM has one top header row. Its conversion preview offers keep-orientation and transpose, recommending transpose only for row-header-only input. The result pane renders the actual final GFM and can switch to its selectable source. If host rendering fails, the dialog shows the source and disables the empty rendered pane. A successful render after an orientation change makes it available again. While Copy checks the source and writes to the clipboard, its button keeps keyboard focus and will not run again. Copy uses that exact candidate; editor replacement commits it once with isolated Undo and complete source/file/view revalidation. Reading previews can only copy. Changes to merged cells, header levels, row-header roles, empty compatibility headers and alignment are listed before replacement. Hidden overflow permits an explicitly explained visible-cell copy but disables replacement.

### Whole-table transposition

The context menu keeps row actions next to column actions (including column alignment), followed by a separate "Transpose whole table (swap rows and columns)" group before whole-table copy/export. The action always targets the complete logical table, not the selected range. The command palette and the native ordinary-GFM table menu expose the same behavior. Active cell drafts block transposition; no edit may be silently committed or lost. Row-header syntax remains the existing `||` delimiter, without a special marker column.

Transposition preserves content and valid merged-cell topology, swaps column-header row counts with row-header column counts and swaps horizontal/vertical spans. It replaces source in a single undoable transaction isolated from surrounding typing, restoring original source and focus coordinate on undo. Uniform column alignment is preserved across new columns. Mixed alignments require explicit confirmation to reset the new columns to default. Ordinary GFM that becomes Structural Tables' `||` syntax also requires compatibility confirmation, including when alignment is uniform; transposition without either warning proceeds directly. Unsupported results such as an all-column-header table becoming all-row-header columns, invalid tables, and hidden overflow must not write. A menu or modal may clear transient visual grid selection. Revalidate the editor/view, file/path, exact target table and active draft after confirmation; reject stale targets.

Before committing, reparse the complete note to ensure the transpose preserves the intended table's boundaries and transposed cell relationships. If adjacent pipe-separated text would join the result, preserve the note and ask the user to add blank lines around the table. A confirmation captured in one document cannot write after its editor moves to another window.

Markdown-to-HTML and HTML-to-Markdown are separate commands from clipboard HTML copy and portable plain-GFM flattening. A complete standalone source range is required; the first direction reuses semantic HTML export and the second reuses HTML cell/span import. Preview the actual replacement source. Refuse unsafe Markdown inline semantics, unsupported HTML children, malformed markup and boundary changes. Style/attribute loss requires a separate acknowledgement control; confirmation rechecks the original note, editor/file lifetime and pending drafts, then issues one history entry. HTML output is not owned by the live Structural Tables grid.

<!-- section: interchange -->
## Paste and interchange

In the note editor's HTML-import route, a verifiable multi-column table is converted structurally when Keep merged cells when pasting tables is enabled.

Whole-table import checks the complete candidate note before replacing the selection. The new table must own exactly its intended source range without absorbing adjacent pipe prose or changing tables and hidden cells outside the selection. An unsafe boundary blocks the paste and preserves the selection and source; leave blank lines around the target before retrying. Complete plain-text fallback retains its exact bytes and must not absorb unselected prose through adjacent syntax either.

A single otherwise-safe table that is either completely empty or contains only text semantics the importer cannot preserve faithfully (for example, superscripts, text in a disclosure widget, section boundaries, ruby annotations, preformatted text, ordered and unordered lists with markers (including lists around the table), or terms and descriptions in a description list) uses the complete non-empty plain-text clipboard alternative verbatim when available; no TSV, Markdown, or TeX equivalence is inferred. If that known-lossy payload has no plain-text alternative, the paste is blocked and the current selection is kept. The same boundary protects CSS-derived block boundaries, text case, visibility and preserved whitespace; a payload containing stylesheets does not guess visible text outside its original page. Explicit HTML-to-Markdown conversion refuses these text semantics instead of treating acknowledgement of style loss as permission to change content.

Mixed-content, multi-table, image, HTML `embed`, attachment, link, MathML/SVG, rich semantics on or around the table, clipboard files, and non-text clipboard MIME payloads remain native paste rather than being downgraded to plain text.

Horizontal rules, line breaks, empty list items and nonbreaking spaces beside the table also count as mixed content, even without ordinary text. Apply this rule consistently to unwrapped tables and all ancestors, including `div`, lists, `main` and `section`; clipboard fragment comments, formatting whitespace and separately checked stylesheet metadata do not count as surrounding prose.

Ordinary `div`/`span` wrappers and additional `text/*` MIME representations do not by themselves disable the narrow plain-text fallback.

A thead or consecutive th rows become column headers, consecutive leftmost th columns in the body become row headers, and rowspan/colspan become canonical `^`/`<` markers.

For HTML tables eligible for structural conversion, both note-editor paste and explicit HTML-to-Markdown conversion allow at most 10,000 cells in the expanded rectangular grid (including merged and padded cells) and 1,000,000 UTF-16 code units in the generated, aligned Markdown. The shared importer checks positive safe-integer spans and bounds each expansion before allocating it; column padding is budgeted before formatting. An import that exceeds either budget is refused in full, including an otherwise-empty safe table, without truncation or an automatic plain-text/native fallback. The note and selection are kept; use a smaller table. These limits apply to plugin conversion, not to existing Markdown tables. Unsupported rich HTML still follows the fallback rules above without entering structural expansion.

Cell content is imported as plain text, with HTML break and block boundaries normalized to canonical `<br>` visual breaks.

A selected owned-grid range has a separate bounded clipboard contract. Copy preserves raw Markdown and normalized merged-owner topology. Cut clears only after a successful clipboard write and unchanged source/path/editor/document/selection/session. Paste into a matching rectangular selection requires exactly the same merged-owner topology. Pasting into one unmerged cell instead anchors the copied rectangle there and grows the table right/down as needed, preserving existing header roles and column alignments while using defaults only for new columns. Non-empty content wholly inside the destination is deliberately replaced; existing merged owners extending outside that rectangle, unrepresentable cross-role merges, hidden overflow and invalid raw text cause a full refusal. An accepted paste changes one table in one undoable transaction and selects the pasted rectangle. Non-plugin text/HTML and stale reads never fall into the hidden source.

Menu Copy/Cut and menu Paste check platform clipboard-write and clipboard-read support independently; support for one does not imply support for the other. To paste ordinary text, enter a single cell's editor. To import an HTML table, use the note editor; **Edit table source** provides direct Markdown editing.

Clicking the destination already opens its textarea. A multi-cell plugin payload pasted into that unchanged draft still uses the cell as a grid anchor and commits once; changed drafts and composition refuse range paste until finished or cancelled. When multiple clipboard items claim a range, or the cell Paste menu finds multiple text items, the plugin keeps the current selection. Native paste and menu paste also require different custom MIME names on the same item to describe the same range and cell contents. Malformed plugin payloads never degrade into draft text. Single-cell copies and ordinary text remain text-local. HTML-only recovery also checks that the complete visible carrier is equivalent to the serialized range under normal HTML whitespace rules. Only that carrier, formatting whitespace, comments and neutral wrappers are accepted. Native browser copies may collapse ASCII whitespace in displayed cells; the original raw payload, including repeated spaces, CRLF and Markdown, is restored unchanged. NBSP and other Unicode characters remain distinct. Extra prose, images or tables, changed visible cell text, changed spans, rich content and text-altering styles refuse the range without writing or consuming the current draft. A retained HTML marker cannot authenticate later edits. The range stays selected after a rejected menu paste; copy it again, choose Paste as plain text inside a cell, or paste the complete content in the note editor.

Mobile range menus use verified text-only transport when the host rich bridge is image-only. Copy/Cut verifies the actual system text before reporting success or clearing source. The session-owned topology remains valid only while that exact clipboard text, copy identity, document/file/editor/source and selection are unchanged through asynchronous reads. It supports the same matching-rectangle or single-anchor paste policy, but never infers topology from portable GFM alone.

Whole-table HTML copy commands bypass the mobile image-only rich bridge and use their complete tab-separated text alternative on mobile or when desktop rich clipboard support is unavailable. This TSV projection converts cell-internal line breaks and tabs to spaces while retaining row separators and column tabs. Both entry points report the actual clipboard form; the plain-text notice explains that header structure and merged cells were flattened and rich formatting is unavailable. A rejected clipboard write reports failure.

Word/HTML copying, GFM preview Copy and direct GFM/TSV/CSV copy commands share the latest invocation intent in the loaded plugin instance. A preview Copy claims that intent when clicked, before asynchronous source validation. A newer copy or unload stops pending work before clipboard dispatch and suppresses obsolete success or failure notices; closing a preview also cancels its pending Copy. A write already dispatched to the system cannot be retracted. A command copies its captured invocation snapshot, so ordinary later source edits alone do not cancel that snapshot. Menus and previews retain their source-target and draft checks, and copy success is reported only after the actual clipboard write succeeds.

Range Copy also exposes portable HTML and plain Markdown. Range HTML escapes each owner's raw Markdown as text and represents spans; it does not render that Markdown as rich content. Plain Markdown makes the first copied row a header and retains structural markers where representable. It does not promise equivalent merge topology in external GFM, especially for vertical merges.

Plain GFM, TSV, and CSV whole-table output repeats merged values and joins multi-row header paths with ` / `; HTML output preserves semantic roles, spans, and break elements. Simple headers use row/column `scope`. Complex headers use document-wide unique `id`/`headers` associations for every intersecting row/column header path, including merged data and crossing header spans. Corner titles label the corresponding row-header columns rather than every data cell. Each whole-table copy uses a fresh ID namespace; no unsupported row/column group scope or application-specific markup is added.

Plain GFM output preserves displayed code-span backslashes and pipes using entity-encoded inline HTML when necessary. External HTML import has a different text boundary: text-node punctuation, Wiki-looking text, backticks, HTML-looking text and entities remain visible literal characters. Actual HTML breaks become cell-internal breaks. Real code/link or other unsupported semantic nodes use the existing complete plain-text fallback with a notice, or remain native when no safe conversion is available. Plugin-owned range payloads continue to carry their original Markdown and merge owners.

HTML conversion accepts one complete supported table only. Mixed prose, multiple tables, captions, math, images, attachments, and links that cannot be preserved are left to native note paste. In a cell editor, unsupported HTML uses the complete plain-text alternative with a notice; if none exists, the current edit remains intact. A verified empty cell can still clear the selected text. HTML copy falls back to original Markdown/LaTeX for math, images, attachments, internal or relative links, and unsupported block content such as lists or multiple paragraphs. The original cell source is kept as text in both HTML and its TSV alternative, preserving references and word boundaries without embedding arbitrary HTML. Supported inline content and explicit `<br>` breaks keep their existing portable rendering.

Safe single-line math is preserved verbatim, including fractions, superscripts, `\lvert`/`\rvert`, `\lVert`/`\rVert`, `\mid`, existing `\|` norms, and matrices using TeX `\\`. Bare pipes such as `$|x|$` and `$P(A|B)$`, actual newlines inside math, TeX comments/verbatim commands, and incomplete delimiters are refused before saving; the complete draft remains editable. Use explicit TeX commands for the intended pipe symbol, and `\$` for a literal dollar sign. Rejected edits do not navigate or append a row. Interrupted drafts can be recovered within the current plugin session; this is not persistent storage across restarts. Formatting preserves existing math source and does not guess whether an old norm was intended as an absolute value.

Desktop whole-table image export is available from the source command palette, owned table menus and native ordinary-table menus. Its modal first generates a complete theme/background snapshot, then previews the final PNG with Copy image and Save PNG to Vault actions sharing the same bytes. It excludes active cell drafts and controls, leaves Markdown untouched, and keeps a completed snapshot stable. Source or theme changes during generation require a retry. Clipboard denial leaves Vault saving available. Mobile shows a desktop-only explanation. Fixed 2× output is limited to 8192 pixels per side and 16 megapixels; resource/render failures, timeouts and interactive or note embeds produce explicit errors rather than clipped or incomplete success.

A primary mouse drag inside an editing cell remains native text selection until it enters another cell of the same table. Crossing safely commits a valid changed draft once, closes the textarea and transfers focus and commands to a rectangular grid range anchored at the starting cell. A composing, rejected or stale draft stays intact and refuses the transfer. Starting in another cell also performs this handoff before displaying a range. After crossing, the gesture stays in grid mode through release. Escape or pointer cancellation restores the pre-drag selection; a completed content commit remains separately undoable. Touch retains scrolling, native text selection and the existing tap-based range entry.

Right-clicking inside the selected grid range preserves it; clicking outside chooses that cell after safely ending an old draft. The active textarea keeps its text menu. That menu provides draft-local Undo/Redo, Cut/Copy/Paste, Select all, bold/italic, breaks, finish/cancel and a Table operations submenu. Opening the text menu or its Table operations submenu does not commit. A selected table command validates the draft and complete table together and performs one reversible write, or retains the draft without a partial write. A fresh unchanged draft with no local history uses the same committed-history handoff as keyboard Undo/Redo. Closing a menu with Escape does not cancel its draft.

Only one owned table-menu family is visible in each app document; opening another cell or table menu closes the previous family and invalidates its deferred actions. Popout documents remain independent. Right-clicking a row/column handle first completes the axis selection and safely ends any draft. A valid changed draft commits once before the axis menu opens; a later table command is a separate undoable operation. An unchanged draft ends without writing. Invalid, composing or stale drafts retain their complete text and refuse the selection and menu. After a successful handoff, range clipboard and whole-table HTML copy use the committed content. Delayed Callout menus remain bound to the same source and editor and are cancelled by a newer interaction or menu. Dismissing a menu must not steal focus from an outside control.

Whole-table copy commands and menus use the clipboard of the invoking window. HTML copy renders its cell text in that document and supplies HTML and plain text when rich clipboard support is available.

Paste as plain text inserts literal text into the active cell, replacing only its text selection, or fills one selected visible owner in grid mode. It never infers a TSV rectangle, changes merges or adds rows/columns. Real newlines stay inside the cell; tabs, pipes, backslashes, merge-looking markers, Markdown and HTML-looking text remain literal. Fragment insertion into code, math, link or HTML source is refused when literal meaning cannot be proved. Clipboard failure or a stale target changes nothing. Multi-owner ranges use the separate range-paste command; a merged owner still counts as one target.

<!-- section: base-promotion -->
## Convert to Base

Ordinary tables show **Upgrade to Base…** and structural tables show **Expand structure and upgrade to Base…**. Conversion is available only for valid tables in saved notes and requires the Bases core plugin.

### Preview

Before confirmation, show:

- target folder and record count;
- display-column to final Property-key mapping;
- generated Base source;
- how multi-row headers, merged column headers, row headers, and merged row headers will be flattened;
- blockers such as merged data cells;
- content/display differences such as `<br>` handling;
- prepared record paths and frontmatter.

If a display difference requires user judgment, confirmation remains disabled until the user explicitly accepts it. Closing the preview before confirmation creates no files. While a confirmed upgrade or migration is saving, the dialog shows its progress and locks the decision controls. A failed save restores the choices for retry.

### Properties and records

Use non-empty headers as Property keys when possible; blank headers become `column_n`. Duplicate or reserved names receive numeric suffixes. Records use the `structural-tables` list Property for membership, independent of their folder, and require no plugin-specific record ID.

Creating a Base record saves the note before opening it. If you switch panes or notes while it saves, your current note stays open. In that case, or if Obsidian cannot open the saved note, the notice gives its path for opening it from the file explorer.

The generated directory is only the initial creation location. Moving or renaming a record later must not break its Base membership.

### Writes and failures

Recheck blockers, source identity, and the editor target before writes. Replace the source table only after records and the recovery manifest are created and the original table is still unchanged.

On partial failure, keep created files and report the folder. Do not automatically delete content that a user or sync client may already have changed.

### Restore and legacy migration

Restore uses the original snapshot stored in `_promotion.json` and deliberately keeps generated record notes. Missing manifests, mismatched sources, or ownership that cannot be proven uniquely must be refused.

Restoration confirmation validates the candidate table range and neighboring ownership against the latest complete note. Pipe prose added before or after the Base must not be absorbed or hidden by restoration. An unsafe result writes nothing and leaves record notes unchanged; add blank lines around the Base before retrying.

Legacy-property migration runs only on explicit user request. Its preview lists per-file changes, retired record-ID cleanup is off by default, and writes recheck both source and plugin-owned frontmatter. Rollback restores only plugin-owned changes and preserves unrelated concurrent edits.

<!-- section: table-selection -->
## Table selection and context menus

### Row and column handles

- On pointer devices, hovering a cell reveals only its matching row and column handles.
- Handles use fixed-size decorative icons and native table-handle theme colors. Reveal, hover, selection and keyboard focus have distinct visual layers; dragging retains selection and its feedback.
- The grip and its background sit inside the hit region: a smaller visual outline does not shrink the existing button target. Icons add no focus stops and do not intercept button pointer events.
- Keyboard-focused or selected handles stay visible.
- Touch handles remain large enough to tap and must not cover preceding text.
- Handles live outside the table box and must not change table alignment.
- Clipped Callouts reserve a compact, stable editing gutter for handles; touch targets retain their larger gutter. Reading view needs no editing gutter.
- Add-row controls sit below the scroll viewport, including its horizontal scrollbar, and follow viewport resizing.
- Cells, row handles, and column handles each expose one Tab stop per group; arrow-key movement stays within the group and horizontal movement follows RTL direction.

### Selection and drag

Mouse drag creates a rectangular cell selection. Touch selects a rectangle by tapping its first and last cells. A completed touch selection must remain intact when the user long-presses inside it.

Completing a row/column selection by click, keyboard, focus, touch or context menu safely ends the active cell edit before selecting the complete merge-closed axis. This applies to both the editing cell's axis and another axis. A valid changed draft commits once and can be undone; an unchanged draft makes no write. Invalid, composing or stale drafts retain their text, focus and prior selection. A completed selection has no active textarea, places focus on its grid/handle, and owns subsequent Copy, Cut, Paste and Clear commands. Shift-click or a second touch handle extends the selection from the original anchor; keyboard movement within an already-selected axis range retains that range.

Pressing a handle starts a pending gesture and may preview its axis while retaining the draft. A held drag moves the newly selected merge-closed axis in that same gesture; a valid changed draft and reorder commit together in one undoable operation. Releasing over the handle without dragging completes selection. Escape, pointer cancellation, blur or releasing away from the handle cancels the pending selection and restores the prior draft, range and anchors without writing. Dragging any already-selected handle moves the complete selected group. Moves cannot split a merged owner or cross header/data role boundaries. Blocked targets, leaving the table or a changed source cancel safely. Keep RTL physical coordinates, touch ownership and continuous edge scrolling.

### Menu operations

Owned Live Preview menus group actions in this order: selected-cell Copy/Cut/Paste; available Merge/Split and header roles; rows; columns including column alignment; whole-table transpose; whole-table GFM preview, Word/HTML copy and PNG export; source and Base; Clear selected cells; Delete table. Whole-table outputs share a group. Row and column deletion stays last in its respective group, while Delete table has its own final group and warning styling.

Column alignment shows a check only when all selected columns have that alignment; mixed alignment has no check. Header-role actions omit setting the current number of header rows or columns, while eligible header removal remains available. Opening a menu freezes the logical selection; activation revalidates it before acting.

A rectangular multi-cell selection can merge; a single merged cell can split. Refuse a merge when cells other than the first in source order contain data, when the selection crosses roles, or when it includes only part of an existing merge.

Whole rows from the top can become column headers. Selecting the complete current column-header area can **Remove column headers** while preserving all text; this is separate from deleting rows. Whole columns from the start of source-column order can become row headers. With a complete column selected, **Stop using columns as row headers** removes all row-header roles while preserving every cell's content.

Ordinary GFM keeps Obsidian's native menus and handles while takeover is disabled; the plugin contributes its applicable items. Reading View keeps brief GFM preview/copy and whole-table PNG entries.

<!-- section: diagnostics -->
## Diagnostics

Invalid structures get a red edge and a readable reason. Reading view keeps its original table, and the editor never conceals invalid source.

<!-- section: settings -->
## Settings

Use native Obsidian controls with **General**, **Views**, and **Appearance** tabs. A failed save remains visible with a **Retry** action. If a future incompatible schema is detected, keep navigation available but disable controls that could overwrite those settings.

When tabs extend beyond the settings bar, a theme-accent chevron appears at each edge with hidden tabs. Clicking it scrolls the bar without changing the selected page. The controls disappear when all tabs fit and have 44 px targets on touch screens.

### General

- language: Follow Obsidian, English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch, Français, Español, Português (Brasil), Русский, Tiếng Việt, العربية;
- HTML-table paste conversion;
- Delete key behavior. Clear contents only by default. Optionally remove the table on full selection, or also remove complete rows and columns. Partial selections still clear contents. Use the same checks and undo as menu deletion. Ignore repeated keydown for structural removal. Cut and menu actions are independent of this setting.
- warnings about overlapping table-plugin syntax.

Resolve automatic language from Obsidian's language ID, distinguishing Simplified and Traditional Chinese; unsupported host languages use English. Keep saved `auto`, `en`, and `zh-CN` values compatible. Show native language names. Arabic plugin settings and dialogs use RTL while other supported plugin languages use LTR, independently of note direction. Isolate paths, numbers, and code inside translated RTL messages; keep source previews in source order.

Tables inherit the note's direction. The first source columns are the row headers on the leading side: left in LTR, right in RTL. UI language and individual cell contents never reorder columns or reinterpret `<`, `^`, or `||`. Physical left/right menu actions and grid arrows follow the table's direction; explicit left/right alignment remains physical. Draft arrows stay native when bidirectional text makes visual edges uncertain; Tab and Shift+Tab still move between cells.

### Views

- Reading view;
- Live Preview;
- invalid-structure diagnostics;
- default-off **Enable this plugin for ordinary Markdown tables**.

The takeover description must make clear that source remains standard GFM, disabling the option restores native tables, and other table plugins may conflict.

### Appearance

Fresh installs follow the theme. Style, layout, and density are independent:

- **Follow theme** leaves borders, header fill, and typography to the active Obsidian theme. The theme's top outer border also applies to tables without column headers, including row-header-only tables;
- **Grid** gives column, row, and corner headers one restrained header treatment, with a slightly thicker single rule below the complete column-header area and along the row-header divider declared by `||`. Both declared boundaries remain visible in header-only tables. These rules follow merged-cell edges; tables without headers keep a uniform grid;
- **Three-line table** draws top/bottom rules and one rule below the complete column-header area, without a row-header fill or vertical divider;
- headerless Three-line tables naturally keep only top and bottom rules;
- explicit column alignment overrides the default row-header alignment.

Group style and zebra controls under **Style and shading**, and layout/density under **Layout and spacing**. A non-editable merged sample below reflects all four controls immediately, using the real table renderer. Explain that the sample does not read or edit notes, while settings are saved and apply throughout the Vault.

Layout changes table position and width only. Appearance settings never rewrite Markdown.

## Settings tutorial display

The Word export walkthrough is a low-emphasis native disclosure, closed on first opening and remembered only while the settings tab remains open; hiding the settings clears it. The card has a subtle accent tint and a neutral border. Its full-width summary contains the title and an accent-colored chevron. When expanded, a thin line in the same color runs along the reading edge of the instructions and their link. The inset narrows with the settings pane. A short warning about ordinary conversions and extended table syntax stays above the disclosure. Separate entries cover export to Word, conversion back to Markdown and supported platforms, followed by the DocWen Assistant link. Conflict alerts, ordinary-table takeover controls, visual diagnostics and real-time appearance preview remain visible and fully operative. No extra settings key or document write occurs when the tutorial toggles.

Settings fields use the visible row name and help text as their accessible name and description. Each toggle has one keyboard stop and reports its current value, including after a settings refresh.
