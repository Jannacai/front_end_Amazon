# Hướng dẫn kiểm tra trang Orders mới

## Tổng quan thay đổi

Đã chuyển đổi từ **OrderModal** thành **trang `/orders`** riêng biệt với:

### ✅ Hoàn thành:
1. **Tạo trang `/orders`** - Page độc lập thay thế modal
2. **Giữ nguyên giao diện xác nhận đơn hàng** - Hoàn toàn giống CartModal cũ
3. **Cập nhật navigation** - Tất cả link cart đều dẫn đến `/orders`
4. **Xóa OrderModal cũ** - Dọn dẹp code không cần thiết

## Cách kiểm tra

### 1. Kiểm tra navigation từ Header
**Desktop:**
- Click vào icon giỏ hàng ở header → Chuyển đến `/orders`
- Kiểm tra badge số lượng sản phẩm hiển thị đúng

**Mobile:**
- Click vào icon giỏ hàng ở header mobile → Chuyển đến `/orders`
- Click vào "Giỏ hàng" ở bottom navigation → Chuyển đến `/orders`

### 2. Kiểm tra trang Orders
**URL:** `http://localhost:3000/orders`

**Các tab có thể kiểm tra:**
- **Giỏ hàng** - Hiển thị sản phẩm trong cart
- **Chờ xác nhận** - Đơn hàng `pending`
- **Đã xác nhận** - Đơn hàng `confirmed`
- **Đang xử lý** - Đơn hàng `processing`
- **Đang giao** - Đơn hàng `shipping`
- **Đã giao** - Đơn hàng `delivered`
- **Đã hủy** - Đơn hàng `cancelled`

### 3. Kiểm tra tab Giỏ hàng
**Khi giỏ hàng trống:**
- Hiển thị trạng thái empty với icon giỏ hàng
- Nút "Tiếp tục mua sắm" dẫn về trang chủ

**Khi có sản phẩm:**
- Hiển thị danh sách sản phẩm với hình ảnh, tên, giá
- Có thể thay đổi số lượng (+/-)
- Có thể xóa sản phẩm (icon thùng rác)
- Hiển thị tổng tiền
- Nút "Đặt hàng" chuyển sang màn hình xác nhận

### 4. Kiểm tra màn hình xác nhận đơn hàng (GIỐNG CARTMODAL CŨ)
**Thông tin giao hàng:**
- Địa chỉ: "11/32, Phạm Phú Thứ, Phường 11, Quận Tân Bình, TP. Hồ Chí Minh"
- Liên hệ: "Vương Quang | 84354403574"
- Nút "Chỉnh sửa"

**Thời gian giao hàng:**
- 3 tùy chọn: Ưu tiên (19:29), Tiêu chuẩn (19:35), Tiết kiệm (19:45)
- Phí giao hàng thay đổi theo lựa chọn
- Có thể click để chọn

**Thông tin quán:**
- "Bún Bò Huế 149 - Bến Cát"

**Danh sách món đã chọn:**
- Hiển thị từng sản phẩm với số lượng
- Có thể thay đổi số lượng trực tiếp
- Hiển thị tag "FLASH SALE"
- Giá gốc và giá khuyến mãi

**Món gợi ý:**
- "Tô Nạm + 1 chai sâm - 45.000₫"
- Nút thêm (+)

**Chi tiết thanh toán:**
- Tổng giá món
- Phí giao hàng (1.3 km)
- Phí áp dụng
- Giảm giá voucher (nếu có)
- Tổng thanh toán
- "Đã bao gồm thuế"

**Voucher:**
- Nút "Thêm voucher" → Mở modal voucher
- Hiển thị voucher đã chọn với nút xóa (×)

**Thưởng tài xế:**
- 4 tùy chọn: Chưa có, 5K, 10K, 15K, Khác
- Click "Khác" → Mở modal nhập số tiền
- Hiển thị số tiền đã chọn

**Shopee Xu:**
- Toggle switch
- Text "Không đủ Shopee Xu"

**Giao tận cửa:**
- Toggle switch
- Phí "[5.000₫]"

**Dụng cụ ăn uống:**
- Toggle switch
- Text mô tả môi trường

**Phương thức thanh toán:**
- ShopeePay • VCB (100 Xu)
- Tiền mặt
- Icon check khi chọn

**Ghi chú:**
- Nút "Ghi chú" → Mở modal nhập ghi chú
- Hiển thị ghi chú đã nhập hoặc "Không có"

