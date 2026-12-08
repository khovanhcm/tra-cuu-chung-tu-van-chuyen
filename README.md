# Tra cứu chứng từ vận chuyển – KTT phụ trách & lịch về hàng siêu thị

Trang web tĩnh (HTML + JavaScript), chạy hoàn toàn trên trình duyệt, **không cần Claude, không cần server**.
Dùng với máy quét mã vạch: bắn mã bill → biết ngay bill thuộc **KTT nào**; nếu là **KTT Bình Dương** thì hiện **lịch về hàng siêu thị** và **chuyến gần nhất**.

## Kết nối Google Sheet (tự lấy chứng từ + tự lưu lịch sử bắn)

Google Sheet **"Tra cứu chứng từ vận chuyển - Data & Lịch sử bắn"** (thư mục *Dự án Claude*):
- `CHUNG_TU`: dữ liệu chứng từ vận chuyển (từ file Excel TransportVoucher). Import Excel mới trong app → tự ghi đè sheet này.
- `LICH_SU_BAN`: mỗi kiện bắn hợp lệ được tự thêm 1 dòng (giờ, mã quét, bill, kiện số, KTT, lịch về hàng, đã bắn/tổng…), có sẵn cột *Xử lý / Người xử lý / Ghi chú xử lý* để xử lý sau.

Cài 1 lần:
1. Mở Sheet → **Tiện ích mở rộng › Apps Script** → dán nội dung `apps-script/Code.gs` → Lưu.
2. **Triển khai › Tuỳ chọn triển khai mới › Ứng dụng web** – Thực thi: *Tôi*, Quyền truy cập: *Bất kỳ ai* → Triển khai → cấp quyền.
3. Copy URL `…/exec` → dán vào **⚙️ Cài đặt › URL Apps Script** của app.

Từ đó mở trang là tự đồng bộ chứng từ + Tuyến Tổng hợp (Apps Script đọc bằng quyền tài khoản của bạn nên Sheet tuyến không cần công khai). Mất mạng thì kiện bắn được giữ trong hàng chờ và tự gửi lại.

## Cách dùng

1. Mở trang: `https://khovanhcm.github.io/tra-cuu-chung-tu-van-chuyen/` (hoặc mở file `index.html` trên máy).
2. **Import chứng từ vận chuyển**: file Excel TransportVoucher xuất từ logistic (cần cột `Mã bill`, `Nơi nhận`).
3. **Nạp tuyến GNNB** (sheet *Tuyến Tổng hợp* của file "TUYẾN GNNB TGDĐ-ĐMX-AK-AVA"):
   - Bấm **Tải từ Google Sheet** – chỉ chạy được khi Sheet chia sẻ "Bất kỳ ai có đường liên kết – Người xem".
   - Nếu Sheet giới hạn trong công ty: bấm **Tải .xlsx từ Sheet** (tải bằng tài khoản Google của bạn) → **Import file tuyến**.
4. Bắn mã bill vào ô lớn (máy quét tự gửi Enter).

Dữ liệu đã nạp được lưu trong trình duyệt (localStorage) – lần sau mở lại là dùng được ngay, chỉ cần import lại khi có file mới.

## Kết quả khi bắn

| Màu | Ý nghĩa | Âm thanh |
|---|---|---|
| 🟩 Xanh | Nơi nhận thuộc **KTT Bình Dương** (mã 2393) → hiện lịch về hàng (T2…T7), chuyến gần nhất & kế tiếp | 1 tiếng bíp cao |
| 🟧 Cam | Thuộc KTT khác → hiện tên KTT phụ trách | 2 tiếng |
| 🟥 Đỏ | Không có bill trong file, hoặc nơi nhận không có trong tuyến | 1 tiếng trầm dài |

## Số kiện

- Mã quét trên tem kiện = **Mã bill + số kiện** (vd `02393NB2603370023-2`, `02393NB26033700230002`, `.../2/5`). App **tự bỏ số kiện** để nhận diện bill: tìm mã bill dài nhất trong file chứng từ khớp phần đầu mã quét, phần còn lại là số kiện.
- **Kiện không trùng nhau**: cùng bill + cùng số kiện chỉ ghi nhận 1 lần; bắn lại → báo đỏ *KIỆN TRÙNG*, không ghi nhận.
- Số kiện lớn hơn tổng số kiện của bill, hoặc bắn thêm khi bill đã đủ kiện → báo đỏ, không ghi nhận. Bill 1 kiện: mã không có số kiện được tính là kiện 1.
- Mỗi lần bắn hiện tiến độ `đã bắn/tổng kiện` và danh sách kiện còn thiếu. Lọc nhanh *Bill chưa đủ kiện*.
- Xuất Excel gồm 2 sheet: *Lich su ban* (từng kiện) và *Tien do bill* (tổng kiện, đã bắn, kiện còn thiếu).

## Logic tra cứu

```
Mã quét ──(bỏ số kiện)──► Mã bill ──(file chứng từ)──► Nơi nhận "15471 - ĐML_DON_LKH - Xuân Bình" → mã kho 15471
mã kho ──(Tuyến Tổng hợp: MÃ KHO)──► KTT PHỤ TRÁCH + Lịch đi hàng từ KTT
Mã KTT ∈ {2393} ⇒ KTT Bình Dương ⇒ hiện lịch về hàng, tính chuyến gần nhất từ hôm nay
```

Mã KTT tính là "Bình Dương", Sheet ID và gid đổi được trong **⚙️ Cài đặt**.

## Cấu trúc

```
index.html                  # toàn bộ ứng dụng
apps-script/Code.gs         # backend Google Sheet (đọc chứng từ/tuyến, ghi lịch sử bắn)
vendor/xlsx.full.min.js     # SheetJS 0.18.5 – đọc/ghi Excel (đóng gói sẵn, không phụ thuộc CDN)
logo-tho-dien-may-xanh.jpg
```

Repo **không chứa dữ liệu** chứng từ hay danh sách kho – dữ liệu chỉ nằm trong trình duyệt của người dùng.
