'use client'

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useCart, useOrder, useAuth } from '../../contexts';
import styles from './CartModal.module.css';
import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
});

export default function OrderConfirmationPage() {
    const {
        cartItems,
        cartTotal,
        updateCartItem,
        removeFromCart,
        clearCart
    } = useCart();

    const { createOrder } = useOrder();
    const { user } = useAuth();

    // States cho giao diện xác nhận đơn hàng
    const [selectedDeliveryTime, setSelectedDeliveryTime] = useState('standard');
    const [selectedTip, setSelectedTip] = useState('none');
    const [customTipAmount, setCustomTipAmount] = useState('');
    const [selectedVoucher, setSelectedVoucher] = useState(null);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('shopeepay');
    const [customerNote, setCustomerNote] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [showNoteInput, setShowNoteInput] = useState(false);
    const [showTipModal, setShowTipModal] = useState(false);
    const [showVoucherModal, setShowVoucherModal] = useState(false);
    const [useShopeeXu, setUseShopeeXu] = useState(false);
    const [doorDelivery, setDoorDelivery] = useState(false);
    const [includeUtensils, setIncludeUtensils] = useState(true);

    // Voucher states
    const [userVouchers, setUserVouchers] = useState([]);
    const [availableVouchers, setAvailableVouchers] = useState([]);
    const [unavailableVouchers, setUnavailableVouchers] = useState([]);
    const [voucherInput, setVoucherInput] = useState('');
    const [isLoadingVouchers, setIsLoadingVouchers] = useState(false);

    // Delivery time options
    const deliveryTimes = {
        priority: { time: '19:29', fee: 8000, label: 'Ưu tiên' },
        standard: { time: '19:35', fee: 0, label: 'Tiêu chuẩn' },
        economy: { time: '19:45', fee: -8000, label: 'Tiết kiệm' }
    };

    // Tip options
    const tipOptions = [
        { value: 'none', label: 'Chưa có', amount: 0 },
        { value: '5K', label: '5K', amount: 5000 },
        { value: '10K', label: '10K', amount: 10000 },
        { value: '15K', label: '15K', amount: 15000 },
        { value: 'custom', label: 'Khác', amount: 0 }
    ];

    // Payment methods
    const paymentMethods = [
        { id: 'shopeepay', label: 'ShopeePay • VCB', coins: '100 Xu', color: '#FF5722' },
        { id: 'cash', label: 'Tiền mặt', coins: '', color: '#757575' }
    ];

    // Format giá tiền
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    // Tính phí giao hàng
    const shippingFee = useMemo(() => {
        let baseFee = 16000; // Phí giao hàng cơ bản
        const timeFee = deliveryTimes[selectedDeliveryTime]?.fee || 0;
        return Math.max(0, baseFee + timeFee);
    }, [selectedDeliveryTime]);

    // Tính phí áp dụng
    const serviceFee = 6000;

    // Tính toán voucher discount
    const voucherDiscount = useMemo(() => {
        if (!selectedVoucher) return 0;

        // Kiểm tra voucher có thể áp dụng cho đơn hàng hiện tại không
        if (cartTotal < selectedVoucher.minOrder) {
            return 0; // Không đủ điều kiện áp dụng
        }

        let discount = 0;

        if (selectedVoucher.type === 'shipping') {
            // Miễn phí vận chuyển
            discount = shippingFee;
        } else if (selectedVoucher.type === 'percentage') {
            // Giảm theo phần trăm
            discount = (cartTotal * selectedVoucher.discount) / 100;
            // Áp dụng giới hạn tối đa nếu có
            if (selectedVoucher.maxDiscount && discount > selectedVoucher.maxDiscount) {
                discount = selectedVoucher.maxDiscount;
            }
        } else if (selectedVoucher.type === 'fixed') {
            // Giảm theo số tiền cố định
            discount = Math.min(selectedVoucher.discount, cartTotal);
        }

        return discount;
    }, [selectedVoucher, cartTotal, shippingFee]);

    // Kiểm tra voucher có thể áp dụng không
    const canApplyVoucher = useMemo(() => {
        if (!selectedVoucher) return false;
        return cartTotal >= selectedVoucher.minOrder;
    }, [selectedVoucher, cartTotal]);

    // Tính phí giao hàng sau khi áp dụng voucher
    const finalShippingFee = useMemo(() => {
        if (selectedVoucher?.type === 'shipping' && canApplyVoucher) {
            return 0; // Miễn phí vận chuyển
        }
        return shippingFee;
    }, [shippingFee, selectedVoucher, canApplyVoucher]);

    // Tính tổng tiền cuối cùng
    const finalTotal = useMemo(() => {
        const tipAmount = selectedTip === 'custom' ? (parseInt(customTipAmount) || 0) :
            tipOptions.find(t => t.value === selectedTip)?.amount || 0;

        const effectiveDiscount = canApplyVoucher ? voucherDiscount : 0;

        return cartTotal + finalShippingFee + serviceFee + tipAmount - effectiveDiscount;
    }, [cartTotal, finalShippingFee, serviceFee, selectedTip, customTipAmount, voucherDiscount, canApplyVoucher]);

    // Lấy voucher của user
    const fetchUserVouchers = async () => {
        if (!user) {
            console.log('❌ Không có user, bỏ qua fetchUserVouchers');
            return;
        }

        const token = localStorage.getItem('accessToken');
        if (!token) {
            console.log('❌ Không có token, bỏ qua fetchUserVouchers');
            return;
        }

        console.log('🔍 Fetching vouchers for user:', user.email, 'with token:', token ? 'Có' : 'Không có');

        setIsLoadingVouchers(true);
        try {
            const response = await api.get('/api/user-vouchers/my-vouchers', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                const vouchers = response.data.vouchers;
                setUserVouchers(vouchers);

                // Phân loại voucher theo khả năng sử dụng
                const available = [];
                const unavailable = [];

                vouchers.forEach(voucher => {
                    if (voucher.isActive && cartTotal >= voucher.minOrder) {
                        available.push(voucher);
                    } else {
                        unavailable.push(voucher);
                    }
                });

                setAvailableVouchers(available);
                setUnavailableVouchers(unavailable);
            }
        } catch (error) {
            console.error('Lỗi khi lấy voucher:', error);
        } finally {
            setIsLoadingVouchers(false);
        }
    };

    // Thu thập voucher mới
    const collectVoucher = async (voucherCode) => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            alert('Vui lòng đăng nhập để thu thập voucher');
            return;
        }

        if (!voucherCode.trim()) {
            alert('Vui lòng nhập mã voucher');
            return;
        }

        try {
            const response = await api.post('/api/user-vouchers/collect', {
                voucherCode: voucherCode.trim()
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                alert('Thu thập voucher thành công!');
                setVoucherInput('');
                fetchUserVouchers(); // Refresh danh sách
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi thu thập voucher';
            alert(errorMessage);
        }
    };

    // Xử lý chọn voucher
    const handleSelectVoucher = (voucher) => {
        // Kiểm tra voucher có thể áp dụng không
        if (cartTotal < voucher.minOrder) {
            alert(`Voucher này yêu cầu đơn hàng tối thiểu ${voucher.minOrder?.toLocaleString('vi-VN')}₫`);
            return;
        }

        setSelectedVoucher(voucher);
        setShowVoucherModal(false);
        setIsVoucherModalVisible(false);
    };

    // Xử lý hiển thị/ẩn modal với animation
    const handleShowTipModal = () => {
        setShowTipModal(true);
        // Delay để hiển thị animation trên mobile
        setTimeout(() => setIsTipModalVisible(true), 10);
    };

    const handleHideTipModal = () => {
        setIsTipModalVisible(false);
        setTimeout(() => setShowTipModal(false), 300);
    };

    const handleShowVoucherModal = () => {
        setShowVoucherModal(true);
        // Delay để hiển thị animation trên mobile
        setTimeout(() => setIsVoucherModalVisible(true), 10);
    };

    const handleHideVoucherModal = () => {
        setIsVoucherModalVisible(false);
        setTimeout(() => setShowVoucherModal(false), 300);
    };

    // Xử lý hiển thị/ẩn modal ghi chú
    const handleShowNoteModal = () => {
        setTempNoteText(customerNote);
        setSelectedNoteOption('');
        setShowNoteModal(true);
        setTimeout(() => setIsNoteModalVisible(true), 10);
    };

    const handleHideNoteModal = () => {
        setIsNoteModalVisible(false);
        setTimeout(() => setShowNoteModal(false), 300);
    };

    const handleSaveNote = () => {
        let finalNote = tempNoteText;
        if (selectedNoteOption === 'option1') {
            finalNote += (finalNote ? ' - ' : '') + 'Cho Tô với Đũa ăn, Khánh sạn Thanh Vinh';
        } else if (selectedNoteOption === 'option2') {
            finalNote += (finalNote ? ' - ' : '') + 'Cho thêm Tô với Đũa ăn, Khánh sạn Thanh Vinh';
        }
        setCustomerNote(finalNote);
        handleHideNoteModal();
    };

    // Xử lý đặt đơn hàng
    const handlePlaceOrder = async () => {
        setIsProcessing(true);
        try {
            // Logic đặt đơn hàng ở đây
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
            alert('Đặt đơn hàng thành công!');
        } catch (error) {
            alert('Có lỗi xảy ra khi đặt đơn hàng');
        } finally {
            setIsProcessing(false);
        }
    };

    // Xử lý thay đổi số lượng
    const handleQuantityChange = async (productId, newQuantity) => {
        if (newQuantity <= 0) {
            await removeFromCart(productId);
        } else {
            await updateCartItem(productId, 'default', newQuantity);
        }
    };

    // Load voucher khi component mount
    useEffect(() => {
        if (user) {
            fetchUserVouchers();
        }
    }, [user, cartTotal]);

    // Modal animation states
    const [isTipModalVisible, setIsTipModalVisible] = useState(false);
    const [isVoucherModalVisible, setIsVoucherModalVisible] = useState(false);
    const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);

    // States cho ghi chú
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [tempNoteText, setTempNoteText] = useState('');
    const [selectedNoteOption, setSelectedNoteOption] = useState('');

    return (
        <div className={styles.orderConfirmationContainer}>
            {/* Header */}
            <div className={styles.orderHeader}>
                <button className={styles.backButton}>
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h1 className={styles.pageTitle}>Xác nhận đơn hàng</h1>
            </div>

            {/* Delivery Address */}
            <div className={styles.deliveryAddressSection}>
                <div className={styles.addressIcon}>
                    <i className="fas fa-map-marker-alt"></i>
                </div>
                <div className={styles.addressContent}>
                    <div className={styles.addressText}>
                        11/32, Phạm Phú Thứ, Phường 11, Quận Tân Bình, TP. Hồ Chí Minh, Việt Nam
                    </div>
                    <div className={styles.contactInfo}>
                        Vương Quang | 84354403574
                    </div>
                </div>
                <button className={styles.editAddressBtn}>Chỉnh sửa</button>
            </div>

            {/* Delivery Time */}
            <div className={styles.deliveryTimeSection}>
                <div className={styles.timeHeader}>
                    <div className={styles.timeIcon}>
                        <i className="fas fa-clock"></i>
                    </div>
                    <div className={styles.timeContent}>
                        <div className={styles.timeTitle}>Giao ngay</div>
                        <button className={styles.changeTimeBtn}>Đổi sang hẹn giờ</button>
                    </div>
                </div>

                <div className={styles.deliveryOptions}>
                    {Object.entries(deliveryTimes).map(([key, option]) => (
                        <div
                            key={key}
                            className={`${styles.deliveryOption} ${selectedDeliveryTime === key ? styles.selectedOption : ''}`}
                            onClick={() => setSelectedDeliveryTime(key)}
                        >
                            <div className={styles.optionInfo}>
                                <div className={styles.optionTitle}>
                                    {option.label} - {option.time}
                                </div>
                                {option.fee > 0 && (
                                    <div className={styles.optionNote}>
                                        Thêm {formatPrice(option.fee)} để nhận món sớm hơn
                                    </div>
                                )}
                                {option.fee < 0 && (
                                    <div className={styles.optionNote}>
                                        Phí giao hàng giảm {formatPrice(Math.abs(option.fee))}
                                    </div>
                                )}
                            </div>
                            <div className={styles.optionPrice}>
                                {option.fee > 0 ? `+${formatPrice(option.fee)}` :
                                    option.fee < 0 ? `${formatPrice(option.fee)}` : '0₫'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Restaurant Info */}
            <div className={styles.restaurantSection}>
                <div className={styles.restaurantIcon}>
                    <i className="fas fa-store"></i>
                </div>
                <div className={styles.restaurantName}>
                    Bún Bò Huế 149 - Bến Cát
                </div>
            </div>

            {/* Order Items */}
            <div className={styles.orderItemsSection}>
                {cartItems.map((item, index) => (
                    <div key={index} className={styles.orderItem}>
                        <div className={styles.itemImage}>
                            <img
                                src={item.productImage || '/images/default-fruit.jpg'}
                                alt={item.productName}
                            />
                        </div>
                        <div className={styles.itemDetails}>
                            <div className={styles.itemName}>
                                {item.quantity} x {item.productName}
                            </div>
                            <div className={styles.itemDescription}>
                                Thịt bò / Nạm / Bắp
                            </div>
                            <div className={styles.flashSaleTag}>
                                <i className="fas fa-bolt"></i>
                                FLASH SALE
                            </div>
                            <div className={styles.itemPrice}>
                                {formatPrice(item.price)}
                            </div>
                            <div className={styles.originalPrice}>
                                {formatPrice(item.price * 1.55)} {/* Giá gốc giả định */}
                            </div>
                        </div>
                        <div className={styles.itemQuantity}>
                            <button
                                onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                            >
                                <i className="fas fa-minus"></i>
                            </button>
                            <span>{item.quantity}</span>
                            <button
                                onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                            >
                                <i className="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Suggested Items */}
            <div className={styles.suggestedItemsSection}>
                <div className={styles.suggestedTitle}>
                    Khách đặt các món này cũng đặt thêm
                </div>
                <div className={styles.suggestedItems}>
                    <div className={styles.suggestedItem}>
                        <div className={styles.suggestedImage}>
                            <img src="/images/bun-bo.jpg" alt="Bún bò" />
                        </div>
                        <div className={styles.suggestedInfo}>
                            <div className={styles.suggestedName}>Tô Nạm + 1 chai sâm</div>
                            <div className={styles.suggestedPrice}>45.000₫</div>
                        </div>
                        <button className={styles.addItemBtn}>
                            <i className="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>

            {/* Payment Details */}
            <div className={styles.paymentDetailsSection}>
                <div className={styles.paymentTitle}>Chi tiết thanh toán</div>
                <div className={styles.paymentBreakdown}>
                    <div className={styles.paymentRow}>
                        <span>Tổng giá món ({cartItems.length} món):</span>
                        <span>{formatPrice(cartTotal)}</span>
                    </div>
                    <div className={styles.paymentRow}>
                        <span>Phí giao hàng (1.3 km):</span>
                        <span>{formatPrice(finalShippingFee)}</span>
                    </div>
                    <div className={styles.paymentRow}>
                        <span>Phí áp dụng:</span>
                        <span>{formatPrice(serviceFee)}</span>
                    </div>
                    {selectedVoucher && (
                        <div className={styles.paymentRow}>
                            <span>Giảm giá voucher:</span>
                            <span className={styles.discountText}>-{formatPrice(voucherDiscount)}</span>
                        </div>
                    )}
                    <div className={styles.paymentTotal}>
                        <span>Tổng thanh toán:</span>
                        <span>{formatPrice(finalTotal)}</span>
                    </div>
                    <div className={styles.taxNote}>Đã bao gồm thuế</div>
                </div>
            </div>

            {/* Voucher Section */}
            <div className={styles.voucherSection}>
                <div className={styles.voucherIcon}>
                    <i className="fas fa-ticket-alt"></i>
                </div>
                <div className={styles.voucherContent}>
                    <div className={styles.voucherTitle}>Thêm voucher</div>
                    {selectedVoucher ? (
                        <div className={styles.selectedVoucherInfo}>
                            <span className={styles.voucherCode}>
                                {selectedVoucher.type === 'shipping'
                                    ? 'Miễn phí vận chuyển'
                                    : selectedVoucher.type === 'percentage'
                                        ? `Giảm ${selectedVoucher.discount}%`
                                        : `Giảm ${selectedVoucher.discount?.toLocaleString('vi-VN')}₫`
                                }
                            </span>
                            <button
                                className={styles.removeVoucherBtn}
                                onClick={() => setSelectedVoucher(null)}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                    ) : (
                        <button
                            className={styles.selectVoucherBtn}
                            onClick={handleShowVoucherModal}
                        >
                            Chọn voucher &gt;
                        </button>
                    )}
                </div>
            </div>

            {/* Driver Tip */}
            <div className={styles.tipSection}>
                <div className={styles.tipIcon}>
                    <i className="fas fa-hand-holding-usd"></i>
                </div>
                <div className={styles.tipContent}>
                    <div className={styles.tipTitle}>Thưởng cho Tài xế</div>
                    <div className={styles.tipOptions}>
                        {tipOptions.map((tip) => (
                            <div
                                key={tip.value}
                                className={`${styles.tipOption} ${selectedTip === tip.value ? styles.selectedTip : ''}`}
                                onClick={() => {
                                    if (tip.value === 'custom') {
                                        handleShowTipModal();
                                    } else {
                                        setSelectedTip(tip.value);
                                    }
                                }}
                            >
                                {tip.label}
                            </div>
                        ))}
                    </div>
                    {selectedTip !== 'none' && selectedTip !== 'custom' && (
                        <div className={styles.selectedTipAmount}>
                            {formatPrice(tipOptions.find(t => t.value === selectedTip)?.amount || 0)}
                        </div>
                    )}
                </div>
            </div>

            {/* Shopee Xu Section */}
            <div className={styles.shopeeXuSection}>
                <div className={styles.shopeeXuIcon}>
                    <i className="fas fa-coins"></i>
                </div>
                <div className={styles.shopeeXuContent}>
                    <div className={styles.shopeeXuTitle}>Không đủ Shopee Xu</div>
                    <div className={styles.shopeeXuToggle}>
                        <input
                            type="checkbox"
                            checked={useShopeeXu}
                            onChange={(e) => setUseShopeeXu(e.target.checked)}
                            className={styles.toggleSwitch}
                        />
                    </div>
                </div>
            </div>

            {/* Door Delivery Section */}
            <div className={styles.doorDeliverySection}>
                <div className={styles.doorDeliveryIcon}>
                    <i className="fas fa-home"></i>
                </div>
                <div className={styles.doorDeliveryContent}>
                    <div className={styles.doorDeliveryTitle}>Giao tận cửa</div>
                    <div className={styles.doorDeliveryInfo}>
                        <span className={styles.doorDeliveryFee}>[5.000₫]</span>
                        <input
                            type="checkbox"
                            checked={doorDelivery}
                            onChange={(e) => setDoorDelivery(e.target.checked)}
                            className={styles.toggleSwitch}
                        />
                    </div>
                </div>
            </div>

            {/* Utensils Section */}
            <div className={styles.utensilsSection}>
                <div className={styles.utensilsIcon}>
                    <i className="fas fa-utensils"></i>
                </div>
                <div className={styles.utensilsContent}>
                    <div className={styles.utensilsTitle}>Lấy dụng cụ ăn uống</div>
                    <div className={styles.utensilsDescription}>
                        Quán sẽ cung cấp dụng cụ ăn uống. Hãy chung tay bảo vệ môi trường cùng ShopeeFood trong những đơn tới nhé!
                    </div>
                    <div className={styles.utensilsToggle}>
                        <input
                            type="checkbox"
                            checked={includeUtensils}
                            onChange={(e) => setIncludeUtensils(e.target.checked)}
                            className={styles.toggleSwitch}
                        />
                    </div>
                </div>
            </div>

            {/* Payment Methods */}
            <div className={styles.paymentMethodsSection}>
                <div className={styles.paymentMethodsTitle}>Phương thức thanh toán khác</div>
                <div className={styles.paymentMethodOptions}>
                    {paymentMethods.map((method) => (
                        <div
                            key={method.id}
                            className={`${styles.paymentMethodOption} ${selectedPaymentMethod === method.id ? styles.selectedPayment : ''}`}
                            onClick={() => setSelectedPaymentMethod(method.id)}
                        >
                            <div className={styles.paymentMethodInfo}>
                                <div className={styles.paymentMethodLabel}>{method.label}</div>
                                {method.coins && (
                                    <div className={styles.paymentMethodCoins}>{method.coins}</div>
                                )}
                            </div>
                            {selectedPaymentMethod === method.id && (
                                <div className={styles.paymentCheckmark}>
                                    <i className="fas fa-check"></i>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Customer Note */}
            <div className={styles.noteSection}>
                <div className={styles.noteIcon}>
                    <i className="fas fa-sticky-note"></i>
                </div>
                <div className={styles.noteContent}>
                    <div className={styles.noteTitle}>Ghi chú</div>
                    <button
                        className={styles.noteToggleBtn}
                        onClick={handleShowNoteModal}
                    >
                        {customerNote ? customerNote : 'Không có'} &gt;
                    </button>
                </div>
            </div>

            {/* Terms and Conditions */}
            <div className={styles.termsSection}>
                <p className={styles.termsText}>
                    Bằng việc nhấn &quot;Đặt đơn&quot;, bạn đồng ý tuân theo{' '}
                    <a href="#" className={styles.termsLink}>Điều khoản dịch vụ</a> và{' '}
                    <a href="#" className={styles.termsLink}>Quy chế của ShopeeFood</a>.
                </p>
            </div>

            {/* Fixed Bottom Button */}
            <div className={styles.fixedBottomButton}>
                <button
                    className={styles.placeOrderBtn}
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                        <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Đang xử lý...
                        </>
                    ) : (
                        `Đặt đơn - ${formatPrice(finalTotal)}`
                    )}
                </button>
            </div>

            {/* Tip Modal */}
            {showTipModal && (
                <div className={styles.modalOverlay} onClick={handleHideTipModal}>
                    <div className={`${styles.tipModal} ${isTipModalVisible ? styles.show : ''}`} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3>Thưởng cho Tài xế</h3>
                            <button
                                className={styles.closeModalBtn}
                                onClick={handleHideTipModal}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className={styles.modalContent}>
                            <div className={styles.tipInputContainer}>
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={customTipAmount}
                                    onChange={(e) => setCustomTipAmount(e.target.value)}
                                    className={styles.tipInput}
                                    min="1000"
                                    max="200000"
                                />
                                <span className={styles.currencySymbol}>₫</span>
                            </div>
                            <div className={styles.tipGuideline}>
                                Nhập tối đa 200.000đ, tối thiểu 1.000đ.
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={`${styles.modalActionBtn} ${customTipAmount >= 1000 ? styles.activeBtn : ''}`}
                                onClick={() => {
                                    if (customTipAmount >= 1000) {
                                        setSelectedTip('custom');
                                        setShowTipModal(false);
                                    }
                                }}
                                disabled={customTipAmount < 1000}
                            >
                                Xong
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Voucher Modal */}
            {showVoucherModal && (
                <div className={styles.modalOverlay} onClick={handleHideVoucherModal}>
                    <div className={`${styles.voucherModal} ${isVoucherModalVisible ? styles.show : ''}`} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <button
                                className={styles.backModalBtn}
                                onClick={handleHideVoucherModal}
                            >
                                <i className="fas fa-arrow-left"></i>
                            </button>
                            <h3>Chọn hoặc nhập Voucher</h3>
                            <div></div>
                        </div>
                        <div className={styles.modalContent}>
                            <div className={styles.voucherInputSection}>
                                <input
                                    type="text"
                                    placeholder="Vui lòng nhập mã voucher"
                                    className={styles.voucherInput}
                                    value={voucherInput}
                                    onChange={(e) => setVoucherInput(e.target.value)}
                                />
                                <button
                                    className={styles.applyVoucherBtn}
                                    onClick={() => collectVoucher(voucherInput)}
                                    disabled={!voucherInput.trim()}
                                >
                                    Áp dụng
                                </button>
                            </div>

                            {/* Voucher khả dụng */}
                            <div className={styles.voucherCategory}>
                                <h4>Voucher khả dụng</h4>
                                <p className={styles.voucherNote}>Vui lòng chỉ chọn 01 Voucher</p>

                                {isLoadingVouchers ? (
                                    <div className={styles.loadingMessage}>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        Đang tải voucher...
                                    </div>
                                ) : availableVouchers.length > 0 ? (
                                    availableVouchers.map((voucher) => (
                                        <div
                                            key={voucher._id}
                                            className={`${styles.voucherCard} ${selectedVoucher?._id === voucher._id ? styles.selectedVoucher : ''}`}
                                            onClick={() => handleSelectVoucher(voucher)}
                                        >
                                            <div className={styles.voucherIcon}>
                                                {voucher.type === 'shipping' ? (
                                                    <>
                                                        <i className="fas fa-motorcycle"></i>
                                                        <span className={styles.freeLabel}>FREE</span>
                                                    </>
                                                ) : (
                                                    <i className="fas fa-tag"></i>
                                                )}
                                            </div>
                                            <div className={styles.voucherInfo}>
                                                <div className={styles.voucherCode}>
                                                    {voucher.type === 'shipping'
                                                        ? `Miễn phí vận chuyển`
                                                        : voucher.type === 'percentage'
                                                            ? `Giảm ${voucher.discount}%`
                                                            : `Giảm ${voucher.discount?.toLocaleString('vi-VN')}₫`
                                                    }
                                                </div>
                                                <div className={styles.voucherTag}>Ưu đãi có hạn</div>
                                                <div className={styles.voucherExpiry}>
                                                    Hết hạn trong: {Math.ceil((new Date(voucher.expiresAt) - new Date()) / (1000 * 60 * 60 * 24))} ngày
                                                </div>
                                                <a href="#" className={styles.voucherTerms}>Điều kiện</a>
                                            </div>
                                            <div className={styles.voucherRadio}>
                                                <input
                                                    type="radio"
                                                    name="voucher"
                                                    checked={selectedVoucher?._id === voucher._id}
                                                    onChange={() => handleSelectVoucher(voucher)}
                                                />
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className={styles.emptyVouchers}>
                                        Không có voucher khả dụng
                                    </div>
                                )}
                            </div>

                            {/* Voucher không khả dụng */}
                            <div className={styles.voucherCategory}>
                                <h4>Voucher không khả dụng</h4>

                                {unavailableVouchers.length > 0 ? (
                                    <>
                                        {unavailableVouchers.map((voucher) => (
                                            <div key={voucher._id} className={`${styles.voucherCard} ${styles.unavailableVoucher}`}>
                                                <div className={styles.voucherIcon}>
                                                    <i className="fas fa-credit-card"></i>
                                                </div>
                                                <div className={styles.voucherInfo}>
                                                    <div className={styles.voucherCode}>
                                                        {voucher.title}
                                                    </div>
                                                    <div className={styles.voucherTag}>Ưu đãi có hạn</div>
                                                    <div className={styles.voucherExpiry}>
                                                        Hết hạn trong: {Math.ceil((new Date(voucher.expiresAt) - new Date()) / (1000 * 60 * 60 * 24))} ngày
                                                    </div>
                                                    <a href="#" className={styles.voucherTerms}>Điều kiện</a>
                                                </div>
                                                <div className={styles.voucherRadio}>
                                                    <input
                                                        type="radio"
                                                        name="voucher"
                                                        disabled
                                                    />
                                                </div>
                                                <div className={styles.voucherReason}>
                                                    <i className="fas fa-info-circle"></i>
                                                    {cartTotal < voucher.minOrder
                                                        ? `① Chưa đạt giá trị đơn hàng tối thiểu (${voucher.minOrder?.toLocaleString('vi-VN')}₫)`
                                                        : 'Voucher không khả dụng'
                                                    }
                                                </div>
                                            </div>
                                        ))}
                                        <button className={styles.showMoreBtn}>
                                            Hiển thị thêm <i className="fas fa-chevron-down"></i>
                                        </button>
                                    </>
                                ) : (
                                    <div className={styles.emptyVouchers}>
                                        Không có voucher không khả dụng
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={`${styles.modalActionBtn} ${selectedVoucher ? styles.activeBtn : ''}`}
                                onClick={handleHideVoucherModal}
                                disabled={!selectedVoucher}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Note Modal */}
            {showNoteModal && (
                <div className={styles.modalOverlay} onClick={handleHideNoteModal}>
                    <div className={`${styles.noteModal} ${isNoteModalVisible ? styles.show : ''}`} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3>Thêm ghi chú</h3>
                            <button
                                className={styles.closeModalBtn}
                                onClick={handleHideNoteModal}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className={styles.modalContent}>
                            <div className={styles.noteInputContainer}>
                                <textarea
                                    placeholder="Việc thực hiện yêu cầu theo ghi chú sẽ tùy thuộc vào quán."
                                    value={tempNoteText}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        // Giới hạn 200 ký tự
                                        if (value.length <= 200) {
                                            setTempNoteText(value);
                                        }
                                    }}
                                    rows="4"
                                    className={styles.noteInput}
                                    autoFocus
                                    maxLength={200}
                                />
                                <div className={styles.characterCount}>
                                    {tempNoteText.length}/200 ký tự
                                </div>
                            </div>

                            <div className={styles.noteOptions}>
                                <div className={styles.noteOption}>
                                    <input
                                        type="radio"
                                        id="noteOption1"
                                        name="noteOption"
                                        value="option1"
                                        checked={selectedNoteOption === 'option1'}
                                        onChange={(e) => setSelectedNoteOption(e.target.value)}
                                    />
                                    <label htmlFor="noteOption1">
                                        Cho Tô với Đũa ăn, Khánh sạn Thanh Vinh
                                    </label>
                                </div>

                                <div className={styles.noteOption}>
                                    <input
                                        type="radio"
                                        id="noteOption2"
                                        name="noteOption"
                                        value="option2"
                                        checked={selectedNoteOption === 'option2'}
                                        onChange={(e) => setSelectedNoteOption(e.target.value)}
                                    />
                                    <label htmlFor="noteOption2">
                                        Cho thêm Tô với Đũa ăn, Khánh sạn Thanh Vinh
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={`${styles.modalActionBtn} ${styles.confirmNoteBtn} ${(tempNoteText.trim() || selectedNoteOption) ? styles.activeBtn : ''}`}
                                onClick={handleSaveNote}
                                disabled={!tempNoteText.trim() && !selectedNoteOption}
                            >
                                Xác nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
