import React, { useState, useEffect, useCallback } from 'react';
import styles from './FlashSale.module.css';
import axios from 'axios';
import { useAuth, useCart } from '../../contexts';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const FlashSale = () => {
    const [flashSales, setFlashSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeRemaining, setTimeRemaining] = useState(0);

    const { user, isAuthenticated } = useAuth();
    const { addToCart } = useCart();

    // Lấy danh sách flash sale đang hoạt động
    const fetchFlashSales = useCallback(async () => {
        try {
            console.log('🔄 Bắt đầu fetch flash sales...');
            setLoading(true);
            setError('');

            const response = await api.get('/api/flash-sale/active');
            console.log('📡 API Response:', response.data);

            if (response.data && response.data.success) {
                console.log('✅ Flash sales data:', response.data.flashSales);
                setFlashSales(response.data.flashSales);

                // Tính thời gian còn lại của flash sale đầu tiên
                if (response.data.flashSales.length > 0) {
                    const firstFlashSale = response.data.flashSales[0];
                    const endTime = new Date(firstFlashSale.endTime);
                    const now = new Date();
                    const remaining = endTime - now;
                    setTimeRemaining(Math.max(0, remaining));
                    console.log('⏰ Time remaining:', remaining, 'ms');
                }
            } else {
                console.log('❌ API response không thành công:', response.data);
                setFlashSales([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi tải flash sale:', err);
            setError('Không thể tải flash sale');
            setFlashSales([]);
        } finally {
            setLoading(false);
            console.log('🏁 Fetch flash sales hoàn thành');
        }
    }, []);

    // Countdown timer
    useEffect(() => {
        if (timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                const newTime = prev - 1000;
                if (newTime <= 0) {
                    // Refresh flash sales khi hết thời gian
                    fetchFlashSales();
                    return 0;
                }
                return newTime;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining, fetchFlashSales]);

    // Format thời gian còn lại
    const formatTimeRemaining = (milliseconds) => {
        if (milliseconds <= 0) return '00:00:00';

        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    // Xử lý click vào sản phẩm flash sale
    const handleFlashSaleClick = (flashSale) => {
        console.log('Click vào flash sale:', flashSale.title);
        // Có thể thêm navigation hoặc mở modal chi tiết sau này
    };

    // Xử lý thêm vào giỏ hàng
    const handleAddToCart = async (flashSale, e) => {
        e.stopPropagation();

        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!');
            return;
        }

        try {
            const product = flashSale.product;
            if (!product) {
                alert('Không thể thêm sản phẩm vào giỏ hàng!');
                return;
            }

            // Kiểm tra số lượng còn lại
            if (flashSale.soldQuantity >= flashSale.flashSaleQuantity) {
                alert('Sản phẩm đã hết hàng!');
                return;
            }

            // Thêm vào giỏ hàng với giá flash sale
            const cartItem = {
                productId: product._id,
                name: product.name,
                price: flashSale.flashSalePrice,
                originalPrice: product.price,
                quantity: 1,
                unit: product.unit || 'kg',
                image: product.images && product.images.length > 0
                    ? (product.images.find(img => img.isPrimary)?.url || product.images[0].url)
                    : '/images/default-fruit.jpg'
            };

            // Gọi addToCart với đúng tham số
            console.log('🔍 Debug addToCart:', {
                productId: product._id,
                productModel: flashSale.productModel,
                quantity: 1,
                flashSalePrice: flashSale.flashSalePrice,
                flashSaleDiscount: flashSale.discountPercentage
            });

            const success = await addToCart(
                product._id,           // productId
                flashSale.productModel, // productModel từ flashSale (đã có sẵn)
                1,                     // quantity
                flashSale.flashSalePrice, // flashSalePrice
                flashSale.discountPercentage // flashSaleDiscount
            );

            if (success) {
                alert(`Đã thêm ${product.name} vào giỏ hàng với giá flash sale!`);
            }
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error);
            alert('Có lỗi xảy ra khi thêm vào giỏ hàng!');
        }
    };

    // Load flash sales khi component mount
    useEffect(() => {
        fetchFlashSales();
    }, [fetchFlashSales]);

    if (loading) {
        return (
            <section className={styles.flashSaleSection}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <div className={styles.titleSection}>
                            <div className={styles.titleIcon}>
                                <i className="fas fa-fire"></i>
                            </div>
                            <h2 className={styles.title}>FLASH SALE</h2>
                        </div>
                        <div className={styles.loadingTimer}>
                            <div className={styles.spinner}></div>
                            <span>Đang tải...</span>
                        </div>
                    </div>
                    <div className={styles.loadingProducts}>
                        <div className={styles.loadingCard}></div>
                        <div className={styles.loadingCard}></div>
                        <div className={styles.loadingCard}></div>
                    </div>
                </div>
            </section>
        );
    }

    // Debug logging - chỉ log khi cần thiết
    // console.log('🔍 FlashSale Debug:', {
    //     error,
    //     flashSalesLength: flashSales.length,
    //     flashSales: flashSales
    // });

    if (error || flashSales.length === 0) {
        console.log('❌ FlashSale không hiển thị vì:', error ? 'Có lỗi' : 'Không có flash sale');
        return null; // Không hiển thị gì nếu có lỗi hoặc không có flash sale
    }

    return (
        <section className={styles.flashSaleSection}>
            <div className={styles.container}>
                {/* Header với title và countdown timer */}
                <div className={styles.header}>
                    <div className={styles.titleSection}>
                        <div className={styles.titleIcon}>
                            <img
                                src="/assets/img/flash-sale.png"
                                alt="Flash Sale Icon"
                                className={styles.titleIconImage}
                                loading="eager"
                                decoding="async"
                            />
                        </div>
                        <h2 className={styles.title}>FLASH SALE</h2>
                    </div>

                    <div className={styles.timerSection}>
                        <div className={styles.countdownTimer}>
                            {formatTimeRemaining(timeRemaining)}
                        </div>
                        <div className={styles.viewAllLink}>
                            Xem tất cả <i className="fas fa-chevron-right"></i>
                        </div>
                    </div>
                </div>

                {/* Danh sách sản phẩm flash sale */}
                <div className={styles.productsContainer}>
                    <div className={styles.productsScroll}>
                        {flashSales.map((flashSale) => {
                            const product = flashSale.product;
                            if (!product) return null;

                            const productName = product.name || 'Tên sản phẩm';
                            const productImage = product.images && product.images.length > 0
                                ? (product.images.find(img => img.isPrimary)?.url || product.images[0].url)
                                : '/images/default-fruit.jpg';
                            const originalPrice = product.price || 0;
                            const flashSalePrice = flashSale.flashSalePrice || 0;
                            const discountPercentage = flashSale.discountPercentage || 0;

                            return (
                                <div
                                    key={flashSale._id}
                                    className={styles.productCard}
                                    onClick={() => handleFlashSaleClick(flashSale)}
                                >
                                    {/* Product Image Container */}
                                    <div className={styles.productImageContainer}>
                                        <img
                                            src={productImage}
                                            alt={productName}
                                            className={styles.productImage}
                                            loading="lazy"
                                            onError={(e) => {
                                                e.target.src = '/images/default-fruit.jpg';
                                                e.target.onerror = null;
                                            }}
                                        />

                                        {/* Discount Badge - Top Left */}
                                        <div className={styles.discountBadge}>
                                            <span className={styles.discountIcon}>⚡</span>
                                            <span className={styles.discountText}>-{discountPercentage}%</span>
                                        </div>
                                    </div>

                                    {/* Product Info */}
                                    <div className={styles.productInfo}>
                                        {/* Product Name */}
                                        <h3 className={styles.productTitle} title={productName}>
                                            {productName.length > 25 ? `${productName.substring(0, 25)}...` : productName}
                                        </h3>

                                        {/* Price Section */}
                                        <div className={styles.priceSection}>
                                            <span className={styles.flashSalePrice}>
                                                {flashSalePrice.toLocaleString()}₫
                                            </span>
                                            <span className={styles.originalPrice}>
                                                {originalPrice.toLocaleString()}₫
                                            </span>
                                        </div>

                                        {/* Status Button */}
                                        <div className={styles.statusSection}>
                                            <button
                                                className={styles.statusButton}
                                                onClick={(e) => handleAddToCart(flashSale, e)}
                                            >
                                                {flashSale.soldQuantity >= flashSale.flashSaleQuantity ? 'HẾT HÀNG' : 'ĐANG BÁN CHẠY'}
                                            </button>

                                            {/* Nút Thêm vào giỏ hàng */}
                                            {flashSale.soldQuantity < flashSale.flashSaleQuantity && (
                                                <button
                                                    className={styles.addToCartButton}
                                                    onClick={(e) => handleAddToCart(flashSale, e)}
                                                    title="Thêm vào giỏ hàng"
                                                >
                                                    <i className="fas fa-shopping-cart"></i>
                                                    Thêm vào giỏ
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FlashSale;
