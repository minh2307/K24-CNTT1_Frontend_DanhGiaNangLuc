# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API chậm: npm run api:cham (request có từ khoá bắt đầu "noi" trễ 2,5 giây)
2. Mở trang http://localhost:5173/products (đang dùng useProductSearch_ai.js)
3. Gõ "noi" vào ô tìm kiếm → request đang chờ (mạng chậm 2,5s)
4. Trong khi request "noi" chưa về, xoá chữ "noi" và gõ tiếp "dao"
   (request "dao" trả về nhanh ~0,1s)
5. Chờ: response "dao" về trước → danh sách hiển thị kết quả "dao"
6. Sau ~2,5s, response "noi" (cũ) về sau → danh sách bị ghi đè thành kết quả "noi"
```

Kết quả hiển thị:

```text
Người dùng đang tìm "dao" nhưng danh sách hiển thị kết quả của "noi"
(từ khoá cũ mà người dùng đã xoá đi).
```

Kết quả đúng:

```text
Danh sách phải luôn hiển thị kết quả của từ khoá mới nhất ("dao").
Kết quả của request cũ hơn ("noi") phải bị bỏ qua.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không dùng `AbortController` để huỷ request cũ khi tham số thay đổi. Vì vậy khi người dùng gõ nhanh trên mạng chậm, nhiều request có thể đang chạy song song; request nào về **sau cùng** sẽ ghi đè state `data` — dù đó là request cũ hơn, không còn phù hợp với từ khoá hiện tại. Đây là lỗi **race condition** (điều kiện tranh chấp).

#### c) Hook đã sửa

> Chấm trực tiếp trên file `src/hooks/useProductSearch.js` và trang danh sách.

Hook đã sửa nằm ở `src/hooks/useProductSearch.js`. Các điểm khác biệt so với hook AI:

1. **Dùng `AbortController`**: mỗi lần `useEffect` chạy lại (tham số thay đổi), cleanup function gọi `controller.abort()` để huỷ request đang chờ trước đó.
2. **Kiểm tra `controller.signal.aborted`** trước khi ghi state, tránh ghi kết quả của request đã bị huỷ.
3. **Trả về `refetch`** để trang danh sách có thể gọi lại API thủ công (ví dụ sau khi xoá sản phẩm).
4. **Trả về `total`** để tính tổng số trang cho phân trang.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết custom hook useDebounce nhận value và delay, trả về giá trị bị trì hoãn, dùng setTimeout trong useEffect và cleanup clearTimeout" | `src/hooks/useDebounce.js` – hook dùng useState + useEffect + setTimeout | Giữ nguyên | Logic đúng, cleanup rõ ràng, tự giải thích được: setTimeout chạy sau delay, clearTimeout huỷ timer cũ khi value thay đổi trước khi timeout hết | Chạy ứng dụng, gõ liên tiếp "noi" nhiều ký tự nhanh → chỉ có 1 request được gửi sau 450ms; kiểm tra Network tab trên DevTools |
| 2 | "Viết component SearchToolbar nhận props: searchInput, onSearchChange, category, onCategoryChange, status, onStatusChange, categories. Dùng Tailwind CSS. Gắn data-testid: search-input, category-filter, status-filter" | `src/components/SearchToolbar.jsx` – component JSX với 3 phần tử input/select | Giữ, sửa nhỏ label select | AI tạo đúng cấu trúc và testid; sửa text option "Tất cả danh mục" / "Tất cả trạng thái" cho đúng nghiệp vụ đề bài | Mở /products, kiểm tra DevTools Elements xác nhận data-testid đúng; thử lọc category và status thấy URL cập nhật đúng |

## Ghi chú (không tính điểm)

Các trường hợp biên đã xử lý:

- **Từ khoá chỉ có khoảng trắng**: hàm `parsePositivePage` xử lý `page` không hợp lệ; với `q`, trong `useProductSearch` có `const trimmedQ = typeof q === 'string' ? q.trim() : ''` — nếu trim ra chuỗi rỗng thì không gửi tham số `q`, API trả toàn bộ sản phẩm. Tương tự ở `ProductsPage`, `searchInput` được trim trước khi ghi vào URL.
- **`page=-3` hoặc `page=999` trên URL**: hàm `parsePositivePage` kiểm tra regex `^\d+$` (chỉ chấp nhận số nguyên dương không có dấu trừ), sau đó kiểm tra `num >= 1`. Với `page=-3` → trả về 1; với `page=999` → chấp nhận là 999, API sẽ trả `data: []` (trang vượt quá), giao diện hiển thị `empty-state`.
