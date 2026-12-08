# Tra cứu chứng từ vận chuyển – KTT phụ trách & lịch về hàng siêu thị

Trang web tĩnh (HTML + JavaScript), chạy hoàn toàn trên trình duyệt, **không cần Claude, không cần server**.
Dùng với máy quét mã vạch: bắn mã bill → biết ngay bill thuộc **KTT nào**; nếu là **KTT Bình Dương** thì hiện **lịch về hàng siêu thị** và **chuyến gần nhất**.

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

Bắn trùng bill sẽ báo "đã bắn lúc …". Lịch sử bắn có lọc, thống kê và **Xuất Excel**.

## Logic tra cứu

```
Mã bill ──(file chứng từ)──► Nơi nhận "15471 - ĐML_DON_LKH - Xuân Bình" → mã kho 15471
mã kho ──(Tuyến Tổng hợp: MÃ KHO)──► KTT PHỤ TRÁCH + Lịch đi hàng từ KTT
Mã KTT ∈ {2393} ⇒ KTT Bình Dương ⇒ hiện lịch về hàng, tính chuyến gần nhất từ hôm nay
```

Mã KTT tính là "Bình Dương", Sheet ID và gid đổi được trong **⚙️ Cài đặt**.

## Cấu trúc

```
index.html                  # toàn bộ ứng dụng
vendor/xlsx.full.min.js     # SheetJS 0.18.5 – đọc/ghi Excel (đóng gói sẵn, không phụ thuộc CDN)
logo-tho-dien-may-xanh.jpg
```

Repo **không chứa dữ liệu** chứng từ hay danh sách kho – dữ liệu chỉ nằm trong trình duyệt của người dùng.
