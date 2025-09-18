# Mobile Slider - Quick Start Guide

## Lỗi 401 (Unauthorized) - Giải pháp

### 🔴 Vấn đề
Khi truy cập `/api/mobile-slider`, bạn gặp lỗi 401 vì:
- API endpoint này yêu cầu xác thực (admin only)
- Bạn chưa đăng nhập hoặc token hết hạn

### ✅ Giải pháp

#### 1. Test Slider (Không cần đăng nhập)
```jsx
// Sử dụng component test với dữ liệu mẫu
import MobileSliderTest from '../component/MobileSliderTest';

<MobileSliderTest />
```

#### 2. Sử dụng Slider thật (Cần đăng nhập admin)
```jsx
// Sử dụng component thật kết nối API
import MobileSlider from '../component/MobileSlider';

<MobileSlider />
```

#### 3. Quản lý Slider (Cần đăng nhập admin)
```jsx
// Sử dụng modal admin
import AdminMobileSliderModal from '../component/admin/AdminMobileSliderModal';

const [showModal, setShowModal] = useState(false);

<AdminMobileSliderModal 
    isOpen={showModal}
    onClose={() => setShowModal(false)}
/>
```

## Cách test nhanh

### 1. Trang Demo
Truy cập `/mobile-slider-demo` để xem:
- **Test Mode**: Slider với dữ liệu mẫu (không cần backend)
- **Real API**: Slider kết nối backend thực tế

### 2. Responsive Test
- **Mobile**: Hiển thị đầy đủ
- **Tablet**: Tối ưu kích thước  
- **Desktop**: Ẩn hoàn toàn (>1200px)

## API Endpoints

### Public (Không cần xác thực)
- `GET /api/mobile-slider/active` - Lấy slider đang hoạt động

### Admin (Cần xác thực)
- `GET /api/mobile-slider` - Lấy tất cả slider
- `POST /api/mobile-slider` - Tạo slider mới
- `PUT /api/mobile-slider/:id` - Cập nhật slider
- `DELETE /api/mobile-slider/:id` - Xóa slider

## Troubleshooting

### Lỗi 401
- **Nguyên nhân**: Chưa đăng nhập hoặc token hết hạn
- **Giải pháp**: Đăng nhập với tài khoản admin

### Slider không hiển thị
- **Nguyên nhân**: Không có dữ liệu hoặc backend lỗi
- **Giải pháp**: Sử dụng `MobileSliderTest` để test UI

### Responsive không hoạt động
- **Nguyên nhân**: CSS media queries
- **Giải pháp**: Test trên thiết bị thật hoặc resize browser

## Next Steps

1. **Test UI**: Sử dụng `MobileSliderTest` component
2. **Setup Backend**: Khởi động MongoDB và backend
3. **Login Admin**: Đăng nhập để quản lý slider
4. **Upload Images**: Thêm ảnh qua Cloudinary
5. **Test Real**: Sử dụng `MobileSlider` component thật

## Liên hệ
Nếu vẫn gặp vấn đề, kiểm tra:
- Console errors
- Network tab
- Backend logs
- Database connection















