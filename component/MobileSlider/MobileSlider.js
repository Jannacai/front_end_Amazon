import { useState, useEffect, useCallback } from 'react';
import styles from './MobileSlider.module.css';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const MobileSlider = () => {
    // State cho slider
    const [sliders, setSliders] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // State cho touch/swipe functionality
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    // State cho image loading
    const [loadedImages, setLoadedImages] = useState(new Set());
    const [imageLoadError, setImageLoadError] = useState(new Set());

    // Giới hạn tối đa 10 hình ảnh để tối ưu performance
    const MAX_SLIDES = 10;

    // Lấy danh sách slider đang hoạt động
    const fetchSliders = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/api/mobile-slider/active');
            if (response.data && response.data.success) {
                // Giới hạn tối đa 10 hình ảnh để tối ưu performance
                const limitedSliders = response.data.mobileSliders.slice(0, MAX_SLIDES);
                setSliders(limitedSliders);
                // Reset về slide đầu tiên khi có dữ liệu mới
                setCurrentIndex(0);
            } else {
                setSliders([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi tải slider:', err);
            setError('Không thể tải slider');
            setSliders([]);
        } finally {
            setLoading(false);
        }
    }, []);

    // Tự động chuyển slide
    useEffect(() => {
        if (sliders.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) =>
                prevIndex === sliders.length - 1 ? 0 : prevIndex + 1
            );
        }, 5000); // Chuyển slide mỗi 5 giây

        return () => clearInterval(interval);
    }, [sliders.length]);

    // Xử lý click vào slide
    const handleSlideClick = async (slider) => {
        if (slider.link) {
            // Tăng số lượt click
            try {
                await api.patch(`/api/mobile-slider/${slider._id}/clicks`);
            } catch (err) {
                console.error('Không thể tăng lượt click:', err);
            }

            // Mở link
            window.open(slider.link, '_blank');
        }
    };

    // Xử lý chuyển slide thủ công
    const goToSlide = (index) => {
        setCurrentIndex(index);
    };

    // Xử lý touch/swipe events
    const handleTouchStart = (e) => {
        setIsDragging(true);
        setStartX(e.touches[0].pageX - e.currentTarget.offsetLeft);
        setScrollLeft(e.currentTarget.scrollLeft);
    };

    const handleTouchMove = (e) => {
        if (!isDragging) return;
        // Không gọi preventDefault() để tránh lỗi passive event listener
        const x = e.touches[0].pageX - e.currentTarget.offsetLeft;
        const walk = (x - startX) * 2;
        e.currentTarget.scrollLeft = scrollLeft - walk;
    };

    const handleTouchEnd = (e) => {
        if (!isDragging) return;
        setIsDragging(false);

        const endX = e.changedTouches[0].pageX - e.currentTarget.offsetLeft;
        const diff = startX - endX;
        const threshold = 50; // Ngưỡng để xác định swipe

        if (Math.abs(diff) > threshold) {
            if (diff > 0 && currentIndex < sliders.length - 1) {
                // Swipe trái -> chuyển slide tiếp theo
                setCurrentIndex(currentIndex + 1);
            } else if (diff < 0 && currentIndex > 0) {
                // Swipe phải -> chuyển slide trước
                setCurrentIndex(currentIndex - 1);
            }
        }
    };

    // Xử lý mouse events cho desktop
    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.pageX - e.currentTarget.offsetLeft);
        setScrollLeft(e.currentTarget.scrollLeft);
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - e.currentTarget.offsetLeft;
        const walk = (x - startX) * 2;
        e.currentTarget.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = (e) => {
        if (!isDragging) return;
        setIsDragging(false);

        const endX = e.pageX - e.currentTarget.offsetLeft;
        const diff = startX - endX;
        const threshold = 50;

        if (Math.abs(diff) > threshold) {
            if (diff > 0 && currentIndex < sliders.length - 1) {
                setCurrentIndex(currentIndex + 1);
            } else if (diff < 0 && currentIndex > 0) {
                setCurrentIndex(currentIndex - 1);
            }
        }
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    // Xử lý image loading
    const handleImageLoad = (imageId) => {
        setLoadedImages(prev => new Set(prev).add(imageId));
    };

    const handleImageError = (imageId) => {
        setImageLoadError(prev => new Set(prev).add(imageId));
    };

    // Preload hình ảnh cho slide tiếp theo
    const preloadNextImage = useCallback(() => {
        if (sliders.length <= 1) return;

        const nextIndex = (currentIndex + 1) % sliders.length;
        const nextSlider = sliders[nextIndex];

        if (nextSlider && !loadedImages.has(nextSlider._id)) {
            const img = new Image();
            img.src = nextSlider.imageUrl;
            img.onload = () => handleImageLoad(nextSlider._id);
            img.onerror = () => handleImageError(nextSlider._id);
        }
    }, [currentIndex, sliders, loadedImages]);

    // Load sliders khi component mount
    useEffect(() => {
        fetchSliders();
    }, [fetchSliders]);

    // Tăng lượt xem khi slide hiển thị
    useEffect(() => {
        if (sliders[currentIndex]) {
            const incrementViews = async () => {
                try {
                    await api.patch(`/api/mobile-slider/${sliders[currentIndex]._id}/views`);
                } catch (err) {
                    console.error('Không thể tăng lượt xem:', err);
                }
            };
            incrementViews();
        }
    }, [currentIndex, sliders]);

    // Preload hình ảnh cho slide tiếp theo
    useEffect(() => {
        preloadNextImage();
    }, [preloadNextImage]);

    if (loading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.loading}>Đang tải slider...</div>
            </div>
        );
    }

    if (error || sliders.length === 0) {
        return null; // Không hiển thị gì nếu có lỗi hoặc không có slider
    }

    return (
        <div className={styles.sliderWrapper}>
            <div className={styles.sliderContainer}>
                {/* Slider chính */}
                <div className={styles.slider}>
                    <div
                        className={styles.slideWrapper}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseLeave}
                        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    >
                        {sliders.map((slider, index) => (
                            <div
                                key={slider._id}
                                className={`${styles.slide} ${index === currentIndex ? styles.active : ''}`}
                                style={{
                                    transform: `translateX(-${currentIndex * 100}%)`
                                }}
                                onClick={() => !isDragging && handleSlideClick(slider)}
                            >
                                <img
                                    src={slider.imageUrl}
                                    alt={slider.title || `Slide ${index + 1}`}
                                    className={`${styles.slideImage} ${loadedImages.has(slider._id) ? styles.imageLoaded : ''
                                        }`}
                                    loading={index <= 1 ? "eager" : "lazy"}
                                    decoding="async"
                                    onError={(e) => {
                                        handleImageError(slider._id);
                                        e.target.src = '/images/default-slider.jpg';
                                    }}
                                    onLoad={(e) => {
                                        handleImageLoad(slider._id);
                                        e.target.style.opacity = '1';
                                    }}
                                />

                                {/* Overlay với thông tin */}
                                {(slider.title || slider.description) && (
                                    <div className={styles.slideOverlay}>
                                        {slider.title && (
                                            <h3 className={styles.slideTitle}>{slider.title}</h3>
                                        )}
                                        {slider.description && (
                                            <p className={styles.slideDescription}>{slider.description}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>


                </div>

                {/* Dots indicator */}
                {sliders.length > 1 && (
                    <div className={styles.dotsContainer}>
                        {sliders.map((_, index) => (
                            <button
                                key={index}
                                className={`${styles.dot} ${index === currentIndex ? styles.activeDot : ''}`}
                                onClick={() => goToSlide(index)}
                                aria-label={`Chuyển đến slide ${index + 1}`}
                            />
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default MobileSlider;
