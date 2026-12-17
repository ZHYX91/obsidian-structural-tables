# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

Structural Tables 让 Obsidian 中的 Markdown 表格支持合并单元格、多行列标题、行标题，以及无列标题表格。笔记仍是 Markdown；只查看表格不会改写源码。

在实时预览中可以直接修改单元格、调整行列；阅读视图只显示表格。表格可以留在引用、Callout 和列表中；转换为 Obsidian Base 前，需先移出这些容器。

[安装](#st-installation) · [用法](#st-usage)

格式细节与转换示例 · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## 快速上手

1. 把光标放在笔记的空白行，不要选中文字。打开命令面板，运行**插入结构表格**，插入一张示例表格。
2. 在实时预览中把光标移出表格，或切换到阅读视图，就能看到合并单元格的效果。
3. 在实时预览中，桌面上单击单元格，触屏上轻点两下。输入内容后按 Enter 保存，按 Escape 取消。

## 界面截图

### 阅读视图中的三线表

多行列标题可以给列分组，合并的行标题可以避免重复写同一分类。三线表会显示分组线，但不会为每个单元格画完整边框。

![阅读视图中的三线表，包含分组列标题和按地区合并的行标题](../assets/structural-tables-reading-view-en.png)

### 实时预览

在实时预览中直接编辑单元格，合并表头始终保持可见。这里为同一张表选用了网格样式；桌面端单击单元格、触屏上双击单元格即可原位编辑。

![在实时预览中编辑营收单元格，网格表保留合并表头](../assets/structural-tables-live-preview-en.png)

### 外观设置

独立选择“跟随主题”“网格表”或“三线表”，并按需调整表格宽度、对齐方式和表格密度。“常规”“视图”和“外观”三个页签让设置保持清晰。

![外观设置中的三线表样式、布局、表格密度和隔行底色选项](../assets/structural-tables-settings-en.png)

外观设置图来自实际设置和表格组件的浏览器样例，不是真实 Obsidian 宿主截图。

<!-- section: features -->
## 功能

- 用 `<` 合并源码顺序中的前一列、用 `^` 向上合并；用 `||` 标记行标题列，也支持多行列标题和无列标题表格。
- 在阅读视图和实时预览中显示同一套表格结构，引用、Callout 和列表中的表格也适用。
- 在实时预览中直接编辑单元格，通过表格控件增删、移动、对齐、合并或拆分行列。
- 转置整张表格，同时调整标题和合并结构；涉及列对齐或 Markdown 语法变化时会先确认。
- 粘贴浏览器、Excel 和 Google Sheets 中受支持的 HTML 表格，保留跨行、跨列关系。
- 预览并将 Markdown 表格转换为 HTML，也可以将独立的 HTML 表格转换回 Markdown；不支持的内容和会丢失的样式会明确提示。
- 复制或剪切单元格选区，粘贴兼容的选区，也可以将整表复制为 HTML、普通 GFM、TSV 或 CSV。
- 在桌面端预览完整 PNG，并复制图片或保存为 Vault 附件。
- 可选用 Structural Tables 编辑普通 GFM 表格；切回 Obsidian 原生界面不会修改 Markdown。
- 预览生成的记录和属性映射后，把表格转换为 Obsidian Base；移动记录笔记不会破坏 Base 关联。
- 保护隐藏和未选中的源码：可能丢失内容的修改会被拒绝，明确的清空或删除仍可执行。

<!-- section: requirements-and-compatibility -->
## 要求与兼容性

Structural Tables 要求 Obsidian 1.12.7 或更高版本，支持桌面版 Obsidian 和 Android。将表格转换为 Base 还需要启用 Obsidian 核心插件 Bases。

在 Structural Table 中，严格匹配的 `<`、`^` 和分隔行里的 `||` 有特殊含义。如果检测到其他已启用的表格插件也使用这些记号，Structural Tables 会提示一次可能的冲突。

关于 Advanced Tables、FakeLink 和基于 Markdown 渲染器的图片导出工具，请参阅[兼容性说明](../compatibility.zh-CN.md)，其中包括源码编辑方式、第三方排序风险和 Obsidian 1.13.7 的独立窗口问题。

其他 Markdown 编辑器可能无法正确显示无列标题的表格或行标题。若要保留布局，可以把表格复制为 HTML。

### 关于表格兼容性的说明与致歉

<details>
<summary>展开作者说明</summary>

*2026-10-31*

与 [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.zh-CN.md) 一样，Structural Tables 最初也是我为了方便自己在 Obsidian 中处理论文相关的小众需求而设计的小工具。由于我实际用到的 LaTeX 功能很少，所以希望通过少量 Markdown 语法扩展来代替其中一部分。早期设计主要围绕我自己的使用场景，没有充分考虑其他用户的需求，以及笔记在其他 Markdown 编辑器中的兼容性。

原有的无列表头、行表头等扩展写法不符合 GFM 的表格结构要求，导致部分 Markdown 编辑器无法正确识别或渲染这些表格。这是我在设计时考虑不周造成的。对于因此给大家带来的阅读、分享和迁移上的不便，我很抱歉。

为改善这一问题，插件新增了 Markdown 与 HTML 表格之间的双向转换功能。你可以将使用扩展语法的 Markdown 表格转换为 HTML，保留复杂表头和合并单元格；也可以将受支持的 HTML 表格转换回 Markdown。能够使用标准 GFM 表达的结构会尽量使用标准语法，只有必要时才使用 Structural Tables 原有的扩展写法。转换前可以预览结果，检查可能发生的内容或格式变化。

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## 安装

可从 Obsidian 第三方插件目录安装 Structural Tables：打开**设置 → 第三方插件 → 浏览**，搜索 **Structural Tables**，点击**安装**，然后启用插件。

如需手动安装，请从[最新版本](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest)下载 `structural-tables-<version>.zip`，解压到 `Vault/.obsidian/plugins/`。压缩包包含 `structural-tables/` 目录及其中的 `main.js`、`manifest.json` 和 `styles.css`。重新加载 Obsidian，再在第三方插件中启用 Structural Tables。

**手动升级：** 在现有插件文件夹中，仅用同一版本的 `main.js`、`manifest.json` 和 `styles.css` 替换对应文件。保留 `data.json`，以保留设置。

<a id="st-usage"></a>

<!-- section: usage -->
## 用法

### 按需求选择操作

- **直接修改笔记里的表格**：使用实时预览；阅读视图只负责显示。
- **发给 Word 或其他应用**：复制整表 HTML；桌面端也可以导出 PNG。
- **需要普通 Markdown 表格**：先查看 GFM 转换预览，再选择复制或替换。合并与多层表头会展开。
- **需要 Obsidian Base**：先保存笔记，将嵌套表格移到顶层，再检查转换预览。

通过 **+** 控件、行列把手和右键菜单调整表格结构。导入受支持的 HTML 表格时，应粘贴到笔记的 Markdown 编辑器。阅读视图不能直接编辑。

表格显示异常时，可以从命令面板运行**检查当前笔记中的结构表格**。它只报告语法问题，不会修改 Markdown。

### 高级编辑与安全删除

Enter 保存并移到下一行，在末行会新增一行；Tab 移到下一个可见单元格。Cmd/Ctrl+B、Cmd/Ctrl+I 可设置粗体和斜体；保存前，撤销只影响正在编辑的内容。按住 Alt 单击链接文字可以直接编辑它。

用 Shift+方向键选择单元格。默认情况下，按 Delete 或 Backspace 只清空内容，保留行列、表头和合并关系。要删除行、列或整张表格，使用右键菜单中对应的删除项。一次撤销即可还原。在**常规 → 删除键行为**中，可改为全选时删除整张表格，或同时允许删除选中的整行、整列。

点击行或列把手即可选中，按住 Shift 点击另一个把手可扩大选区。拖动已选把手可以移动整组选区。

### 表格语法

一张结构表格可以同时使用多行列标题和行标题：

```markdown
| 地区 | 销售额 | <   |
| 季度 | Q1     | Q2  |
| ---  || ---   | --- |
| 华北 | 10     | 12  |
| ^    | 8      | 11  |
```

分隔行正上方连续的表格行会作为列标题。`||` 不会增加列数，只是把源码中位于它前面的列标记为行标题。

表格遵循笔记的文字方向。在从右向左的笔记中，源顺序中的第一列和行标题显示在右侧。切换插件语言，或只在某个单元格输入阿拉伯语，不会倒转列顺序，也不会改变 `<`、`^` 和 `||` 的含义。

分隔行也可以直接放在第一行，这样表格就没有列标题：

```markdown
| --- | --- |
| Alice | 10 |
| Bob   | 20 |
```

选中完整的列标题区域后选择**取消列标题**，文字会保留，只是这些行改为普通数据。以后也可以重新选中表格顶部的连续行，把它们设为列标题。

合并标记必须形成一个完整矩形，并且不能跨越标题区和数据区。若要在单元格中显示字面量 `<` 或 `^`，请写成 `\<` 或 `\^`。

### 转置表格

先保存或取消单元格编辑，再选**转置整张表格（行列互换）**。整张表格都会转置，表头与合并单元格也会跟着交换方向。如果需要调整列对齐或 Markdown 写法，先检查确认提示。一次撤销即可还原。如果旁边的文字妨碍转置，在表格前后各加一个空行后重试。

### 编辑、换行和公式

Shift+Enter 可在单元格内换行，源码写成 `<br>`。公式中单独的竖线可能被 Markdown 当成分列符，因此插件会保留草稿并暂停保存。简单的绝对值和条件概率公式，可以在单元格菜单中选择相应的 TeX 写法。

### 普通 GFM 表格

普通 Markdown 表格默认使用 Obsidian 自带的编辑器。开启**对普通 Markdown 表格启用本插件**后才能使用本插件的控件。如果某行比表头多出几格，多出的文字会被隐藏，插件会暂停编辑。选**编辑表格源码**，补上缺少的表头列，或把文字移到可见的列中。

### 粘贴和复制

#### 导入 HTML 表格

开启**粘贴表格时保留合并单元格**后，把表格粘贴到笔记的 Markdown 编辑器里，可以保留受支持的合并单元格和换行。如果无法保留格式，插件可能改用纯文本，或交回 Obsidian 处理。如果无法安全粘贴，原选区会保留。

#### 复制或剪切单元格选区

使用**复制所选单元格**或**剪切所选单元格**。粘贴时，可选择合并方式相同的区域，或只选一个未合并的单元格作为起点。从一格开始时，表格可按需要扩展。如果有合并单元格跨出目标范围，就会停止粘贴。剪切只在复制成功后清空原内容。一次撤销即可还原粘贴。

移动端只在本次使用期间记住复制的合并方式；更换剪贴板内容、重启插件或 Obsidian 后就无法沿用。要粘贴其他应用的普通文字，先进入单元格编辑；要导入 HTML 表格，粘贴到笔记的 Markdown 编辑器中。

#### 复制整张表格

要粘贴到 Word，在表格菜单选择**复制整张表格用于 Word / HTML**，或运行**将当前表格复制为 HTML**。要粘贴到电子表格，可选 TSV 或 CSV。移动端或不支持富文本剪贴板时，HTML 复制会改用制表符分隔的文本，无法保留合并关系和格式。

### 转换为普通 Markdown（GFM）

选择**转换为普通 GFM 表格…**，先看其他 Markdown 编辑器能显示什么效果。GFM 只能有一行表头，不能合并单元格。预览会把合并格的值重复填入覆盖区域，再把多层表头合成一行。若表头原来位于侧边，可以试试交换行和列，让这些标题排到顶部。

要保留原表，选**复制预览中的 Markdown**，把结果用在别处。在编辑视图中，选**替换表格**才会改动笔记，一次撤销即可恢复。阅读视图可复制。如果直接使用推荐方向，运行**将当前表格复制为普通 GFM**即可。

### 在 Markdown 和 HTML 表格之间转换

把光标放进 Markdown 表格，运行**将当前 Markdown 表格转换为 HTML…**。要转回来，把光标放在独立、完整的 `<table>…</table>` 源码块内，运行**将当前 HTML 表格转换为 Markdown…**。检查预览后再替换，一次撤销即可恢复。HTML 需要在源码模式编辑；转回 Markdown 后可继续在单元格里编辑。

转换支持文本、部分换行、表头和合并。遇到无法保留的内容，例如 Markdown 链接或单元格中的复杂 HTML，插件会停止转换。如果颜色、宽度等 HTML 样式会丢失，预览会要求确认。

### 导出表格图片

在桌面端先保存或取消正在编辑的单元格，再从表格菜单选择**导出整张表格为图片…**。检查 PNG 预览后选**复制图片**或**保存 PNG 到 Vault**。保存会新建附件，不会往笔记里插入链接。导出使用当前主题和已加载的本地图片，单边上限为 8192 像素，总面积上限为 1600 万像素。无法完整导出时不会生成残缺的图片。移动端可使用文本复制命令。

### 转换为 Base

先保存笔记，把表格移出列表、引用或 Callout，并拆分数据区的合并单元格。预览会显示记录笔记的创建位置，以及各表头对应的属性。以后移动这些笔记，不会让它们离开原来的 Base。

把光标放在 Base 区块内，运行**为当前 Base 新建记录**可添加空白记录。**从当前 Base 恢复原表格**会从 `_promotion.json` 恢复转换前的表格，保留生成的笔记。如果转换中途停止，按提示查看已创建文件所在的文件夹。

### 恢复被中断的编辑

单元格修改被拒绝时，编辑框会尽量保持打开。如果外部修改或视图重建打断了尚未保存的草稿，Structural Tables 会在当前会话中保留一份恢复副本。使用**恢复中断的单元格草稿**可以重新打开恢复窗口。Obsidian 或插件重启后这些副本会消失，因此重要内容应先复制出来。

<!-- section: settings -->
## 设置

设置页分为**常规**、**视图**和**外观**三个页签。

界面语言可设为**跟随 Obsidian**，也可以手动选择 12 种语言：English、简体中文、繁體中文、日本語、한국어、Deutsch、Français、Español、Português (Brasil)、Русский、Tiếng Việt、العربية。如果 Obsidian 的语言尚未得到支持，自动模式会显示英文。切换插件界面语言不会翻译笔记，也不会改变表格的列顺序。

- **常规**：使用指南、报告问题、语言、粘贴表格时保留合并单元格、删除键行为和插件冲突提示。
- **视图**：阅读视图、实时预览、诊断，以及默认关闭的**对普通 Markdown 表格启用本插件**。
- **外观**：跟随主题、网格表或三线表；表格宽度和位置；舒适或紧凑间距；可选的隔行底色。

希望表格沿用主题的边框和表头颜色，选**跟随主题**；需要单元格边框，选**网格表**；只想保留表格上下边线和列表头下方的横线，选**三线表**。

调整设置时可以直接看示例表格。设置会自动保存，应用到整个仓库中显示的表格。

外观设置只影响显示，不会修改 Markdown。

**导出 Word 文档：** 本插件用扩展 Markdown 语法保存合并单元格和复杂表头。需要转换 DOCX 时，可以使用 [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.zh-CN.md) 搭配另行安装的本机 DocWen，并在 **DocWen → 设置 → 解析 Markdown**中开启 **Structural Tables 输入扩展**；如果还需要从 Word 转回结构化 Markdown，则在 **设置 → 生成 Markdown**开启相应的输出扩展。这项可选的 Assistant 工作流支持 Windows 和 Linux，不支持 macOS 或移动端。

<!-- section: limitations -->
## 局限

Structural Tables 不是电子表格计算引擎，不会计算公式。它也不支持每个单元格单独设置样式、表格标题和编号、单元格内的块级 Markdown，或真正的多行 Markdown 单元格。

导入 HTML 时，单元格内容会转换为纯文本和受支持的 `<br>` 视觉换行，不会把复杂富文本自动翻译成 Markdown。转换为 Base 时，表格布局会变成普通属性：多行列标题用 ` / ` 连接，行标题变成普通属性，合并的行标题值会写入它覆盖的各条记录。数据区存在合并单元格时，必须先拆分后才能转换。

从 Base 恢复表格需要生成的 `_promotion.json` 仍位于 Base 代码块记录的路径。

<!-- section: privacy-and-security -->
## 隐私与安全

Structural Tables 在本地处理表格，不上传内容，也不收集分析数据。单元格内容仍由 Obsidian 渲染，因此笔记中的远程图片或嵌入内容会继续遵循 Obsidian 自己的网络行为。图片导出可能读取当前主题的字体或装饰资源，并将其嵌入本地 PNG；离线导出需要这些资源在本地可用。

仅仅查看表格不会修改 Markdown。编辑和菜单命令都需要用户主动触发，并会在替换源码前检查结果。转换为 Base 只会创建预览中列出的本地文件；如果中途失败，已经创建的文件会保留下来供检查，而不会自动删除。

<!-- section: development -->
## 开发

使用 Node.js `24.19.0` 和 npm `11.17.0`，并通过 `npm ci` 安装锁定的依赖。

[开发文档目录](../README.md) · [贡献指南](../../CONTRIBUTING.md) · [变更记录](../../CHANGELOG.md) · [安全策略](../../SECURITY.md)

<!-- section: support -->
## 支持

- [Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a)：使用和配置问题。
- [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas)：尚待讨论的功能与工作流想法。
- [Show and tell](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/show-and-tell)：技巧、工作流和参考实现。
- 可复现缺陷和明确的功能建议请使用 [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose)，并提供 Obsidian 版本、编辑模式、主题、相关表格 Markdown、预期结果和实际结果；
- 安全漏洞只能通过 GitHub 的[私人漏洞报告](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)提交。

不要在公开页面发布真实的 Vault 路径、笔记内容、凭据或个人信息。

<!-- section: license -->
## 许可证

[MIT](../../LICENSE) © ZhengYX
