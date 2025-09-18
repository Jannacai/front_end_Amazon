# Mobile Slider Component

## Tổng quan

Mobile Slider là một component mới được tạo để hiển thị slider ảnh chỉ trên thiết bị mobile. Component này sẽ tự động ẩn trên desktop để tối ưu trải nghiệm người dùng.

## Tính năng chính

### 🎯 Frontend (Mobile Slider Component)
- **Tự động chuyển slide**: Chuyển slide mỗi 5 giây
- **Điều hướng thủ công**: Nút mũi tên trái/phải
- **Dots indicator**: Hiển thị vị trí slide hiện tại
- **Click action**: Mở link khi click vào slide (nếu có)
- **Responsive design**: Tối ưu cho mobile và tablet
- **Auto-hide trên desktop**: Ẩn hoàn toàn khi màn hình > 1200px

### 🔧 Backend (Admin Management)
- **Upload ảnh**: Hỗ trợ JPG, PNG, WebP (tối đa 5MB)
- **Quản lý nội dung**: Tiêu đề, mô tả, link
- **Thay đổi thứ tự**: Kéo thả để sắp xếp
- **Bật/tắt trạng thái**: Kích hoạt hoặc tạm dừng slider
- **Cloudinary integration**: Lưu trữ ảnh trên cloud

## Cấu trúc dự án

### Backend (BE_amazon)
```
src/
├── models/
│   └── mobileSlider.models.js          # Schema MongoDB
├── controllers/
│   └── mobileSliderController.js       # Logic xử lý API
└── routers/
    └── mobileSliderRoutes.js           # Định nghĩa routes
```

### Frontend (fe_amazon)
```
component/
├── MobileSlider/
│   ├── index.js                        # Export component
│   ├── MobileSlider.js                 # Component chính
│   └── MobileSlider.module.css        # Styles
└── admin/
    ├── AdminMobileSliderModal.js       # Modal quản lý
    └── AdminMobileSliderModal.module.css
```

## API Endpoints

### Public Routes (Không cần xác thực)
- `GET /api/mobile-slider/active` - Lấy slider đang hoạt động
- `PATCH /api/mobile-slider/:id/views` - Tăng lượt xem
- `PATCH /api/mobile-slider/:id/clicks` - Tăng lượt click

### Admin Routes (Cần xác thực)
- `GET /api/mobile-slider` - Lấy tất cả slider
- `GET /api/mobile-slider/:id` - Lấy slider theo ID
- `POST /api/mobile-slider` - Tạo slider mới
- `PUT /api/mobile-slider/:id` - Cập nhật slider
- `DELETE /api/mobile-slider/:id` - Xóa slider
- `PATCH /api/mobile-slider/:id/status` - Cập nhật trạng thái
- `PATCH /api/mobile-slider/reorder` - Thay đổi thứ tự

## Cách sử dụng

### 1. Thêm vào trang chính
```jsx
import MobileSlider from '../component/MobileSlider';

// Trong component
<MobileSlider />
```

### 2. Quản lý qua Admin Modal
```jsx
import AdminMobileSliderModal from '../component/admin/AdminMobileSliderModal';

const [showModal, setShowModal] = useState(false);

<AdminMobileSliderModal 
    isOpen={showModal}
    onClose={() => setShowModal(false)}
/>
```

### 3. Trang demo
Truy cập `/mobile-slider-demo` để test chức năng

## Responsive Breakpoints

- **Mobile (< 768px)**: Hiển thị đầy đủ, tối ưu touch
- **Tablet (768px - 1024px)**: Tăng kích thước, giữ nguyên chức năng
- **Desktop (> 1200px)**: Ẩn hoàn toàn

## Cấu hình

### Environment Variables
```env
# Backend
MONGODB_URI=mongodb://localhost:27017/amazon
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Cloudinary Folder
Ảnh slider sẽ được lưu trong folder `amazon_mobile_slider` trên Cloudinary

## Tính năng nâng cao

### Auto-play
- Tự động chuyển slide mỗi 5 giây
- Dừng khi hover hoặc tương tác
- Resume khi không tương tác

### Touch Support
- Swipe left/right để chuyển slide
- Touch-friendly buttons (44px minimum)
- Smooth animations

### Performance
- Lazy loading ảnh
- Optimized re-renders
- Memory leak prevention

## Troubleshooting

### Lỗi thường gặp

1. **Slider không hiển thị**
   - Kiểm tra API endpoint
   - Xác nhận có slider đang hoạt động
   - Kiểm tra console errors

2. **Ảnh không upload**
   - Kiểm tra Cloudinary credentials
   - Xác nhận file size < 5MB
   - Kiểm tra file format

3. **Responsive không hoạt động**
   - Kiểm tra CSS media queries
   - Xác nhận viewport meta tag
   - Test trên thiết bị thật



## Tương lai

### Planned Features
- [ ] Touch/swipe gestures
- [ ] Video support
- [ ] Analytics dashboard
- [ ] A/B testing
- [ ] Scheduled publishing
- [ ] Multi-language support

### Performance Improvements
- [ ] Image optimization
- [ ] Lazy loading
- [ ] Virtual scrolling
- [ ] Service worker caching

## Liên hệ

Nếu có vấn đề hoặc đề xuất, vui lòng tạo issue hoặc liên hệ team development.
