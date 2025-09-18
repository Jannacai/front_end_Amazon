import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './NguyenHanhSection.module.css';

const NguyenHanhSection = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    // Hiệu ứng active tự động xoay vòng
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveIndex((prevIndex) => (prevIndex + 1) % nguHanhItems.length);
        }, 2000); // Mỗi 2 giây chuyển đổi

        return () => clearInterval(interval); // Cleanup khi component unmount
    }, []);

    const handleOrder = (elementName) => {
        console.log(`Đặt tiệc theo mệnh ${elementName}`);
        // Redirect to specific element page
        const elementRoutes = {
            'Kim': '/kim',
            'Mộc': '/moc',
            'Thủy': '/thuy',
            'Hỏa': '/hoa',
            'Thổ': '/tho'
        };

        if (elementRoutes[elementName]) {
            window.location.href = elementRoutes[elementName];
        }
    };

    const nguHanhItems = [
        {
            id: 1,
            name: 'Kim',
            title: 'Kim',
            description: 'Trong lòng đất ẩn chứa khoáng vật và kim loại quý',
            image: '/assets/img/computer.png', // Hình ảnh hộp đựng cho mệnh Kim
            elementClass: 'kim'
        },
        {
            id: 2,
            name: 'Mộc',
            title: 'Mộc',
            description: 'Gỗ chảy sinh ra lửa',
            image: '/assets/img/forest.png', // Hình ảnh rừng cho mệnh Mộc
            elementClass: 'moc'
        },
        {
            id: 3,
            name: 'Thủy',
            title: 'Thủy',
            description: 'Nước nuôi dưỡng cây trồng',
            image: '/assets/img/drop.png', // Hình ảnh giọt nước cho mệnh Thủy
            elementClass: 'thuy'
        },
        {
            id: 4,
            name: 'Hỏa',
            title: 'Hỏa',
            description: 'Lửa cháy hết thành tro, tro ở đây là Thổ',
            image: '/assets/img/fire.png', // Hình ảnh lửa cho mệnh Hỏa
            elementClass: 'hoa'
        },
        {
            id: 5,
            name: 'Thổ',
            title: 'Thổ',
            description: 'Trong lòng đất ẩn chứa khoáng vật và kim loại quý',
            image: '/assets/img/earth.png', // Hình ảnh trái đất cho mệnh Thổ
            elementClass: 'tho'
        }
    ];

    return (
        <section className={styles.nguyenHanhSection}>
            <div className={styles.container}>
                <h2 className={styles.sectionTitle}>Đặt Tiệc Theo Mệnh</h2>
                <p className={styles.sectionDescription}>
                    Chúng tôi sẽ phục vụ bạn tận tâm nhất
                </p>

                <div className={styles.nguHanhGrid}>
                    {/* Vẽ đường kết nối ngũ giác */}
                    <svg className={styles.pentagonLines} viewBox="0 0 700 700">
                        <defs>
                            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style={{ stopColor: '#d63031', stopOpacity: 0.6 }} />
                                <stop offset="50%" style={{ stopColor: '#e17055', stopOpacity: 0.8 }} />
                                <stop offset="100%" style={{ stopColor: '#d63031', stopOpacity: 0.6 }} />
                            </linearGradient>
                        </defs>
                        {/* Đường kết nối giữa các đỉnh ngũ giác đều - mở rộng */}
                        <polygon
                            points="350,150 541,288 467,514 233,514 159,288"
                            fill="none"
                            stroke="url(#lineGradient)"
                            strokeWidth="4"
                            strokeDasharray="12,6"
                            strokeLinecap="round"
                        />
                    </svg>

                    {nguHanhItems.map((item, index) => (
                        <div
                            key={item.id}
                            className={`${styles.nguHanhItem} ${styles[`item${index + 1}`]} ${index === activeIndex ? `${styles.active} ${styles[item.elementClass]}` : styles[item.elementClass]}`}
                            onClick={() => handleOrder(item.name)}
                        >
                            <div className={styles.imageContainer}>
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className={styles.nguHanhImage}
                                    onError={(e) => {
                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ilrDilaUg5ZKM5LqkPC90ZXh0Pgo8L3N2Zz4='; // SVG placeholder
                                    }}
                                />
                            </div>
                            <button
                                className={`${styles.orderButton} ${styles[item.elementClass]}`}
                                onClick={(e) => {
                                    e.stopPropagation(); // Ngăn event bubbling
                                    handleOrder(item.name);
                                }}
                            >
                                Đặt ngay
                            </button>
                        </div>
                    ))}
                </div>

                {/* Navigation to individual element pages */}
                <section className={styles.elementNavigation}>
                    <h2 className={styles.navigationTitle}>Đặt tiệc và khám phá chi tiết</h2>
                    <div className={styles.elementLinks}>
                        {nguHanhItems.map((item) => (
                            <div
                                key={`nav-${item.id}`}
                                className={`${styles.elementLink} ${styles[item.elementClass]}`}
                                onClick={() => handleOrder(item.name)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className={styles.linkIcon}>
                                    <img src={item.image} alt={item.name} />
                                </div>
                                <div className={styles.linkContent}>
                                    <h3>{item.name}</h3>
                                    <p>Xem chi tiết</p>
                                    <span className={styles.linkArrow}><i className="fa-solid fa-chevron-right"></i></span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </section>
    );
};

export default NguyenHanhSection;
