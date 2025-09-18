'use client'

import styles from './MobileCategories.module.css'

export default function MobileCategories() {
    // Menu categories cho mobile với hình ảnh thực tế
    const categories = [
        {
            icon: '/assets/img/team-management.png',
            name: 'Setup Decor Tiệc Cho Bạn',
            alt: 'Icon setup tiệc'
        },
        {
            icon: '/assets/img/application.png',
            name: 'Ưu Đãi Combo Tiệc Cho Bạn',
            alt: 'Icon khác'
        },
        {
            icon: '/assets/img/box.png',
            name: 'Chuẩn Bị Quà Theo Yêu Cầu',
            alt: 'Icon quà tặng'
        },
        {
            icon: '/assets/img/tea-party.png',
            name: 'Đặt Tiệc Theo Yêu Cầu',
            alt: 'Icon tiệc trà'
        },
        {
            icon: '/assets/img/cherries.png',
            name: 'Trái Cây Tươi Cắt Sẵn',
            alt: 'Icon trái cây'
        },
        {
            icon: '/assets/img/cake.png',
            name: 'Bánh Kem/Ngọt',
            alt: 'Icon bánh ngọt'
        },
        {
            icon: '/assets/img/drink.png',
            name: 'Nước Ép Và Sinh Tố',
            alt: 'Icon nước ép'
        },
        {
            icon: '/assets/img/cherry-blossom.png',
            name: 'Đặt Hoa Tươi',
            alt: 'Icon hoa tươi'
        },

    ]

    return (
        <section className={styles.mobileCategories}>
            <div className={styles.categoriesContainer}>
                {categories.map((category, index) => (
                    <div
                        key={index}
                        className={styles.categoryItem}
                    >
                        <div className={styles.categoryIcon}>
                            <img
                                src={category.icon}
                                alt={category.alt}
                                className={styles.categoryImage}
                                loading="lazy"
                            />
                        </div>
                        <span className={styles.categoryName}>{category.name}</span>
                    </div>
                ))}
            </div>
        </section>
    )
}
