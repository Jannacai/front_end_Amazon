import React, { useState, useEffect } from 'react';
import styles from './VoucherSection.module.css';
import axios from 'axios';
import { useAuth } from '../../contexts';

const api = axios.create({
    baseURL: '' // Sử dụng Next.js API route
});

const VoucherSection = () => {
    const { user, isAuthenticated } = useAuth();
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [collectingVoucher, setCollectingVoucher] = useState(null);
    const [userVouchers, setUserVouchers] = useState([]); // Voucher đã thu thập
    const [recentlyCollected, setRecentlyCollected] = useState(null); // Voucher vừa thu thập
    const [collectedInSession, setCollectedInSession] = useState(new Set()); // Voucher đã thu thập trong session

    const fetchVouchers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/api/vouchers/public/active', {
                params: {
                    limit: 10,
                    sortBy: 'expiryDate',
                    sortOrder: 'asc'
                }
            });

            if (response.data && response.data.vouchers) {
                // Chuyển đổi dữ liệu từ backend sang format phù hợp với component
                const formattedVouchers = response.data.vouchers.map(voucher => ({
                    _id: voucher._id,
                    code: voucher.code,
                    title: voucher.name,
                    description: voucher.description,
                    discount: voucher.discountValue,
                    minOrder: voucher.minimumOrderAmount || 0,
                    maxDiscount: voucher.maximumDiscountAmount || 0,
                    expiryDate: voucher.endDate,
                    type: voucher.discountType === 'percentage' ? 'percentage' :
                        voucher.discountType === 'fixed_amount' ? 'fixed' : 'shipping',
                    isActive: voucher.status === 'active',
                    order: voucher.order || 0
                }));
                setVouchers(formattedVouchers);
            } else {
                setVouchers([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi lấy danh sách voucher:', err);
            if (err.response) {
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại. Vui lòng kiểm tra backend!');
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
            setVouchers([]);
        } finally {
            setLoading(false);
        }
    };

    // Lấy danh sách voucher đã thu thập của user
    const fetchUserVouchers = async () => {
        if (!isAuthenticated) return;

        try {
            const response = await api.get('/api/user-vouchers/my-vouchers', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.data && response.data.vouchers) {
                setUserVouchers(response.data.vouchers);
            }
        } catch (err) {
            console.error('❌ Lỗi khi lấy voucher của user:', err);
        }
    };

    // Thu thập voucher
    const handleCollectVoucher = async (voucherCode) => {
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập để thu thập voucher!');
            return;
        }

        setCollectingVoucher(voucherCode);

        try {
            console.log('🔍 Thu thập voucher:', { voucherCode, user: user?.id });

            const response = await api.post('/api/user-vouchers/collect', {
                voucherCode
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            console.log('✅ Response thu thập voucher:', response.data);

            if (response.data.success) {
                // Hiển thị thông báo thành công
                const successMessage = `🎉 Thu thập voucher ${voucherCode} thành công!`;
                console.log(successMessage);

                // Đánh dấu voucher vừa thu thập
                setRecentlyCollected(voucherCode);

                // Thêm vào danh sách đã thu thập trong session
                setCollectedInSession(prev => new Set([...prev, voucherCode]));

                // Refresh danh sách voucher của user
                fetchUserVouchers();

                // Hiển thị thông báo thành công (có thể thay bằng toast sau này)
                alert(successMessage);

                // Tự động ẩn trạng thái "vừa thu thập" sau 3 giây
                setTimeout(() => {
                    setRecentlyCollected(null);
                }, 3000);
            }
        } catch (err) {
            console.error('❌ Lỗi khi thu thập voucher:', err);
            console.error('❌ Error response:', err.response?.data);

            // Xử lý các trường hợp lỗi cụ thể
            if (err.response?.status === 400) {
                const errorMessage = err.response?.data?.message;

                // Nếu đã thu thập voucher rồi, hiển thị thông báo thân thiện
                if (errorMessage === 'Bạn đã thu thập voucher này rồi') {
                    alert('ℹ️ Bạn đã thu thập voucher này rồi!');
                } else if (errorMessage === 'Voucher không tồn tại hoặc đã hết hạn') {
                    alert('⚠️ Voucher không tồn tại hoặc đã hết hạn!');
                } else if (errorMessage === 'Voucher đã hết lượt sử dụng') {
                    alert('⚠️ Voucher đã hết lượt sử dụng!');
                } else {
                    alert(`ℹ️ ${errorMessage}`);
                }
            } else {
                // Các lỗi khác
                const errorMessage = err.response?.data?.message || 'Có lỗi xảy ra khi thu thập voucher';
                alert(`❌ ${errorMessage}`);
            }
        } finally {
            setCollectingVoucher(null);
        }
    };

    useEffect(() => {
        fetchVouchers();
        if (isAuthenticated) {
            fetchUserVouchers();
        }
    }, [isAuthenticated]);

    // Render voucher card
    const renderVoucherCard = (voucher, index) => {
        const getVoucherColor = (type) => {
            switch (type) {
                case 'percentage':
                    return 'linear-gradient(135deg, #ff6b6b, #ee5a24, #ff9ff3)';
                case 'fixed':
                    return 'linear-gradient(135deg, #00b894, #00a085, #00cec9)';
                case 'shipping':
                    return 'linear-gradient(135deg, #74b9ff, #0984e3, #6c5ce7)';
                case 'fixed_amount':
                    return 'linear-gradient(135deg, #00b894, #00a085, #00cec9)';
                default:
                    return 'linear-gradient(135deg, #fdcb6e, #f39c12, #e17055)';
            }
        };

        const gradient = getVoucherColor(voucher.type);

        // Kiểm tra user đã thu thập voucher này chưa
        const isCollectedFromDB = userVouchers.some(uv => uv.code === voucher.code);

        // Kiểm tra cả từ database và session
        const isCollected = isCollectedFromDB || collectedInSession.has(voucher.code);
        const isCollecting = collectingVoucher === voucher.code;

        // Chỉ log khi cần debug (comment out để tăng performance)
        // console.log('🔍 Voucher collection status:', { voucherCode: voucher.code, isCollected });

        return (
            <div
                key={voucher._id || index}
                className={styles.voucherCard}
            >
                {/* Background Pattern */}
                <div className={styles.cardBackground}>
                    <div className={styles.patternOverlay}></div>
                </div>

                {/* Gradient Border */}
                <div className={styles.gradientBorder} style={{ background: gradient }}></div>

                {/* Top Section - Code & Status */}
                <div className={styles.cardTop}>
                    <div className={styles.voucherCode}>
                        {voucher.code}
                    </div>
                    {voucher.isActive && (
                        <div className={styles.activeIndicator}>●</div>
                    )}
                </div>

                {/* Main Content */}
                <div className={styles.cardContent}>
                    {/* Voucher Title */}
                    <h3 className={styles.voucherTitle}>
                        {voucher.title || 'Voucher'}
                    </h3>

                    {/* Voucher Description */}
                    <p className={styles.voucherDescription}>
                        {voucher.description || 'Không có mô tả'}
                    </p>

                    {/* Discount Info */}
                    <div className={styles.discountInfo}>
                        {voucher.type === 'percentage' && (
                            <div className={styles.percentageDiscount}>
                                <span className={styles.discountValue}>-{voucher.discount || 0}%</span>
                            </div>
                        )}
                        {voucher.type === 'fixed' && (
                            <div className={styles.fixedDiscount}>
                                <span className={styles.discountValue}>-{(voucher.discount || 0).toLocaleString()}₫</span>
                            </div>
                        )}
                        {voucher.type === 'shipping' && (
                            <div className={styles.shippingDiscount}>
                                <span className={styles.discountValue}>Miễn phí</span>
                            </div>
                        )}
                    </div>

                    {/* Conditions */}
                    <div className={styles.conditions}>
                        {voucher.minOrder > 0 && (
                            <div className={styles.minOrder}>
                                <i className="fas fa-shopping-cart"></i>
                                Từ {(voucher.minOrder || 0).toLocaleString()}₫
                            </div>
                        )}
                        {voucher.maxDiscount > 0 && voucher.type === 'percentage' && (
                            <div className={styles.maxDiscount}>
                                <i className="fas fa-tag"></i>
                                Tối đa {(voucher.maxDiscount || 0).toLocaleString()}₫
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Section */}
                <div className={styles.cardBottom}>
                    <div className={styles.expiryInfo}>
                        <i className="fas fa-clock"></i>
                        HSD: {voucher.expiryDate ? new Date(voucher.expiryDate).toLocaleDateString('vi-VN') : 'Không có hạn'}
                    </div>

                    {/* Collect Button hoặc Status */}
                    {isAuthenticated ? (
                        isCollected ? (
                            <div className={`${styles.collectedStatus} ${recentlyCollected === voucher.code ? styles.recentlyCollected : ''}`}>
                                <i className="fas fa-check-circle"></i>
                                {recentlyCollected === voucher.code ? 'Vừa thu thập!' : 'Đã thu thập'}
                            </div>
                        ) : (
                            <button
                                className={styles.collectButton}
                                onClick={() => handleCollectVoucher(voucher.code)}
                                disabled={isCollecting}
                                title="Thu thập voucher"
                            >
                                {isCollecting ? (
                                    <i className="fas fa-spinner fa-spin"></i>
                                ) : (
                                    <i className="fas fa-gift"></i>
                                )}
                                {isCollecting ? 'Đang thu thập...' : 'Thu thập'}
                            </button>
                        )
                    ) : (
                        <div className={styles.loginRequired}>
                            <i className="fas fa-lock"></i>
                            Đăng nhập để thu thập
                        </div>
                    )}
                </div>

                {/* Visual Elements */}
                <div className={styles.visualElements}>
                    {(voucher.type === 'percentage') && (
                        <div className={styles.percentageIcon}>%</div>
                    )}
                    {(voucher.type === 'fixed' || voucher.type === 'fixed_amount') && (
                        <div className={styles.moneyIcon}>₫</div>
                    )}
                    {voucher.type === 'shipping' && (
                        <div className={styles.truckIcon}>🚚</div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.title}>Voucher & Khuyến Mãi</div>
                <div className={styles.voucherScroll}>
                    <div className={styles.voucherContainer}>
                        {[...Array(6)].map((_, index) => (
                            <div key={index} className={styles.voucherCardSkeleton}>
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
                <div className={styles.title}>Voucher & Khuyến Mãi</div>
                <div className={styles.errorMessage}>
                    <p>⚠️ {error}</p>
                    <button onClick={fetchVouchers} className={styles.retryButton}>
                        Thử lại
                    </button>
                </div>
                <div className={styles.voucherScroll}>
                    <div className={styles.voucherContainer}>
                        {vouchers.map((voucher, index) => renderVoucherCard(voucher, index))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.title}>Voucher & Khuyến Mãi</div>
            {!isAuthenticated && (
                <div className={styles.loginNotice}>
                    <p>🔐 Đăng nhập để thu thập voucher!</p>
                </div>
            )}
            {/* Voucher Horizontal Scroll Layout */}
            <div className={styles.voucherScroll}>
                <div className={styles.voucherContainer}>
                    {vouchers.map((voucher, index) => renderVoucherCard(voucher, index))}
                </div>
            </div>
        </div>
    );
};

export default VoucherSection;
