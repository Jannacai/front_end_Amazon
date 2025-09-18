import React, { useState, useEffect } from 'react';
import styles from './MobileAdsSection.module.css';
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const MobileAdsSection = () => {
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchAds = async () => {
        try {
            console.log('🔍 Đang tải Mobile Ads...');
            setLoading(true);
            setError('');

            const response = await api.get('/api/mobile-ads', {
                params: {
                    status: 'true', // Chỉ lấy ảnh đang hoạt động
                    limit: 10, // Tăng limit để có nhiều ảnh scroll
                    sortBy: 'order',
                    sortOrder: 'asc'
                }
            });

            console.log('📦 Mobile Ads API Response:', response.data);
            console.log('📦 Response status:', response.status);

            if (response.data && response.data.mobileAds) {
                console.log('✅ Tìm thấy mobileAds:', response.data.mobileAds.length);
                setAds(response.data.mobileAds);
            } else {
                console.log('❌ Không tìm thấy mobileAds trong response');
                setAds([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi lấy danh sách ảnh quảng cáo:', err);
            if (err.response) {
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại');
                } else if (err.response.status === 500) {
                    setError('Lỗi server');
                } else {
                    setError(`Lỗi: ${err.response.status}`);
                }
            } else if (err.request) {
                setError('Không thể kết nối đến server. Vui lòng kiểm tra backend!');
            } else {
                setError(`Lỗi: ${err.message}`);
            }
            // Fallback về demo data nếu có lỗi
            setAds([
                {
                    _id: '1',
                    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=600&fit=crop',
                    title: 'GrabUnlimited',
                    subtitle: 'Freeship nghìn quán mỗi ngày',
                    offer: 'Nay chỉ còn',
                    price: '2.5',
                    description: 'Tặng 2 tháng đầu dùng thử',
                    type: 'unlimited',
                    isActive: true,
                    order: 0
                },
                {
                    _id: '2',
                    imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=600&fit=crop',
                    title: 'GrabFood Nhà Hàng',
                    subtitle: 'Ăn tại các nhà hàng danh tiếng',
                    features: [
                        'Voucher giảm đến 50%',
                        'Cam kết hoàn tiền 100%',
                        'Hàng trăm ưu đãi hấp dẫn'
                    ],
                    bottomText: 'Voucher đi ăn nhà hàng',
                    type: 'restaurant',
                    isActive: true,
                    order: 1
                },
                {
                    _id: '3',
                    imageUrl: 'https://images.unsplash.com/photo-1504674900240-9a9049af7f3a?w=400&h=600&fit=crop',
                    title: 'Grab Group Deal',
                    subtitle: 'Nhóm deal',
                    description: 'Đặt cơm giảm giá',
                    type: 'group',
                    isActive: false,
                    order: 2
                },
                {
                    _id: '4',
                    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=600&fit=crop',
                    title: 'GrabMart',
                    subtitle: 'Siêu thị online 24/7',
                    features: [
                        'Giao hàng trong 2 giờ',
                        'Hàng ngàn sản phẩm',
                        'Giá tốt nhất thị trường'
                    ],
                    type: 'mart',
                    isActive: true,
                    order: 3
                },
                {
                    _id: '5',
                    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop',
                    title: 'GrabExpress',
                    subtitle: 'Giao hàng nhanh chóng',
                    features: [
                        'Giao hàng trong 30 phút',
                        'Theo dõi real-time',
                        'Đảm bảo an toàn'
                    ],
                    type: 'express',
                    isActive: true,
                    order: 4
                },
                {
                    _id: '6',
                    imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=600&fit=crop',
                    title: 'GrabCar',
                    subtitle: 'Di chuyển an toàn',
                    features: [
                        'Tài xế 4 sao trở lên',
                        'Xe sạch sẽ, an toàn',
                        'Giá cước minh bạch'
                    ],
                    type: 'car',
                    isActive: true,
                    order: 5
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAds();
    }, []);

    // Render GrabFood style card
    const renderGrabFoodCard = (ad, index) => {
        const borderGradients = {
            unlimited: 'linear-gradient(135deg, #00b894, #00a085, #ff6b6b)',
            restaurant: 'linear-gradient(135deg, #00a085, #00b894, #00cec9)',
            group: 'linear-gradient(135deg, #74b9ff, #0984e3, #6c5ce7)',
            mart: 'linear-gradient(135deg, #fd79a8, #e84393, #6c5ce7)',
            express: 'linear-gradient(135deg, #fdcb6e, #f39c12, #e17055)',
            car: 'linear-gradient(135deg, #6c5ce7, #a29bfe, #fd79a8)'
        };

        const gradient = borderGradients[ad.type] || borderGradients.unlimited;

        return (
            <div
                key={ad._id || index}
                className={styles.grabFoodCard}
            >
                {/* Background Image */}
                <div className={styles.cardBackground}>
                    <img
                        src={ad.imageUrl}
                        alt={ad.title}
                        onError={(e) => {
                            e.target.src = '/images/default-ad.jpg';
                        }}
                    />
                    {/* Dark overlay for better text readability */}
                    <div className={styles.imageOverlay}></div>
                </div>

                {/* Gradient Border */}
                <div className={styles.gradientBorder} style={{ background: gradient }}></div>

                {/* Top Section - Chỉ giữ badge và indicator */}
                <div className={styles.cardTop}>
                    {ad.type === 'restaurant' && (
                        <div className={styles.percentageBadge}>%</div>
                    )}
                    {ad.isActive && (
                        <div className={styles.activeIndicator}>●</div>
                    )}
                </div>

                {/* Main Content */}
                <div className={styles.cardContent}>
                    {/* Features List */}
                    {ad.features && (
                        <ul className={styles.featuresList}>
                            {ad.features.map((feature, idx) => (
                                <li key={idx} className={styles.featureItem}>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Special Offer */}
                    {ad.offer && (
                        <div className={styles.specialOffer}>
                            <span className={styles.offerText}>{ad.offer}</span>
                            <span className={styles.offerPrice}>{ad.price}</span>
                        </div>
                    )}

                    {/* Description */}
                    {ad.description && (
                        <p className={styles.cardDescription}>{ad.description}</p>
                    )}
                </div>

                {/* Bottom Section */}
                <div className={styles.cardBottom}>
                    {ad.bottomText && (
                        <div className={styles.bottomText}>{ad.bottomText}</div>
                    )}
                    <div className={styles.brandLogoSmall}>
                        {ad.title}
                    </div>
                </div>

                {/* Visual Elements */}
                <div className={styles.visualElements}>
                    {ad.type === 'unlimited' && (
                        <>
                            <div className={styles.foodIcon}>🍔</div>
                            <div className={styles.foodIcon}>🍟</div>
                            <div className={styles.foodIcon}>🥤</div>
                            <div className={styles.arrowIcon}>➡️</div>
                        </>
                    )}
                    {ad.type === 'restaurant' && (
                        <div className={styles.tableImage}>🍽️</div>
                    )}
                    {ad.type === 'group' && (
                        <div className={styles.personIcon}>👤</div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.title}>Khám phá ngay hôm nay</div>
                <div className={styles.mobileAdsScroll}>
                    <div className={styles.mobileAdsContainer}>
                        {[...Array(6)].map((_, index) => (
                            <div key={index} className={styles.grabFoodCardSkeleton}>
                                <div className={styles.skeletonContent}></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.title}>Khám phá ngay hôm nay</div>
                <div className={styles.errorMessage}>
                    <p>⚠️ {error}</p>
                    <button onClick={fetchAds} className={styles.retryButton}>
                        Thử lại
                    </button>
                </div>
                <div className={styles.mobileAdsScroll}>
                    <div className={styles.mobileAdsContainer}>
                        {ads.map((ad, index) => renderGrabFoodCard(ad, index))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.title}>Khám phá ngay hôm nay</div>
            {/* Mobile Horizontal Scroll Layout - GrabFood Style */}
            <div className={styles.mobileAdsScroll}>
                <div className={styles.mobileAdsContainer}>
                    {ads.map((ad, index) => renderGrabFoodCard(ad, index))}
                </div>
            </div>
        </div>
    );
};

export default MobileAdsSection;
