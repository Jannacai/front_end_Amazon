'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import styles from './Features.module.css'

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

export default function Features({ isMobile }) {
    const features = [
        {
            href: "/services/trai-cay-cat-san",
            image: "/images/Fruit-Platter_opt.jpg",
            alt: "Trái cây cắt sẵn",
            fallback: "🍎",
            title: "Trái Cây Cắt Sẵn",
            description: "Trái cây tươi ngon được cắt sẵn, tiện lợi và đảm bảo vệ sinh an toàn thực phẩm",
            className: styles.featureGreen
        },
        {
            href: "/services/hoa-tuoi",
            image: "/images/banh-ngot-4-1-600x948.jpg",
            alt: "Hoa tươi",
            fallback: "🌸",
            title: "Hoa Tươi",
            description: "Hoa tươi đẹp từ các vườn hoa uy tín, phù hợp trang trí và làm quà tặng",
            className: styles.featurePink
        },
        {
            href: "/services/banh-ngot",
            image: "/images/pngtree-delicious-chestnut-cake-picture-image_2236044.jpg",
            alt: "Bánh ngọt",
            fallback: "🧁",
            title: "Bánh Ngọt",
            description: "Bánh ngọt thơm ngon, đa dạng mẫu mã, phù hợp cho mọi dịp lễ hội và tiệc tùng",
            className: styles.featureOrange
        },
        {
            href: "/services/decor-tiec-cong-ty",
            image: "/images/tiec-tra-teabreak.jpg",
            alt: "Decor setup tiệc công ty",
            fallback: "🏢",
            title: "Decor Setup Tiệc Công Ty",
            description: "Dịch vụ trang trí và setup tiệc công ty chuyên nghiệp, tạo không gian sang trọng",
            className: styles.featureBlue
        },
        {
            href: "/services/decor-tiec-ca-nhan",
            image: "/images/tiec-nhe-su-kien-hoi-nghi-nen-chon-teabreak-hay-finger-food-7-1920x1440.jpg",
            alt: "Decor setup tiệc cá nhân",
            fallback: "🏠",
            title: "Decor Setup Tiệc Cá Nhân/Gia Đình",
            description: "Trang trí tiệc sinh nhật, kỷ niệm gia đình ấm cúng, tạo kỷ niệm đáng nhớ",
            className: styles.featurePurple
        },
        {
            href: "/services/tiec-ngot-man",
            image: "/images/table-with-display-fruit-pastries-it_931576-19700.avif",
            alt: "Tiệc ngọt mặn theo yêu cầu",
            fallback: "🍽️",
            title: "Tiệc Ngọt/Mặn Theo Yêu Cầu",
            description: "Phục vụ tiệc buffet ngọt và mặn theo yêu cầu, menu đa dạng phù hợp mọi sở thích",
            className: styles.featureRed
        }
    ]

    return (
        <div className='container'>
            <section className={styles.features}>
                {features.map((feature, index) => (
                    <Link key={index} href={feature.href} className={`${styles.feature} ${feature.className}`}>
                        <div className={styles.featureImageContainer}>
                            <ImageWithFallback
                                src={feature.image}
                                alt={feature.alt}
                                fallback={feature.fallback}
                                className={styles.featureImage}
                                isMobile={isMobile}
                            />
                        </div>
                        <div className={styles.featureContent}>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </div>
                    </Link>
                ))}
            </section>
        </div>
    )
}
