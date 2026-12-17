# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

Thêm ô gộp, nhiều hàng tiêu đề cột, tiêu đề hàng và bảng không có tiêu đề cột vào bảng Markdown. Chỉ xem bảng sẽ không viết lại nội dung Markdown của ghi chú.

Trang này hướng dẫn những thao tác thường dùng và các giới hạn cần lưu ý. Trường hợp nâng cao được giải thích trong bản [tiếng Anh](../../README.md) và [tiếng Trung giản thể](README.zh-CN.md).

[Cài đặt](#st-installation) · [Cách sử dụng](#st-usage)

Ví dụ chuyển đổi và chi tiết định dạng · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## Tạo bảng đầu tiên

1. Đặt con trỏ ở một dòng trống và không chọn văn bản. Chạy **Chèn bảng có cấu trúc** từ bảng lệnh để chèn bảng mẫu.
2. Trong chế độ xem trước trực tiếp, di chuyển con trỏ ra ngoài bảng hoặc chuyển sang chế độ đọc để xem các ô đã gộp.
3. Trong chế độ xem trước trực tiếp, nhấp vào ô trên máy tính hoặc chạm hai lần trên màn hình cảm ứng. Nhập nội dung, nhấn Enter để lưu hoặc Escape để hủy.

## Ảnh chụp màn hình

### Bảng ba đường kẻ trong chế độ đọc

Hiển thị nhóm tiêu đề và các ô đã gộp mà không vẽ khung cho mọi ô.

![Bảng ba đường kẻ với các ô gộp trong chế độ đọc](../assets/structural-tables-reading-view-en.png)

### Chỉnh sửa trong bản xem trước

Nhấp vào ô trên máy tính hoặc chạm hai lần trên màn hình cảm ứng để chỉnh sửa trực tiếp.

![Chỉnh sửa ô trong bản xem trước trực tiếp](../assets/structural-tables-live-preview-en.png)

### Cài đặt giao diện

![Cài đặt giao diện của Structural Tables](../assets/structural-tables-settings-en.png)

Ảnh cài đặt giao diện hiển thị các thành phần cài đặt và bảng thực tế trong trình duyệt thử nghiệm, không phải ảnh chụp ứng dụng Obsidian.

<!-- section: features -->
## Tính năng

- Xem trước và chuyển bảng Markdown, HTML theo cả hai chiều; thông báo nếu có nội dung hoặc kiểu dáng không thể giữ nguyên.

- Nhập `<` để gộp với cột trước đó theo thứ tự nguồn hoặc `^` để gộp với ô phía trên.
- Dùng hai dấu `||` liền nhau trong hàng phân cách để đánh dấu các cột làm tiêu đề hàng.
- Hiển thị cấu trúc gộp ô trong chế độ đọc và xem trước trực tiếp.
- Thêm, di chuyển, xóa hàng/cột hoặc hoán đổi hàng và cột của toàn bộ bảng.
- Sao chép dưới dạng HTML, GFM thông thường, TSV hoặc CSV; xuất PNG trên máy tính.
- Dán các bảng HTML được hỗ trợ từ trình duyệt và phần mềm bảng tính.
- Chuyển bảng thành Obsidian Base sau khi xem trước các bản ghi sẽ được tạo.
- Từ chối thao tác có thể làm mất dữ liệu ngoài vùng chọn, trừ khi người dùng chọn xóa một cách rõ ràng.

<!-- section: requirements-and-compatibility -->
## Yêu cầu và khả năng tương thích

Cần Obsidian 1.12.7 trở lên. Hỗ trợ máy tính và Android. Muốn chuyển bảng thành Base, hãy bật plugin lõi Bases của Obsidian.

`<`, `^` và `||` là cú pháp mở rộng nên các trình chỉnh sửa Markdown khác có thể hiển thị bảng gộp khác đi. Khi dùng Advanced Tables, chọn “Sửa mã Markdown của bảng” rồi kiểm tra lại dữ liệu sau khi sắp xếp bằng công cụ khác.

### Lưu ý và lời xin lỗi về khả năng tương thích của bảng

<details>
<summary>Đọc lời tác giả</summary>

*2026-10-31*

Cũng như [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.vi.md), Structural Tables ban đầu chỉ là công cụ nhỏ tôi làm cho nhu cầu riêng khi đọc và xử lý bài báo khoa học trong Obsidian. Tôi chỉ dùng một phần ít tính năng của LaTeX nên nghĩ rằng mở rộng Markdown một chút là đủ. Lúc đầu tôi tập trung vào cách dùng của mình mà chưa cân nhắc đầy đủ nhu cầu của người khác hay khả năng mở ghi chú trong các trình soạn thảo Markdown khác.

Cú pháp cũ cho bảng không có tiêu đề cột và cho tiêu đề hàng không tuân theo cấu trúc bảng GFM. Vì thế, một số trình soạn thảo không nhận diện hoặc hiển thị bảng đúng cách. Đây là thiếu sót của tôi khi thiết kế. Tôi xin lỗi vì sự bất tiện khi đọc, chia sẻ hoặc chuyển ghi chú.

Để cải thiện, plugin đã thêm khả năng chuyển bảng giữa Markdown và HTML theo cả hai chiều. Bảng Markdown mở rộng có thể chuyển thành HTML mà giữ tiêu đề phức tạp và ô gộp; bảng HTML được hỗ trợ có thể chuyển lại thành Markdown. Khi GFM thông thường đủ biểu đạt, plugin sẽ dùng GFM; chỉ dùng cú pháp mở rộng cũ khi cần. Bạn có thể xem trước mã nguồn và những khác biệt về nội dung hay định dạng trước khi thay thế.

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## Cài đặt

Trong Obsidian, mở “Cài đặt → Phần mở rộng của bên thứ ba → Duyệt”, tìm Structural Tables, cài đặt và kích hoạt.

Để cài thủ công, giải nén `structural-tables-<version>.zip` vào `Vault/.obsidian/plugins/`, tải lại Obsidian rồi bật plugin.

[GitHub Releases](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest).

**Cập nhật thủ công:** Trong thư mục plugin hiện có, chỉ thay `main.js`, `manifest.json` và `styles.css` bằng các tệp cùng một bản phát hành. Giữ lại `data.json` để bảo toàn cài đặt.

<a id="st-usage"></a>

<!-- section: usage -->
## Cách sử dụng

```markdown
| Khu vực | Doanh số | < |
| Quý | Q1 | Q2 |
| --- || --- | --- |
| Miền Bắc | 10 | 12 |
| ^ | 8 | 11 |
```

`<` gộp với cột phía trước theo thứ tự nguồn, `^` gộp với ô ở trên. Ký hiệu `||` trong hàng phân cách đánh dấu ranh giới tiêu đề hàng và không tạo thêm cột.

Nếu bảng hiển thị không đúng, hãy chạy lệnh **Kiểm tra bảng có cấu trúc trong ghi chú hiện tại**. Lệnh chỉ báo lỗi cú pháp, không sửa Markdown.

Nhấp vào ô trong bản xem trước để sửa. Enter lưu và chuyển ô, Shift+Enter xuống dòng, Escape hủy. Kéo tay nắm hàng hoặc cột để di chuyển.

Kết thúc chỉnh sửa ô, rồi giữ Shift và dùng các phím mũi tên để mở rộng vùng chọn. Theo mặc định, `Delete` hoặc `Backspace` chỉ xóa nội dung, giữ nguyên hàng, cột, tiêu đề và các ô đã gộp. Để xóa hàng, cột hoặc cả bảng, chọn mục xóa tương ứng trong menu ngữ cảnh. Bạn có thể hoàn tác thay đổi bằng một lần thao tác.

**Thao tác của phím xóa** — Chỉ xóa nội dung · Xóa bảng khi chọn tất cả · Xóa toàn bộ hàng, cột hoặc bảng đã chọn

“**Hoán đổi hàng và cột của bảng**” hoán đổi hàng và cột của toàn bộ bảng, ngay cả khi bạn chỉ chọn một vài ô. Nếu cần đổi căn chỉnh cột hoặc cú pháp Markdown, hãy đọc thông báo trước khi xác nhận. Một lần hoàn tác sẽ khôi phục bảng ban đầu.

### Bảng Markdown thông thường

Theo mặc định, bảng GFM thông thường sử dụng trình chỉnh sửa bảng của Obsidian. Bật “Bật tiện ích cho bảng Markdown thông thường” để dùng các điều khiển của Structural Tables. Nếu một hàng dữ liệu có nhiều ô trong mã nguồn hơn số cột tiêu đề, một số nội dung có thể bị ẩn. Hãy chọn “Sửa mã Markdown của bảng” và xử lý các ô đó trước khi sửa cấu trúc.

### Công thức và ngắt dòng

Shift+Enter chèn ngắt dòng khi hiển thị, được lưu bằng cách viết `<br>` được hỗ trợ. Ký hiệu `|` chưa thoát trong công thức có thể bị hiểu thành dấu phân cách cột. Khi đó, plugin giữ nội dung đang sửa và từ chối lưu không an toàn. Hãy dùng lệnh TeX `\lvert`, `\rvert` hoặc `\mid` tùy theo ý nghĩa.

### Dán và sao chép

Để dán các ô đã sao chép hoặc cắt, hãy chọn vùng có cùng cách gộp ô hoặc chỉ chọn một ô chưa gộp làm điểm bắt đầu. Nếu chọn một ô, bảng có thể mở rộng khi cần. Thao tác dán sẽ dừng nếu một ô gộp vượt ra ngoài vùng đích. Có thể hoàn tác trong một bước. Trên thiết bị di động, việc đổi nội dung bảng nhớ tạm hoặc khởi động lại phần bổ trợ hay Obsidian sẽ làm mất thông tin gộp ô đã sao chép.

Plugin chỉ chuyển bảng HTML sang Markdown khi có thể giữ cấu trúc ô an toàn. Nếu không thể bảo toàn định dạng, nó có thể dán toàn bộ văn bản thuần thay thế hoặc để Obsidian xử lý thao tác dán. Văn bản thuần không giữ ô gộp hay kiểu chữ. Hãy kiểm tra cách hiển thị trong ứng dụng đích sau khi chuyển sang GFM thông thường.

### Chuyển sang GFM thông thường

Nhấp chuột phải vào bảng và chọn “Chuyển sang bảng GFM thông thường…”. Trong trình soạn thảo, bạn cũng có thể đặt con trỏ trong mã nguồn bảng rồi chạy lệnh chuyển sang GFM thông thường.

GFM chỉ có một hàng tiêu đề và không hỗ trợ ô gộp. Bản xem trước lặp lại giá trị của ô gộp và gộp các cấp tiêu đề thành một hàng. Nếu nhãn nằm ở bên cạnh, hãy thử đổi hàng và cột.

Sao chép bản xem trước để giữ nguyên bảng gốc. Chỉ khi thay bảng trong trình soạn thảo thì ghi chú mới thay đổi; bạn có thể hoàn tác trong một bước. Chế độ đọc chỉ cho phép sao chép.

### Giới hạn PNG và khôi phục Base

Trên máy tính có thể xem trước, sao chép hoặc lưu PNG của toàn bộ bảng. Các thay đổi ô chưa lưu không nằm trong ảnh. Di động không hỗ trợ xuất PNG.

Lưu ghi chú và đưa bảng ra ngoài danh sách hoặc trích dẫn. Tiêu đề sẽ trở thành thuộc tính. Hãy tách các ô dữ liệu đã gộp trước khi chuyển sang Base. Khi khôi phục bảng, các ghi chú bản ghi đã tạo vẫn được giữ lại. Sau khi chuyển, đặt con trỏ trong khối Base và chạy **Tạo bản ghi trong Base hiện tại** để thêm một bản ghi trống.

Ảnh PNG bị giới hạn 8192 pixel cho mỗi chiều hoặc tổng cộng 16 triệu pixel. Nếu không thể chụp đủ bảng, plugin không tạo ảnh bị cắt. Chuyển sang Base sẽ tạo các ghi chú bản ghi và tệp `_promotion.json` để khôi phục. Khôi phục bảng gốc không đưa các sửa đổi Base sau đó vào bảng và không xóa ghi chú đã tạo.

### Chuyển đổi bảng giữa Markdown và HTML

Đặt con trỏ trong bảng Markdown và chạy **Chuyển bảng Markdown hiện tại sang HTML…**. Để chuyển lại, đặt con trỏ trong khối `<table>…</table>` đầy đủ, độc lập ở trình soạn thảo mã nguồn Markdown rồi chạy **Chuyển bảng HTML hiện tại sang Markdown…**. Cả hai chiều đều có xem trước và chỉ thay thế sau khi xác nhận; có thể hoàn tác trong một bước.

Bảng dùng GFM thông thường nếu có thể, còn cấu trúc phức tạp dùng `<`, `^`, `||`. Liên kết, công thức hoặc văn bản có định dạng chưa hỗ trợ sẽ bị từ chối. Nếu mất màu, độ rộng hay thuộc tính HTML khác, bạn phải xác nhận rõ ràng. HTML kết quả chưa được chỉnh bằng trình sửa ô trực quan của plugin; hãy chuyển về Markdown để sửa cấu trúc.

Nếu việc chỉnh sửa bị gián đoạn, dùng **Khôi phục nội dung chỉnh sửa ô bị gián đoạn** để sao chép nội dung. Bản nháp sẽ mất khi khởi động lại Obsidian hoặc phần bổ trợ.

<!-- section: settings -->
## Cài đặt

“Chung”: ngôn ngữ, dán HTML, cảnh báo xung đột. “Chế độ xem”: đọc, xem trước, kiểm tra lỗi và chỉnh sửa bảng GFM thường. “Giao diện”: kiểu, chiều rộng, khoảng cách và nền xen kẽ.

Chọn Theo chủ đề, Lưới hoặc Bảng ba đường kẻ. Đổi giao diện hay ngôn ngữ plugin không thay đổi Markdown hoặc hướng văn bản của ghi chú.

Bảng mẫu bên dưới “Đường kẻ và nền” và “Bố cục và khoảng cách” phản ánh thay đổi ngay lập tức. Bảng chỉ dùng văn bản cố định, không đọc hay sửa ghi chú. Cài đặt áp dụng cho các bảng trong toàn bộ kho và được lưu tự động.

Ô gộp và tiêu đề nhiều hàng dùng cú pháp Markdown mở rộng mà trình chuyển đổi thông thường có thể không hiểu. [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.vi-VN.md) kết hợp với ứng dụng DocWen cài riêng có thể chuyển các bảng được hỗ trợ sang Word. Trong cài đặt DocWen, mở “Phân tích Markdown” và bật phần mở rộng đầu vào Structural Tables. Sau đó, dùng DocWen Assistant để xuất ghi chú dưới dạng DOCX. Trong cài đặt DocWen, mở “Tạo Markdown” và bật phần mở rộng đầu ra Structural Tables. Sau đó, chuyển tệp DOCX sang Markdown. Cách chuyển đổi này dùng được trên máy tính chạy Windows hoặc Linux.

<!-- section: limitations -->
## Giới hạn

Đây không phải ứng dụng bảng tính nên không tính công thức. Không hỗ trợ định dạng riêng từng ô, chú thích bảng, Markdown dạng khối trong ô hoặc ô có nhiều dòng mã nguồn thực sự.

HTML nhập vào được chuyển thành văn bản và dấu xuống dòng trực quan `<br>` được hỗ trợ. GFM thường không giữ mọi cấu trúc gộp; chuyển thành Base sẽ làm phẳng tiêu đề.

<!-- section: privacy-and-security -->
## Quyền riêng tư và bảo mật

Bảng được xử lý trên máy, không tải nội dung ghi chú lên mạng và không thu thập số liệu sử dụng. Chỉ xem bảng không làm thay đổi Markdown.

Hình ảnh và phông chữ trên mạng vẫn tuân theo hoạt động mạng của Obsidian và giao diện chủ đề. Không đăng công khai đường dẫn hoặc nội dung ghi chú cá nhân.

<!-- section: development -->
## Phát triển

Dùng Node.js `24.19.0` và npm `11.17.0`. Cài đặt các gói phụ thuộc đã khóa bằng `npm ci`.

[Tài liệu phát triển](../README.md) · [Hướng dẫn đóng góp](../../CONTRIBUTING.md) · [Nhật ký thay đổi](../../CHANGELOG.md) · [Chính sách bảo mật](../../SECURITY.md)

<!-- section: support -->
## Hỗ trợ

Hỏi đáp tại Q&A, đề xuất tại Ideas và báo lỗi có thể tái hiện tại GitHub Issues. Hãy cung cấp phiên bản Obsidian, chủ đề, Markdown của bảng, kết quả mong đợi và kết quả thực tế.

[Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a) · [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas) · [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) · [Báo cáo riêng vấn đề bảo mật](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)

Báo cáo lỗ hổng bảo mật qua kênh riêng thay vì đăng công khai.

<!-- section: license -->
## Giấy phép

[MIT](../../LICENSE) © ZhengYX
