# Thiết Kế Giao Diện Màn Hình Xác Nhận Đơn Hàng - ShopeeFood Style

## Tổng Quan
Giao diện màn hình xác nhận đơn hàng được thiết kế lại hoàn toàn theo phong cách ShopeeFood, tối ưu hóa cho màn hình Vivo Y21s (720x1600px) và các kích thước màn hình khác nhau.

## Bảng Màu (Color Palette)
- **Cam chính**: `#FF5722` (Primary Orange)
- **Đỏ**: `#E74C3C` (Primary Red) 
- **Xám**: `#757575` (Gray)
- **Xám nhạt**: `#999999` (Light Gray)
- **Xanh dương**: `#3498DB` (Blue)
- **Vàng**: `#FFD700` (Gold - Flash Sale)
- **Nền**: `#F8F9FA` (Background)
- **Trắng**: `#FFFFFF` (White)

## Cấu Trúc Giao Diện

### 1. Header Section
```
┌─────────────────────────────────────┐
│ ← Xác nhận đơn hàng                │
└─────────────────────────────────────┘
```
- **Nút quay lại**: Mũi tên trái màu đỏ (#E74C3C)
- **Tiêu đề**: "Xác nhận đơn hàng" màu đỏ, căn giữa
- **Sticky header**: Luôn hiển thị khi cuộn

### 2. Địa Chỉ Giao Hàng
```
┌─────────────────────────────────────┐
│ 📍 11/32, Phạm Phú Thứ, Phường 11,│
│    Quận Tân Bình, TP. Hồ Chí Minh │
│    Vương Quang | 84354403574       │
│                    [Chỉnh sửa]     │
└─────────────────────────────────────┘
```
- **Icon**: Vị trí màu đỏ
- **Địa chỉ**: Màu đen, font 14px
- **Thông tin liên hệ**: Màu xám, font 14px
- **Nút chỉnh sửa**: Màu xanh dương, có hover effect

### 3. Thời Gian Giao Hàng
```
┌─────────────────────────────────────┐
│ 🕐 Giao ngay                       │
│    [Đổi sang hẹn giờ]             │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │ Ưu tiên - 19:29                │ │
│ │ Thêm 8.000₫ để nhận món sớm   │ │
│ │                    +8.000₫     │ │
│ └─────────────────────────────────┘ │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │ Tiêu chuẩn - 19:35             │ │
│ │                    0₫          │ │
│ └─────────────────────────────────┘ │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │ Tiết kiệm - 19:45              │ │
│ │ Phí giao hàng giảm 8.000₫     │ │
│ │                    -8.000₫     │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```
- **3 tùy chọn**: Ưu tiên, Tiêu chuẩn, Tiết kiệm
- **Tùy chọn được chọn**: Viền đỏ, nền hồng nhạt
- **Hover effect**: Viền xám đậm, nền xám nhạt

### 4. Thông Tin Nhà Hàng
```
┌─────────────────────────────────────┐
│ 🏪 Bún Bò Huế 149 - Bến Cát       │
└─────────────────────────────────────┘
```
- **Icon**: Cửa hàng màu đỏ
- **Tên nhà hàng**: Font đậm, màu đen

### 5. Chi Tiết Đơn Hàng
```
┌─────────────────────────────────────┐
│ ┌─────┐ 1 x Bún bò                │
│ │     │ Thịt bò / Nạm / Bắp      │
│ │     │ [FLASH SALE]              │
│ │     │ 29.000₫                   │
│ │     │ 45.000₫                   │
│ └─────┘                           │
│                    [-][1][+]       │
└─────────────────────────────────────┘
```
- **Hình ảnh**: 80x80px, bo góc 8px
- **Thẻ Flash Sale**: Nền vàng, chữ đen
- **Giá hiện tại**: Màu đỏ, font 18px, đậm
- **Giá gốc**: Gạch ngang, màu xám
- **Điều chỉnh số lượng**: Nút +/- với hover effect

### 6. Món Ăn Gợi Ý
```
┌─────────────────────────────────────┐
│ Khách đặt các món này cũng đặt thêm│
│                                    │
│ ┌─────┐ ┌─────┐ ┌─────┐           │
│ │     │ │     │ │     │           │
│ │     │ │     │ │     │           │
│ └─────┘ └─────┘ └─────┘           │
│ Tô Nạm Tô Nạm Tô Nạm             │
│ 45.000₫ 45.000₫ 45.000₫          │
│   [+]     [+]     [+]             │
└─────────────────────────────────────┘
```
- **Scroll ngang**: Hiển thị nhiều món gợi ý
- **Hình ảnh**: 80x80px, bo góc 8px
- **Nút thêm**: Hình tròn đỏ với dấu +

### 7. Chi Tiết Thanh Toán
```
┌─────────────────────────────────────┐
│ Chi tiết thanh toán                │
│                                    │
│ Tổng giá món (1 món):    29.000₫  │
│ Phí giao hàng (1.3 km):  16.000₫  │
│ Phí áp dụng:              6.000₫  │
│ ────────────────────────────────── │
│ Tổng thanh toán:          51.000₫  │
│                    Đã bao gồm thuế │
└─────────────────────────────────────┘
```
- **Tổng thanh toán**: Màu đỏ, font 18px, đậm
- **Gạch ngang**: Phân cách phần tổng
- **Ghi chú thuế**: Màu xám, font nhỏ, căn giữa

### 8. Voucher
```
┌─────────────────────────────────────┐
│ 🎫 Thêm voucher    [Chọn voucher >]│
└─────────────────────────────────────┘
```
- **Icon**: Ticket màu đỏ
- **Nút chọn**: Màu xám, có mũi tên

### 9. Thưởng Tài Xế
```
┌─────────────────────────────────────┐
│ 💰 Thưởng cho Tài xế              │
│                                    │
│ [Chưa có] [5K] [10K] [15K] [Khác]│
│                                    │
│ [Nhập số tiền tip (VNĐ)]          │
│ Tip tối thiểu 1.000₫              │
└─────────────────────────────────────┘
```
- **5 tùy chọn**: Dạng pill button
- **Tùy chọn được chọn**: Nền đỏ, chữ trắng
- **Input tùy chỉnh**: Hiển thị khi chọn "Khác"

### 10. Phương Thức Thanh Toán
```
┌─────────────────────────────────────┐
│ Phương thức thanh toán khác        │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │ ShopeePay • VCB                │ │
│ │ 100 Xu                         │ │
│ │                    ✓           │ │
│ └─────────────────────────────────┘ │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │ Tiền mặt                       │ │
│ │                                │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```
- **2 phương thức**: ShopeePay và Tiền mặt
- **Phương thức được chọn**: Viền đỏ, nền hồng nhạt
- **Dấu tích**: Hình tròn đỏ với dấu ✓

### 11. Ghi Chú
```
┌─────────────────────────────────────┐
│ 📝 Ghi chú                         │
│                                    │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │ Ghi chú cho shop...             │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```
- **Textarea**: 3 dòng, bo góc 8px
- **Focus state**: Viền đỏ với shadow

### 12. Điều Khoản
```
┌─────────────────────────────────────┐
│ Bằng việc nhấn "Đặt đơn", bạn     │
│ đồng ý tuân theo Điều khoản dịch  │
│ vụ và Quy chế của ShopeeFood.     │
└─────────────────────────────────────┘
```
- **Text**: Màu xám, font nhỏ, căn giữa
- **Links**: Màu xanh dương, có underline khi hover

### 13. Nút Đặt Đơn (Fixed Bottom)
```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │      Đặt đơn - 51.000₫         │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```
- **Fixed position**: Luôn ở dưới cùng
- **Gradient**: Từ đỏ sang đỏ đậm
- **Shadow**: Tạo độ nổi 3D
- **Hover effect**: Nâng lên 2px, shadow đậm hơn

## Tối Ưu Hóa Responsive Design

### Vivo Y21s (720x1600px) - Màn Hình Chính
- **Font size**: 14-18px (Roboto)
- **Padding**: 16-20px
- **Margin**: 16px giữa các section
- **Border radius**: 12px
- **Shadow**: 0 2px 8px rgba(0,0,0,0.08)
- **Safe area**: Trừ notch ~100px

### Màn Hình 720p (480x960, 540x1200)
- **Font size**: Giảm xuống 12-14px
- **Padding**: Thu hẹp xuống 12px
- **Margin**: Giảm xuống 12px
- **Giữ nguyên**: Tỷ lệ card 1:1, border radius

### Màn Hình 1080p (1080x2400)
- **Font size**: Tăng lên 16-20px
- **Padding**: Tăng lên 20px
- **Margin**: Tăng lên 20px
- **Thêm**: 1 cột gợi ý món ăn
- **Giữ nguyên**: Kích thước nút lớn

## Material Design 3 Compliance

### Spacing System
- **Base unit**: 4dp
- **Section spacing**: 16dp (4 * 4dp)
- **Component spacing**: 8dp (2 * 4dp)
- **Text spacing**: 4dp (1 * 4dp)

### Typography Scale
- **Display**: 18px (Page title)
- **Headline**: 16px (Section titles)
- **Body**: 14px (Regular text)
- **Label**: 12px (Small text, notes)

### Component Heights
- **Touch targets**: Min 48dp x 48dp
- **Buttons**: 48dp height
- **Input fields**: 48dp height
- **Cards**: Auto height với min 80dp

## Performance Optimization

### Image Optimization
- **Lazy loading**: Sử dụng Intersection Observer
- **Compression**: Max 200x200px cho màn hình chính
- **Format**: WebP với fallback JPEG
- **Placeholder**: Skeleton loading

### Smooth Scrolling
- **Max content**: 2-3 màn hình
- **Virtual scrolling**: Cho danh sách dài
- **Debounced events**: Cho input fields
- **Optimized animations**: 60fps với CSS transforms

## Accessibility Features

### Contrast Ratios
- **Primary text**: 4.5:1 minimum
- **Secondary text**: 3:1 minimum
- **Interactive elements**: 3:1 minimum
- **Error states**: 4.5:1 minimum

### Screen Reader Support
- **Semantic HTML**: Proper heading hierarchy
- **ARIA labels**: Cho interactive elements
- **Focus indicators**: Visible focus states
- **Keyboard navigation**: Tab order logic

### Touch Accessibility
- **Touch targets**: Min 44dp x 44dp
- **Gesture support**: Swipe, pinch, tap
- **Haptic feedback**: Vibration patterns
- **Voice commands**: Basic voice control

## Dark Mode Support

### Color Mapping
- **Background**: #1A1A1A (Dark gray)
- **Surface**: #2D2D2D (Medium gray)
- **Border**: #404040 (Light gray)
- **Text**: #FFFFFF (White)
- **Secondary text**: #B0B0B0 (Light gray)

### Theme Switching
- **System preference**: `prefers-color-scheme: dark`
- **Manual toggle**: User preference storage
- **Smooth transition**: 200ms ease-in-out
- **Persistent state**: LocalStorage

## Browser Compatibility

### Modern Browsers
- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

### Fallback Support
- **CSS Grid**: Flexbox fallback
- **CSS Variables**: Static values fallback
- **Modern CSS**: PostCSS autoprefixer
- **ES6+**: Babel transpilation

## Testing Strategy

### Device Testing
- **Vivo Y21s**: Primary target (720x1600px)
- **iPhone SE**: Small screen (375x667px)
- **Samsung Galaxy**: Large screen (360x800px)
- **iPad**: Tablet (768x1024px)

### Performance Testing
- **Lighthouse**: Core Web Vitals
- **WebPageTest**: Loading times
- **Chrome DevTools**: Performance profiling
- **Real device**: Actual user experience

## Implementation Notes

### CSS Architecture
- **BEM methodology**: Block__Element--Modifier
- **CSS Modules**: Scoped styling
- **CSS Custom Properties**: Theme variables
- **Utility classes**: Spacing, typography

### JavaScript Features
- **React Hooks**: useState, useEffect, useMemo
- **Event handling**: Optimized callbacks
- **State management**: Local component state
- **API integration**: Axios with interceptors

### Build Optimization
- **Code splitting**: Route-based splitting
- **Tree shaking**: Unused code elimination
- **Bundle analysis**: Webpack bundle analyzer
- **Minification**: CSS/JS compression

## Future Enhancements

### Planned Features
- **Offline support**: Service Worker
- **Push notifications**: Order updates
- **Biometric auth**: Fingerprint/Face ID
- **AR preview**: Food visualization

### Performance Improvements
- **WebAssembly**: Complex calculations
- **Web Workers**: Background processing
- **Streaming**: Progressive loading
- **Caching**: Intelligent cache strategies

---

**Tác giả**: AI Assistant  
**Ngày tạo**: 2024  
**Phiên bản**: 1.0  
**Trạng thái**: Hoàn thành
