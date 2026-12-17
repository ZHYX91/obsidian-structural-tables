# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

讓 Markdown 表格支援合併儲存格、多層欄標題、列標題，以及沒有欄標題的表格。開啟或閱讀表格不會改寫筆記的 Markdown。

這份指南介紹最常用的操作與限制；完整的編輯細節見 [English](../../README.md) 或[简体中文](README.zh-CN.md)。

[安裝](#st-installation) · [使用方式](#st-usage)

格式細節與轉換範例 · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## 快速上手

1. 將游標放在筆記的空白行，不要選取文字。開啟命令面板，執行**插入結構化表格**，插入一張範例表格。
2. 在即時預覽中將游標移到表格外，或切換至閱讀模式，即可看到合併的儲存格。
3. 在即時預覽中，桌面版點一下儲存格，觸控螢幕點兩下。輸入內容後按 Enter 儲存，按 Escape 取消。

## 畫面預覽

### 閱讀模式：三線表

多層標題與跨列合併會依表格結構顯示，三線表不會為每個儲存格繪製完整框線。

![閱讀模式：具有合併儲存格的三線表](../assets/structural-tables-reading-view-en.png)

### 即時預覽編輯

在桌面版點一下儲存格，或在觸控裝置點兩下，即可直接修改內容。

![即時預覽：編輯表格中的儲存格](../assets/structural-tables-live-preview-en.png)

### 外觀設定

![Structural Tables 外觀設定](../assets/structural-tables-settings-en.png)

外觀設定圖使用實際設定與表格元件在瀏覽器中呈現，不是 Obsidian 宿主的擷取畫面。

<!-- section: features -->
## 功能

- 可預覽並雙向轉換 Markdown 與 HTML 表格；不支援的內容和可能遺失的樣式會明確提示。

- 使用 `<` 與來源順序的前一欄合併，使用 `^` 與上方儲存格合併。
- 在分隔列使用相鄰的 `||` 標示列標題所在的欄；也支援多層欄標題。
- 閱讀模式與即時預覽顯示相同的合併結構。
- 可以移動、插入、刪除列與欄，或將整張表格轉置。
- 複製成 HTML、一般 GFM、TSV 或 CSV；桌面版可將整張表格匯出為 PNG。
- 從瀏覽器或試算表貼上受支援的 HTML 表格。
- 預覽之後可將表格轉為 Obsidian Base，每個資料列建立一篇筆記。
- 有損失未選取內容的風險時會拒絕寫入，除非使用者明確選擇清空或刪除。

<!-- section: requirements-and-compatibility -->
## 需求與相容性

需要 Obsidian 1.12.7 或更新版本。支援桌面版與 Android。轉換為 Base 須啟用 Obsidian 內建的 Bases 外掛。

`<`、`^` 和 `||` 是本外掛的特殊語法，其他 Markdown 編輯器可能無法正確顯示合併結構。與 Advanced Tables 等外掛一起使用時，請先選擇「編輯表格原始碼」，並在外部排序後檢查內容。

### 關於表格相容性的說明與致歉

<details>
<summary>展開作者說明</summary>

*2026-10-31*

和 [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.zh-TW.md) 一樣，Structural Tables 起初也是我為了在 Obsidian 處理論文相關的小眾需求而做的小工具。我實際用到的 LaTeX 功能不多，便想透過少量 Markdown 語法擴充來代替其中一部分。早期主要按照自己的使用方式設計，沒有充分考慮其他使用者的需求，以及筆記在其他 Markdown 編輯器中的相容性。

原本沒有欄標題、列標題等擴充寫法不符合 GFM 的表格結構，導致部分 Markdown 編輯器無法正確辨識或顯示。這是我設計時考慮不周。對於閱讀、分享或搬移筆記時造成的不便，我很抱歉。

為改善這個問題，外掛新增 Markdown 與 HTML 表格的雙向轉換。擴充 Markdown 表格可以轉成 HTML，保留複雜表頭與合併儲存格；支援的 HTML 表格也能轉回 Markdown。能使用標準 GFM 表達時就不使用額外語法，必要時才使用原有的擴充標記。取代前可以檢查預覽與可能的內容或格式差異。

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## 安裝

在 Obsidian「設定 → 第三方外掛程式 → 瀏覽」搜尋 Structural Tables，安裝並啟用。

手動安裝可下載 `structural-tables-<version>.zip`，解壓到 `Vault/.obsidian/plugins/`，重新啟動 Obsidian 後啟用外掛。

[GitHub Releases](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest).

**手動升級：** 在現有外掛資料夾中，僅以同一版本的 `main.js`、`manifest.json` 和 `styles.css` 替換對應檔案。保留 `data.json`，以保留設定。

<a id="st-usage"></a>

<!-- section: usage -->
## 使用方式

```markdown
| 地區 | 銷售額 | < |
| 季度 | Q1 | Q2 |
| --- || --- | --- |
| 北部 | 10 | 12 |
| ^ | 8 | 11 |
```

`<` 代表向來源前一欄合併，`^` 代表向上合併；分隔列中的 `||` 標示列標題邊界。它不會新增一欄。

表格顯示不如預期時，可以執行**驗證目前筆記中的結構化表格**。這個指令只報告語法問題，不會改動 Markdown。

即時預覽中點選儲存格可編輯。Enter 儲存並移動，Shift+Enter 插入換行，Escape 取消；在表格控制柄上拖曳可移動列或欄。

結束儲存格編輯後，按住 Shift 並使用方向鍵擴大選取範圍。預設情況下，`Delete` 或 `Backspace` 只會清除選取儲存格的內容，仍保留列、欄、表頭和合併狀態。要移除整列、整欄或整張表，請用右鍵選單中的刪除動作。復原一次即可還原這次變更。

**刪除鍵行為** — 僅清空內容 · 全選時刪除表格 · 刪除選取的整列、整欄或整張表格

即使只選取部分儲存格，「**轉置整張表格（互換列與欄）**」仍會交換整張表的列與欄。若欄位對齊或 Markdown 語法必須變更，請先檢查確認提示。復原一次可回到原表。

### 一般 Markdown 表格

一般 GFM 表格預設使用 Obsidian 原生編輯介面。開啟「對一般 Markdown 表格啟用此外掛」後才能用本外掛的表格控制項；關閉時不會修改原始 Markdown。若某行有超出表頭欄數的隱藏儲存格，請先用「編輯表格原始碼」整理內容，外掛不會猜測要丟棄哪一格。

### 公式與換行

儲存格可使用 Shift+Enter 加入視覺換行，寫回時使用受支援的 `<br>`。公式中的未轉義 `|` 可能與表格分隔符混淆，外掛會保留草稿並拒絕不安全的儲存。可依公式含義改用 TeX 的 `\lvert`、`\rvert` 或 `\mid`。

### 貼上與複製

貼上已複製或剪下的儲存格時，可以選取合併方式相同的範圍，也可以只選一個未合併的儲存格作為起點。後者會視需要擴大表格；跨出目標範圍的合併儲存格會阻止貼上。成功貼上後可一次復原。行動裝置只在本次使用期間記住合併方式，更換剪貼簿內容或重新啟動後就無法沿用。

HTML 貼上只在能安全保留儲存格結構時轉換成 Markdown。遇到無法保留的格式時，可能改用剪貼簿中的完整純文字，或交回 Obsidian 原生貼上；純文字不保證保留合併與格式。將結構表格複製成一般 GFM 後，請在目標編輯器預覽，因為 GFM 無法表示所有跨列與跨欄合併。

### 轉換為一般 GFM

在表格上按右鍵，選擇「轉換為一般 GFM 表格…」；也可以在編輯器中將游標放入表格，再執行轉換為一般 GFM 的命令。

GFM 只有一列表頭，也無法保留合併儲存格。預覽時，合併格的值會重複填入，多層表頭會合成一列。若表頭在側邊，可試著交換列與欄，讓標題排到頂端。

複製預覽結果可保留原表。在編輯模式選擇取代表格才會改動筆記，可一次復原。閱讀模式只能複製。

### 圖片、Base 與還原

桌面版可以預覽、複製或儲存完整表格 PNG。未儲存的儲存格文字不會包含在圖片內；手機不支援圖片匯出。

轉換前先儲存筆記，把表格移出引用或清單。標題會轉為屬性；若資料區有合併儲存格，請先拆分。還原表格會保留已建立的記錄筆記。 轉換後，把游標放在 Base 區塊內，執行**為目前的 Base 建立記錄**，即可新增空白記錄。

PNG 匯出上限為單邊 8192 像素或 1600 萬像素；如果完整內容無法擷取，會停止而不是產生裁切圖片。Base 轉換會建立資料筆記與 `_promotion.json` 還原清單；「還原表格」只還原轉換前的表格，不會合併後續 Base 編輯，也不會刪除已建立的資料筆記。

### 在 Markdown 與 HTML 表格之間轉換

把游標放在 Markdown 表格內執行 **將目前 Markdown 表格轉換為 HTML…**。要轉換回來，請在 Markdown 源碼編輯器中把游標放進獨立、完整的 `<table>…</table>` 區塊，再執行 **將目前 HTML 表格轉換為 Markdown…**。兩個方向都會先預覽，確認後才以一次可復原的編輯取代來源。

能以普通 GFM 表達的結構就使用 GFM，否則沿用 `<`、`^`、`||`。不支援的連結、公式、複雜富文字會被拒絕；HTML 顏色、寬度等屬性會遺失時必須明確確認。轉換後的 HTML 不會變成外掛的可視化編輯表格；要編輯結構可先轉回 Markdown。

重新啟動外掛或 Obsidian 會清除草稿。編輯被中斷時，可先執行 **復原中斷的儲存格草稿** 複製要保留的內容。

<!-- section: settings -->
## 設定

「一般」：語言、HTML 貼上與外掛衝突提醒。「檢視」：閱讀模式、即時預覽、格式問題提示，以及是否接管一般 GFM 表格。「外觀」：表格樣式、寬度、間距和交錯列底色。

可選擇跟隨主題、網格表或三線表。更改外觀不會修改 Markdown。介面語言也不會改變筆記方向。

「線條與底色」和「配置與間距」分組下方有即時更新的外觀範例。範例使用固定文字，不讀取或編輯筆記；設定會套用到全庫的表格顯示並自動儲存。

合併儲存格與多列欄標題使用額外的 Markdown 語法，一般轉換工具可能無法辨識。[DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.zh-TW.md) 與另行安裝的本機 DocWen 應用程式可將支援的表格轉換至 Word。在 DocWen 設定中開啟「解析 Markdown」，啟用 Structural Tables 輸入擴充功能，再用 DocWen Assistant 將筆記匯出為 DOCX。在 DocWen 設定中開啟「產生 Markdown」，啟用 Structural Tables 輸出擴充功能，再將 DOCX 轉為 Markdown。這項搭配 DocWen Assistant 的轉換功能可在 Windows 和 Linux 電腦上使用。

<!-- section: limitations -->
## 限制

本外掛不是試算表，不會計算公式；也不支援單格獨立樣式、表格標題與編號、儲存格內的區塊級 Markdown，或單一儲存格跨多行的 Markdown 原始碼。

HTML 匯入會轉成純文字與受支援的 `<br>` 換行。一般 GFM 無法表達所有合併結構；轉為 Base 會展平表頭，資料區的合併儲存格須先拆分。

<!-- section: privacy-and-security -->
## 隱私與安全

表格處理在本機進行，不上傳筆記，也不收集分析資料。閱讀表格不會改寫 Markdown。

外部圖片、嵌入內容及字型仍會遵循 Obsidian 與主題自身的網路行為。請勿在公開 issue 張貼私人筆記或路徑。

<!-- section: development -->
## 開發

使用 Node.js `24.19.0` 與 npm `11.17.0`，並以 `npm ci` 安裝鎖定的相依套件。

[開發文件目錄](../README.md) · [貢獻指南](../../CONTRIBUTING.md) · [變更記錄](../../CHANGELOG.md) · [安全政策](../../SECURITY.md)

<!-- section: support -->
## 支援

使用方式請到 Q&A，改進建議請到 Ideas。回報問題時請提供 Obsidian 版本、主題、表格 Markdown、預期與實際結果。

[Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a) · [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas) · [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) · [私下回報安全問題](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)

安全漏洞請透過私人安全回報管道提交，避免公開敏感資訊。

<!-- section: license -->
## 授權

[MIT](../../LICENSE) © ZhengYX
