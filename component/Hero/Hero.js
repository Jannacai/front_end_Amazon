'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import styles from './Hero.module.css'

// Component để hiển thị hình ảnh với fallback emoji
function ImageWithFallback({ src, alt, fallback, className, isMobile = false }) {
    const [hasError, setHasError] = useState(false)
    const [isLoading, setIsLoading] = useState(true)

    const handleError = () => {
        setHasError(true)
        setIsLoading(false)
    }

    const handleLoad = () => {
        setIsLoading(false)
    }

    if (hasError) {
        return <div className={className}>{fallback}</div>
    }

    // Kích thước ảnh phù hợp cho mobile và desktop - giảm kích thước
    const imageWidth = isMobile ? 280 : 120
    const imageHeight = isMobile ? 200 : 120

    return (
        <div className={`${className} ${isLoading ? 'loading' : 'loaded'}`}>
            <Image
                src={src}
                alt={alt}
                width={imageWidth}
                height={imageHeight}
                className={`${className} ${isLoading ? 'loading' : 'loaded'}`}
                onError={handleError}
                onLoad={handleLoad}
                priority
                quality={90}
                sizes={isMobile ? "280px" : "120px"}
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxAAPwCdABmX/9k="
            />
            {isLoading && (
                <div className="loading-overlay">
                    <div className="loading-spinner"></div>
                </div>
            )}
        </div>
    )
}

