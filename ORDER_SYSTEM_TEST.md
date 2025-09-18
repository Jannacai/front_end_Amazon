# Hướng dẫn kiểm tra Hệ thống Đơn hàng mới

## Tổng quan thay đổi

Đã chuyển đổi từ `CartModal` thành `OrderModal` với hệ thống quản lý đơn hàng theo trạng thái:

### Các tab trong OrderModal:
1. **Giỏ hàng** - Hiển thị sản phẩm trong cart, cho phép đặt hàng
2. **Chờ xác nhận** - Đơn hàng status `pending`
3. **Đã xác nhận** - Đơn hàng status `confirmed`
4. **Đang xử lý** - Đơn hàng status `processing`
5. **Đang giao** - Đơn hàng status `shipping`
6. **Đã giao** - Đơn hàng status `delivered`
7. **Đã hủy** - Đơn hàng status `cancelled`

## Cách kiểm tra

### 1. Kiểm tra giỏ hàng
- Thêm sản phẩm vào giỏ hàng từ trang chủ
- Click vào icon giỏ hàng ở header
- Kiểm tra tab "Giỏ hàng" hiển thị đúng sản phẩm
- Có thể thay đổi số lượng, xóa sản phẩm
- Click "Đặt hàng" để chuyển sang màn hình xác nhận

### 2. Kiểm tra màn hình xác nhận đơn hàng
- Hiển thị thông tin giao hàng
- Chọn thời gian giao hàng (Ưu tiên, Tiêu chuẩn, Tiết kiệm)
- Chọn thưởng cho tài xế
- Chọn phương thức thanh toán
- Nhập ghi chú
- Click "Đặt đơn" để tạo order

### 3. Kiểm tra các tab đơn hàng
- Sau khi đặt đơn, sẽ tự động chuyển sang tab "Chờ xác nhận"
- Kiểm tra đơn hàng mới xuất hiện trong tab này
- Có thể hủy đơn hàng ở trạng thái "Chờ xác nhận"

### 4. Kiểm tra Admin (nếu có quyền admin)
- Login với tài khoản admin
- Vào menu "Quản lý đơn hàng" ở header
- Thay đổi trạng thái đơn hàng
- Kiểm tra đơn hàng di chuyển giữa các tab ở OrderModal

## API Endpoints sử dụng

### User APIs:
- `GET /api/orders/my-orders?status={status}` - Lấy đơn hàng theo trạng thái
- `POST /api/orders` - Tạo đơn hàng mới
- `PUT /api/orders/:orderId/cancel` - Hủy đơn hàng
- `GET /api/orders/:orderId` - Chi tiết đơn hàng

### Admin APIs:
- `GET /api/orders` - Lấy tất cả đơn hàng (admin)
- `PUT /api/orders/:orderId/status` - Cập nhật trạng thái đơn hàng
- `GET /api/orders/stats/overview` - Thống kê đơn hàng

## Trạng thái đơn hàng

Backend hỗ trợ các trạng thái:
- `pending` - Chờ xác nhận
- `confirmed` - Đã xác nhận
- `processing` - Đang xử lý
- `shipping` - Đang giao
- `delivered` - Đã giao
- `cancelled` - Đã hủy

## Luồng hoạt động

1. **User thêm sản phẩm vào giỏ hàng**
2. **User click icon cart → Mở OrderModal tab "Giỏ hàng"**
3. **User click "Đặt hàng" → Chuyển sang màn hình xác nhận**
4. **User điền thông tin và click "Đặt đơn"**
5. **System tạo order với status "pending"**
6. **OrderModal tự động chuyển sang tab "Chờ xác nhận"**
7. **Admin có thể thay đổi status order**
8. **Order tự động di chuyển giữa các tab theo status**

## Files đã thay đổi

### Frontend:
- ✅ `component/order/OrderModal.js` - Modal mới thay thế CartModal
- ✅ `component/order/OrderModal.module.css` - CSS cho OrderModal
- ✅ `component/header/header.js` - Cập nhật để dùng OrderModal
- ❌ `pages/cart.js` - Đã xóa (không còn cần thiết)

### Backend:
- ✅ `models/order.models.js` - Đã có đầy đủ trạng thái
- ✅ `controllers/orderController.js` - Hỗ trợ filter theo status
- ✅ `routers/orderRoutes.js` - Routes đã đầy đủ

## Lưu ý khi test

1. **Đảm bảo backend đang chạy** trên port 5000
2. **Login trước khi test** vì cần authentication
3. **Kiểm tra console** để debug lỗi nếu có
4. **Test trên cả desktop và mobile**
5. **Test với tài khoản admin và user thường**

## Tính năng nâng cao (có thể phát triển thêm)

- [ ] Real-time update trạng thái đơn hàng (WebSocket)
- [ ] Push notification khi đơn hàng thay đổi trạng thái  
- [ ] Export đơn hàng ra PDF
- [ ] Tracking đơn hàng trên map
- [ ] Review sản phẩm sau khi giao hàng
- [ ] Đánh giá tài xế

