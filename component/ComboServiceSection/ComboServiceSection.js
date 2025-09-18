import React, { useState, useEffect, useRef } from 'react';
import styles from './ComboServiceSection.module.css';

// Dữ liệu combo items
const comboData = [
    {
        id: 1,
        mainImage: "/assets/img/cherries.png",
        subImages: ["/assets/img/drink.png", "/assets/img/cake.png"],
        title: "Combo Gia Đình"
    },
    {
        id: 2,
        mainImage: "/assets/img/90fba312bfcc108b85be44ea139bb2bb.jpg",
        subImages: ["/assets/img/team-management.png", "/assets/img/box.png"],
        title: "Combo Doanh Nghiệp"
    },
    {
        id: 3,
        mainImage: "/assets/img/wtein_1-1440x960.jpg",
        subImages: ["/assets/img/tea-party.png", "/assets/img/cherry-blossom.png"],
        title: "Combo Sự Kiện"
    },
    {
        id: 4,
        mainImage: "/assets/img/acorn-place-setting__04.jpg",
        subImages: ["/assets/img/maple-leaf.png", "/assets/img/flash-sale.png"],
        title: "Combo Đặc Biệt"
    },
    {
        id: 5,
        mainImage: "/assets/img/90fba312bfcc108b85be44ea139bb2bb.jpg",
        subImages: ["/assets/img/application.png", "/assets/img/box.png"],
        title: "Combo Premium"
    }
];

const ComboServiceSection = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const carouselRef = useRef(null);
    const autoPlayRef = useRef(null);
    const isUserInteractingRef = useRef(false);

    // Clear any existing auto-play interval
    const clearAutoPlay = () => {
        if (autoPlayRef.current) {
            clearInterval(autoPlayRef.current);
            autoPlayRef.current = null;
        }
    };

    // Start auto-play
    const startAutoPlay = () => {
        if (!isAutoPlaying || !carouselRef.current) return;

        clearAutoPlay(); // Clear any existing interval

        autoPlayRef.current = setInterval(() => {
            if (!isUserInteractingRef.current) {
                setCurrentIndex((prevIndex) => {
                    const nextIndex = prevIndex === comboData.length - 1 ? 0 : prevIndex + 1;
                    return nextIndex;
                });
            }
        }, 4000); // Chuyển mỗi 4 giây
    };

    // Auto-play functionality
    useEffect(() => {
        if (isAutoPlaying) {
            startAutoPlay();
        } else {
            clearAutoPlay();
        }

        return () => clearAutoPlay();
    }, [isAutoPlaying, comboData.length]);

    // Scroll to current slide when index changes
    useEffect(() => {
        if (carouselRef.current && !isUserInteractingRef.current) {
            const scrollAmount = currentIndex * carouselRef.current.offsetWidth;
            carouselRef.current.scrollTo({
                left: scrollAmount,
                behavior: 'smooth'
            });
        }
    }, [currentIndex]);

    const goToSlide = (index) => {
        isUserInteractingRef.current = true;
        setCurrentIndex(index);

        // Re-enable auto-play after user interaction
        setTimeout(() => {
            isUserInteractingRef.current = false;
        }, 100);
    };

    // Handle scroll events to update active dot
    const handleScroll = (e) => {
        const container = e.target;
        const scrollLeft = container.scrollLeft;
        const itemWidth = container.offsetWidth;
        const newIndex = Math.round(scrollLeft / itemWidth);

        if (newIndex !== currentIndex && newIndex >= 0 && newIndex < comboData.length) {
            isUserInteractingRef.current = true;
            setCurrentIndex(newIndex);

            // Re-enable auto-play after user stops scrolling
            setTimeout(() => {
                isUserInteractingRef.current = false;
            }, 5000);
        }
    };

    const handleMouseEnter = () => {
        isUserInteractingRef.current = true;
    };

    const handleMouseLeave = () => {
        setTimeout(() => {
            isUserInteractingRef.current = false;
        }, 100);
    };

    const currentCombo = comboData[currentIndex];

    return (
        <section className={styles.comboServiceSection}>
            {/* Header với navigation */}
            <div className={styles.header}>
                <div className={styles.titleSection}>
                    <h2 className={styles.title}>ĐỘI NGŨ VÀ DỊCH VỤ</h2>
                </div>

                {/* Dots indicator only */}
                <div className={styles.dotsContainer}>
                    <div className={styles.dots}>
                        {comboData.map((_, index) => (
                            <button
                                key={index}
                                className={`${styles.dot} ${index === currentIndex ? styles.active : ''}`}
                                onClick={() => goToSlide(index)}
                                aria-label={`Go to combo ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Combo Item Container với horizontal scroll */}
            <div
                ref={carouselRef}
                className={styles.carouselContainer}
                onScroll={handleScroll}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {comboData.map((combo, index) => (
                    <div
                        key={combo.id}
                        className={`${styles.comboItem} ${index === currentIndex ? styles.active : ''}`}
                    >
                        {/* Container cho nội dung chính */}
                        <div className={styles.contentContainer}>
                            {/* Bên trên - Hình ảnh ngang dài */}
                            <div className={styles.topSection}>
                                <div className={styles.largeImageContainer}>
                                    <img
                                        src={combo.mainImage}
                                        alt={combo.title}
                                        className={styles.largeImage}
                                        onError={(e) => {
                                            e.target.src = '/images/default-fruit.jpg';
                                        }}
                                    />
                                    {/* Combo title overlay */}
                                    <div className={styles.comboTitle}>
                                        <span>{combo.title}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Bên dưới - Hai hình ảnh ngang */}
                            <div className={styles.bottomSection}>
                                {/* Khối nền tối ưu */}
                                <div className={styles.backgroundBlock}></div>

                                {/* Container cho hai hình ảnh nhỏ */}
                                <div className={styles.smallImagesContainer}>
                                    <div className={styles.smallImageContainer}>
                                        <img
                                            src={combo.subImages[0]}
                                            alt={`${combo.title} phụ 1`}
                                            className={styles.smallImage}
                                            onError={(e) => {
                                                e.target.src = '/images/default-fruit.jpg';
                                            }}
                                        />
                                    </div>
                                    <div className={styles.smallImageContainer}>
                                        <img
                                            src={combo.subImages[1]}
                                            alt={`${combo.title} phụ 2`}
                                            className={styles.smallImage}
                                            onError={(e) => {
                                                e.target.src = '/images/default-fruit.jpg';
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        </section>
    );
};

export default ComboServiceSection;