export default function Hero({ isMobile }) {
    const [currentSlide, setCurrentSlide] = useState(0)
    const [touchStart, setTouchStart] = useState(null)
    const [touchEnd, setTouchEnd] = useState(null)
    const [showScrollHint, setShowScrollHint] = useState(false)
    const [showScrollLeft, setShowScrollLeft] = useState(false)
    const [showScrollRight, setShowScrollRight] = useState(false)
    const [scrollProgress, setScrollProgress] = useState(0)
    const slidesRowRef = useRef(null)

    // Touch handlers cho mobile slider
    const onTouchStart = (e) => {
        setTouchEnd(null)
        setTouchStart(e.targetTouches[0].clientX)
    }

    const onTouchMove = (e) => {
        setTouchEnd(e.targetTouches[0].clientX)
    }

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return

        const distance = touchStart - touchEnd
        const isLeftSwipe = distance > 50
        const isRightSwipe = distance < -50

        if (isLeftSwipe) {
            nextSlide()
        } else if (isRightSwipe) {
            prevSlide()
        }
    }

    // Scroll handlers cho scroll ngang thủ công
    const handleScroll = () => {
        if (!slidesRowRef.current) return

        const { scrollLeft, scrollWidth, clientWidth } = slidesRowRef.current
        const maxScroll = scrollWidth - clientWidth

        // Tính toán scroll progress
        const progress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0
        setScrollProgress(progress)

        // Hiển thị/ẩn nút scroll left/right
        setShowScrollLeft(scrollLeft > 0)
        setShowScrollRight(scrollLeft < maxScroll)

        // Tính toán slide hiện tại dựa trên scroll position
        const slideWidth = clientWidth
        const currentSlideIndex = Math.round(scrollLeft / slideWidth)
        if (currentSlideIndex !== currentSlide) {
            setCurrentSlide(currentSlideIndex)
        }
    }

    // Scroll to slide cụ thể
    const scrollToSlide = (slideIndex) => {
        if (!slidesRowRef.current) return

        const slideWidth = slidesRowRef.current.clientWidth
        const scrollPosition = slideIndex * slideWidth

        slidesRowRef.current.scrollTo({
            left: scrollPosition,
            behavior: 'smooth'
        })

        setCurrentSlide(slideIndex)
        triggerHapticFeedback()
    }

    // Scroll left/right
    const scrollLeft = () => {
        if (!slidesRowRef.current) return

        const currentScroll = slidesRowRef.current.scrollLeft
        const slideWidth = slidesRowRef.current.clientWidth
        const targetScroll = Math.max(0, currentScroll - slideWidth)

        slidesRowRef.current.scrollTo({
            left: targetScroll,
            behavior: 'smooth'
        })
    }

    const scrollRight = () => {
        if (!slidesRowRef.current) return

        const currentScroll = slidesRowRef.current.scrollLeft
        const slideWidth = slidesRowRef.current.clientWidth
        const maxScroll = slidesRowRef.current.scrollWidth - slidesRowRef.current.clientWidth
        const targetScroll = Math.min(maxScroll, currentScroll + slideWidth)

        slidesRowRef.current.scrollTo({
            left: targetScroll,
            behavior: 'smooth'
        })
    }

    // Thêm haptic feedback cho mobile (nếu hỗ trợ)
    const triggerHapticFeedback = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(50)
        }
    }

    const handleSlideChange = (newSlide) => {
        // Thêm hiệu ứng slide out cho slide hiện tại
        const currentSlideElement = document.querySelector(`.${styles.mobileSlideItem}`);
        if (currentSlideElement) {
            currentSlideElement.classList.add(styles.slideOut);
        }

        // Chuyển slide sau khi animation hoàn thành
        setTimeout(() => {
            setCurrentSlide(newSlide);

            // Thêm hiệu ứng slide in cho slide mới
            setTimeout(() => {
                const newSlideElement = document.querySelector(`.${styles.mobileSlideItem}`);
                if (newSlideElement) {
                    newSlideElement.classList.add(styles.slideIn);
                }
            }, 50);
        }, 250);

        triggerHapticFeedback();
    }

    const handleNextSlide = () => {
        const next = (currentSlide + 1) % slides.length
        handleSlideChange(next)
    }

    const handlePrevSlide = () => {
        const prev = (currentSlide - 1 + slides.length) % slides.length
        handleSlideChange(prev)
    }

    const slides = [
        {
            image: '/images/Fruit-Platter_opt.jpg',
            alt: 'Trái cây tươi ngon',
            text: 'Trái Cây Tươi Ngon',
            description: 'Trái cây tươi ngon, chất lượng cao từ các vườn cây uy tín',
            fallback: '🍎',
            miniImages: [
                { image: '/images/Fruit-Platter_opt.jpg', emoji: '🍎' },
                { image: '/images/fruit-platters-768x768.jpg', emoji: '🍏' },
                { image: '/images/table-with-display-fruit-pastries-it_931576-19700.avif', emoji: '🍊' }
            ]
        },
        {
            image: '/images/banh-ngot-4-1-600x948.jpg',
            alt: 'Bánh tiệc trà',
            text: 'Bánh Tiệc Trà Cao Cấp',
            description: 'Bánh tiệc trà thơm ngon, phục vụ các buổi tiệc sang trọng',
            fallback: '🧁',
            miniImages: [
                { image: '/images/banh-ngot-4-1-600x948.jpg', emoji: '🧁' },
                { image: '/images/pngtree-delicious-chestnut-cake-picture-image_2236044.jpg', emoji: '🎂' },
                { image: '/images/concept-chup-anh-mon-an-chum-anh-banh-ngot-nhin-la-me-ma00133.jpg', emoji: '🍰' }
            ]
        },
        {
            image: '/images/nuoc-ep-trai-cay-00-min.jpg',
            alt: 'Nước ép trái cây',
            text: 'Nước Ép Trái Cây Tươi',
            description: 'Nước ép trái cây tươi ngon, giàu vitamin và dinh dưỡng',
            fallback: '🥤',
            miniImages: [
                { image: '/images/nuoc-ep-trai-cay-00-min.jpg', emoji: '🥤' },
                { image: '/images/pngtree-juice-fresh-oranges-orange-juice-fruit-nutrition-photographs-image_858744.jpg', emoji: '🍹' },
                { image: '/images/uong-nuoc-ep-1.webp', emoji: '🧃' }
            ]
        },
        {
            image: '/images/tiec-tra-teabreak.jpg',
            alt: 'Tiệc tea break',
            text: 'Dịch Vụ Tea Break',
            description: 'Dịch vụ tea break chuyên nghiệp cho các sự kiện',
            fallback: '☕',
            miniImages: [
                { image: '/images/tiec-tra-teabreak.jpg', emoji: '☕' },
                { image: '/images/tiec-nhe-su-kien-hoi-nghi-nen-chon-teabreak-hay-finger-food-7-1920x1440.jpg', emoji: '🍪' },
                { image: '/images/catering-food-table-wedding-day-flowers-beautiful-317419680.webp', emoji: '🧁' }
            ]
        },
        {
            image: '/images/pngtree-delicious-chestnut-cake-picture-image_2236044.jpg',
            alt: 'Bánh chủ đề đặc biệt',
            text: 'Bánh Chủ Đề Đặc Biệt',
            description: 'Bánh thiết kế theo chủ đề, phù hợp mọi dịp lễ hội',
            fallback: '🎃',
            miniImages: [
                { image: '/images/pngtree-delicious-chestnut-cake-picture-image_2236044.jpg', emoji: '🎃' },
                { image: '/images/concept-chup-anh-mon-an-chum-anh-banh-ngot-nhin-la-me-ma00133.jpg', emoji: '🎄' },
                { image: '/images/banh-ngot-4-1-600x948.jpg', emoji: '🧁' }
            ]
        },
        {
            image: '/images/table-with-display-fruit-pastries-it_931576-19700.avif',
            alt: 'Hộp quà rau câu',
            text: 'Hộp Quà Rau Câu Cao Cấp',
            description: 'Hộp quà rau câu sen đá, món quà ý nghĩa cho người thân',
            fallback: '🎁',
            miniImages: [
                { image: '/images/table-with-display-fruit-pastries-it_931576-19700.avif', emoji: '🎁' },
                { image: '/images/background-party-appetizers-wooden-sticks-155131911.webp', emoji: '🍮' },
                { image: '/images/catering-food-table-wedding-day-flowers-beautiful-317419680.webp', emoji: '🧁' }
            ]
        }
    ]

    // Auto slide cho mobile với hiệu ứng lật (có thể tắt)
    useEffect(() => {
        if (!isMobile) return; // Chỉ chạy trên mobile

        const mobileSlideTimer = setInterval(() => {
            setCurrentSlide((prevSlide) => {
                const nextSlide = (prevSlide + 1) % slides.length;
                return nextSlide;
            });
        }, 8000); // Thay đổi slide mỗi 8 giây

        return () => clearInterval(mobileSlideTimer);
    }, [slides.length, isMobile]);

    // Reset timer khi user tương tác
    useEffect(() => {
        if (!isMobile) return;

        const resetTimer = () => {
            // Reset auto-slide timer khi user touch
            setCurrentSlide(currentSlide);
        };

        // Add event listeners for user interaction
        const container = document.querySelector(`.${styles.mobileSlideContainer}`);
        if (container) {
            container.addEventListener('touchstart', resetTimer);
            container.addEventListener('click', resetTimer);
        }

        return () => {
            if (container) {
                container.removeEventListener('touchstart', resetTimer);
                container.removeEventListener('click', resetTimer);
            }
        };
    }, [currentSlide, isMobile]);

    // Hiển thị scroll hint sau 3 giây
    useEffect(() => {
        if (!isMobile) return

        const hintTimer = setTimeout(() => {
            setShowScrollHint(true)
        }, 3000)

        return () => clearTimeout(hintTimer)
    }, [isMobile])

    // Ẩn scroll hint sau 5 giây
    useEffect(() => {
        if (!showScrollHint) return

        const hideTimer = setTimeout(() => {
            setShowScrollHint(false)
        }, 5000)

        return () => clearTimeout(hideTimer)
    }, [showScrollHint])

    const goToSlide = (index) => {
        scrollToSlide(index)
    }

    const nextSlide = () => {
        handleNextSlide()
    }

    const prevSlide = () => {
        handlePrevSlide()
    }

    return (
        <div className='container'>
            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <div className={styles.heroText}>
                        <h1 className={`${styles.title} welcome-title`}>
                            Chào mừng đến với <span className={styles.highlight}>Hoa Quả Amazon</span>
                        </h1>
                        <p className={styles.description}>
                            Cung cấp những loại trái cây tươi ngon, chất lượng cao nhất từ các vườn cây uy tín
                        </p>
                        <button className={styles.ctaButton}>
                            Khám phá sản phẩm
                        </button>
                    </div>
                    <div className={styles.heroSlider}>

                        {isMobile ? (
                            // Mobile Slider - Hiển thị slide hiện tại với animation
                            <div className={styles.mobileSlider}>
                                {/* Progress Bar */}
                                <div
                                    className={styles.mobileSlideProgress}
                                    style={{
                                        width: `${((currentSlide + 1) / slides.length) * 100}%`,
                                        background: 'linear-gradient(90deg, #4caf50, #8bc34a)'
                                    }}
                                />

                                {/* Scroll Progress Bar */}
                                <div
                                    className={styles.mobileScrollProgress}
                                    style={{
                                        width: `${scrollProgress}%`,
                                        left: '0'
                                    }}
                                />

                                {/* Slide Counter */}
                                <div className={styles.mobileSlideCounter}>
                                    {currentSlide + 1} / {slides.length}
                                </div>

                                {/* Scroll Hint */}
                                {showScrollHint && (
                                    <div className={`${styles.mobileScrollHint} ${styles.show}`}>
                                        ←→
                                    </div>
                                )}

                                {/* Scroll Left Button */}
                                {showScrollLeft && (
                                    <button
                                        className={`${styles.mobileScrollLeft} ${styles.show}`}
                                        onClick={scrollLeft}
                                        aria-label="Scroll left"
                                    >
                                        ←
                                    </button>
                                )}

                                {/* Scroll Right Button */}
                                {showScrollRight && (
                                    <button
                                        className={`${styles.mobileScrollRight} ${styles.show}`}
                                        onClick={scrollRight}
                                        aria-label="Scroll right"
                                    >
                                        →
                                    </button>
                                )}

                                <div className={styles.mobileSlideContainer}>
                                    {/* Hiển thị slide hiện tại với animation */}
                                    <div
                                        className={styles.mobileSlidesRow}
                                        ref={slidesRowRef}
                                        onScroll={handleScroll}
                                        onTouchStart={onTouchStart}
                                        onTouchMove={onTouchMove}
                                        onTouchEnd={onTouchEnd}
                                    >
                                        {slides.map((slide, index) => (
                                            <div
                                                key={index}
                                                className={`${styles.mobileSlideItem} ${currentSlide === index ? styles.active : ''}`}
                                            >
                                                <div className={styles.mobileSlideImage}>
                                                    <ImageWithFallback
                                                        src={slide.image}
                                                        alt={slide.alt}
                                                        fallback={slide.fallback}
                                                        className={styles.mobileImage}
                                                        isMobile={true}
                                                    />
                                                </div>
                                                <div className={styles.mobileSlideContent}>
                                                    <h3 className={styles.mobileSlideTitle}>
                                                        {slide.text}
                                                    </h3>
                                                    <p className={styles.mobileSlideDescription}>
                                                        {slide.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Mobile Navigation */}
                                <div className={styles.mobileSliderNav}>
                                    <div className={styles.mobileSlideIndicator}>
                                        {slides.map((_, index) => (
                                            <span
                                                key={index}
                                                className={`${styles.mobileIndicator} ${currentSlide === index ? styles.mobileActive : ''}`}
                                                onClick={() => goToSlide(index)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Desktop Slider - 3 Parallel Tilted Images (giữ nguyên)
                            <div className={styles.sliderContainer}>
                                {/* 3 Parallel Tilted Images */}
                                <div key={currentSlide} className={styles.parallelImagesContainer}>
                                    {slides[currentSlide].miniImages.slice(0, 3).map((img, index) => (
                                        <div
                                            key={`${currentSlide}-${index}`}
                                            className={`${styles.parallelImage} ${styles[`parallelImage${index + 1}`]}`}
                                            style={{
                                                backgroundImage: `url(${img.image})`,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center',
                                                backgroundRepeat: 'no-repeat'
                                            }}
                                        >
                                            <div className={styles.imageOverlay}>
                                                <div className={styles.imageContent}>
                                                    <span className={styles.imageEmoji}>{img.emoji}</span>
                                                    <div className={styles.imageText}>
                                                        <h3>{slides[currentSlide].text}</h3>
                                                        <p>{slides[currentSlide].description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Desktop Dots - chỉ hiển thị trên desktop */}
                        {!isMobile && (
                            <div className={styles.sliderDots}>
                                {slides.map((_, dotIndex) => (
                                    <span
                                        key={dotIndex}
                                        className={`${styles.dot} ${currentSlide === dotIndex ? styles.active : ''}`}
                                        onClick={() => goToSlide(dotIndex)}
                                    ></span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