**Điều khoản:**
- Link "Điều khoản dịch vụ"
- Link "Quy chế của ShopeeFood"

**Nút đặt đơn:**
- Fixed bottom
- Hiển thị tổng tiền
- Loading khi đang xử lý
- Text "Đặt đơn - [tổng tiền]"

### 5. Kiểm tra các Modal (GIỐNG CARTMODAL CŨ)

**Modal Thưởng tài xế:**
- Input số tiền với ký hiệu ₫
- Giới hạn 1.000₫ - 200.000₫
- Nút "Xong" enable khi đủ điều kiện

**Modal Voucher:**
- Input mã voucher với nút "Áp dụng"
- Section "Voucher khả dụng"
- Section "Voucher không khả dụng"
- Icon và thông tin voucher
- Radio button chọn voucher
- Nút "OK" để xác nhận

**Modal Ghi chú:**
- Textarea với placeholder
- Đếm ký tự 0/200
- 2 radio option có sẵn
- Nút "Xác nhận"

### 6. Kiểm tra các tab đơn hàng khác
**Khi chưa có đơn hàng:**
- Hiển thị trạng thái empty với icon inbox
- Text "Không có đơn hàng nào"

**Khi có đơn hàng:**
- Hiển thị card đơn hàng với:
  - Mã đơn hàng (#DH...)
  - Ngày tạo
  - Trạng thái với màu sắc
  - Danh sách sản phẩm (hình ảnh, tên, số lượng, giá)
  - Tổng tiền
  - Nút "Hủy đơn" (chỉ với status pending)
  - Nút "Chi tiết"

### 7. Kiểm tra luồng đặt hàng hoàn chỉnh
1. **Thêm sản phẩm vào giỏ hàng** từ trang chủ
2. **Click icon cart** → Chuyển đến `/orders`
3. **Tab "Giỏ hàng"** hiển thị sản phẩm
4. **Click "Đặt hàng"** → Chuyển sang màn hình xác nhận
5. **Điền thông tin** (địa chỉ, thời gian, tip, voucher, ghi chú...)
6. **Click "Đặt đơn"** → Tạo order thành công
7. **Tự động chuyển** sang tab "Chờ xác nhận"
8. **Đơn hàng mới** xuất hiện trong danh sách

### 8. Kiểm tra Admin (nếu có quyền)
1. **Login với admin** 
2. **Vào "Quản lý đơn hàng"** từ menu header
3. **Thay đổi trạng thái** đơn hàng
4. **Quay lại `/orders`** → Đơn hàng đã chuyển tab tương ứng

## So sánh với CartModal cũ

### ✅ Giữ nguyên:
- **Toàn bộ giao diện** xác nhận đơn hàng
- **Tất cả logic** tính toán giá, voucher, tip
- **Các modal** tip, voucher, ghi chú
- **Responsive design** cho mobile
- **Animation và transitions**

### 🔄 Thay đổi:
- **Từ Modal → Page** `/orders`
- **Navigation** dẫn đến page thay vì mở modal
- **URL routing** hỗ trợ deep link
- **Browser back/forward** hoạt động bình thường

## Lưu ý khi test

1. **Đảm bảo backend chạy** trên port 5000
2. **Login trước khi test** (cần authentication)
3. **Có sản phẩm trong giỏ** để test đầy đủ
4. **Test trên cả desktop và mobile**
5. **Kiểm tra console** để debug lỗi
6. **Test với tài khoản admin và user thường**

## Files đã thay đổi

### ✅ Tạo mới:
- `pages/orders.js` - Trang orders mới
- `styles/Orders.module.css` - CSS cho trang orders
- `ORDERS_PAGE_TEST.md` - Hướng dẫn test này

### ✅ Cập nhật:
- `component/header/header.js` - Link đến `/orders` thay vì modal

### ❌ Đã xóa:
- `component/order/OrderModal.js` - Modal cũ
- `component/order/OrderModal.module.css` - CSS modal cũ
- `pages/cart.js` - Trang cart cũ

## Kết quả mong đợi

- ✅ Trang `/orders` hoạt động bình thường
- ✅ Giao diện xác nhận đơn hàng giống hoàn toàn CartModal cũ
- ✅ Tất cả tính năng hoạt động như trước
- ✅ Navigation mượt mà, không có lỗi
- ✅ Responsive tốt trên mobile
- ✅ Performance tốt, loading nhanh

