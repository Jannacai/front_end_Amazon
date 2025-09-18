'use client'

import { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './AdminOrderModal.module.css';

export default function AdminOrderModal({ isOpen, onClose }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        paymentStatus: '',
        deliveryTime: '',
        search: ''
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalOrders: 0
    });
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        statusBreakdown: []
    });

    // Fetch orders
    const fetchOrders = async (page = 1) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page,
                limit: 20,
                ...filters
            });

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await axios.get(`${apiUrl}/api/orders?${params}`);
            if (response.data.success) {
                setOrders(response.data.data.orders);
                setPagination({
                    currentPage: response.data.data.pagination.currentPage,
                    totalPages: response.data.data.pagination.totalPages,
                    totalOrders: response.data.data.pagination.totalOrders
                });
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
            alert('Lỗi khi lấy danh sách đơn hàng');
        } finally {
            setLoading(false);
        }
    };

    // Fetch stats
    const fetchStats = async () => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await axios.get(`${apiUrl}/api/orders/stats/overview`);
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    // Update order status
    const updateOrderStatus = async (orderId, orderStatus, paymentStatus, adminNote, estimatedDelivery) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await axios.put(`${apiUrl}/api/orders/${orderId}/status`, {
                orderStatus,
                paymentStatus,
                adminNote,
                estimatedDelivery
            });

            if (response.data.success) {
                alert('Cập nhật trạng thái đơn hàng thành công!');
                fetchOrders(pagination.currentPage);
                setSelectedOrder(null);
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            alert(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái đơn hàng');
        }
    };

    // Format price
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get status color
    const getStatusColor = (status) => {
        const colors = {
            pending: '#f59e0b',
            confirmed: '#3b82f6',
            processing: '#8b5cf6',
            shipping: '#06b6d4',
            delivered: '#10b981',
            cancelled: '#ef4444'
        };
        return colors[status] || '#6b7280';
    };

    // Get payment status color
    const getPaymentStatusColor = (status) => {
        const colors = {
            pending: '#f59e0b',
            paid: '#10b981',
            failed: '#ef4444',
            refunded: '#8b5cf6'
        };
        return colors[status] || '#6b7280';
    };

    // Handle filter change
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        fetchOrders(1);
    };

    // Handle page change
    const handlePageChange = (page) => {
        fetchOrders(page);
    };

    useEffect(() => {
        if (isOpen) {
            fetchOrders();
            fetchStats();
        }
    }, [isOpen]);

    useEffect(() => {
        if (filters.status || filters.paymentStatus || filters.search) {
            fetchOrders(1);
        }
    }, [filters.status, filters.paymentStatus]);

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2>Quản lý đơn hàng</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className={styles.content}>
                    {/* Stats Section */}
                    <div className={styles.statsSection}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <i className="fas fa-shopping-bag"></i>
                            </div>
                            <div className={styles.statInfo}>
                                <h3>{stats.totalOrders}</h3>
                                <p>Tổng đơn hàng</p>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <i className="fas fa-dollar-sign"></i>
                            </div>
                            <div className={styles.statInfo}>
                                <h3>{formatPrice(stats.totalRevenue)}</h3>
                                <p>Doanh thu</p>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <i className="fas fa-chart-line"></i>
                            </div>
                            <div className={styles.statInfo}>
                                <h3>{stats.statusBreakdown.length}</h3>
                                <p>Trạng thái</p>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <i className="fas fa-clock"></i>
                            </div>
                            <div className={styles.statInfo}>
                                <h3>{stats.deliveryTimeBreakdown ? stats.deliveryTimeBreakdown.length : 0}</h3>
                                <p>Thời gian giao</p>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <i className="fas fa-hand-holding-usd"></i>
                            </div>
                            <div className={styles.statInfo}>
                                <h3>{stats.totalTips ? formatPrice(stats.totalTips) : '0₫'}</h3>
                                <p>Tổng tip tài xế</p>
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className={styles.filters}>
                        <form onSubmit={handleSearch} className={styles.searchForm}>
                            <input
                                type="text"
                                placeholder="Tìm kiếm theo mã đơn hàng, tên khách hàng..."
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                            />
                            <button type="submit">
                                <i className="fas fa-search"></i>
                            </button>
                        </form>

                        <div className={styles.filterControls}>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                            >
                                <option value="">Tất cả trạng thái</option>
                                <option value="pending">Chờ xác nhận</option>
                                <option value="confirmed">Đã xác nhận</option>
                                <option value="processing">Đang xử lý</option>
                                <option value="shipping">Đang giao</option>
                                <option value="delivered">Đã giao</option>
                                <option value="cancelled">Đã hủy</option>
                            </select>

                            <select
                                value={filters.paymentStatus}
                                onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                            >
                                <option value="">Tất cả thanh toán</option>
                                <option value="pending">Chờ thanh toán</option>
                                <option value="paid">Đã thanh toán</option>
                                <option value="failed">Thanh toán thất bại</option>
                                <option value="refunded">Đã hoàn tiền</option>
                            </select>

                            <select
                                value={filters.deliveryTime || ''}
                                onChange={(e) => handleFilterChange('deliveryTime', e.target.value)}
                            >
                                <option value="">Tất cả thời gian giao</option>
                                <option value="priority">Ưu tiên (19:29)</option>
                                <option value="standard">Tiêu chuẩn (19:35)</option>
                                <option value="economy">Tiết kiệm (19:45)</option>
                            </select>
                        </div>
                    </div>

                    {/* Orders List */}
                    <div className={styles.ordersList}>
                        {loading ? (
                            <div className={styles.loading}>
                                <i className="fas fa-spinner fa-spin"></i>
                                Đang tải...
                            </div>
                        ) : orders.length === 0 ? (
                            <div className={styles.emptyState}>
                                <i className="fas fa-inbox"></i>
                                <p>Không có đơn hàng nào</p>
                            </div>
                        ) : (
                            <>
                                <div className={styles.ordersTable}>
                                    <div className={styles.tableHeader}>
                                        <div>Mã đơn hàng</div>
                                        <div>Khách hàng</div>
                                        <div>Tổng tiền</div>
                                        <div>Thời gian giao</div>
                                        <div>Tip tài xế</div>
                                        <div>Trạng thái</div>
                                        <div>Thanh toán</div>
                                        <div>Ngày tạo</div>
                                        <div>Thao tác</div>
                                    </div>

                                    {orders.map((order) => (
                                        <div key={order._id} className={styles.tableRow}>
                                            <div className={styles.orderNumber}>
                                                <strong>{order.orderNumber}</strong>
                                            </div>
                                            <div className={styles.customerInfo}>
                                                <div>{order.shippingAddress.fullName}</div>
                                                <div className={styles.customerPhone}>
                                                    {order.shippingAddress.phone}
                                                </div>
                                            </div>
                                            <div className={styles.orderTotal}>
                                                <strong>{formatPrice(order.total)}</strong>
                                            </div>
                                            <div className={styles.deliveryTime}>
                                                {order.deliveryTimeSlot === 'priority' && 'Ưu tiên (19:29)'}
                                                {order.deliveryTimeSlot === 'standard' && 'Tiêu chuẩn (19:35)'}
                                                {order.deliveryTimeSlot === 'economy' && 'Tiết kiệm (19:45)'}
                                            </div>
                                            <div className={styles.driverTip}>
                                                {order.driverTip && order.driverTip.amount > 0 ? (
                                                    <span className={styles.tipBadge}>
                                                        +{formatPrice(order.driverTip.amount)}
                                                    </span>
                                                ) : (
                                                    <span className={styles.noTip}>Không có</span>
                                                )}
                                            </div>
                                            <div className={styles.orderStatus}>
                                                <span
                                                    className={styles.statusBadge}
                                                    style={{ backgroundColor: getStatusColor(order.orderStatus) }}
                                                >
                                                    {order.orderStatus === 'pending' && 'Chờ xác nhận'}
                                                    {order.orderStatus === 'confirmed' && 'Đã xác nhận'}
                                                    {order.orderStatus === 'processing' && 'Đang xử lý'}
                                                    {order.orderStatus === 'shipping' && 'Đang giao'}
                                                    {order.orderStatus === 'delivered' && 'Đã giao'}
                                                    {order.orderStatus === 'cancelled' && 'Đã hủy'}
                                                </span>
                                            </div>
                                            <div className={styles.paymentStatus}>
                                                <span
                                                    className={styles.paymentBadge}
                                                    style={{ backgroundColor: getPaymentStatusColor(order.paymentStatus) }}
                                                >
                                                    {order.paymentStatus === 'pending' && 'Chờ thanh toán'}
                                                    {order.paymentStatus === 'paid' && 'Đã thanh toán'}
                                                    {order.paymentStatus === 'failed' && 'Thất bại'}
                                                    {order.paymentStatus === 'refunded' && 'Hoàn tiền'}
                                                </span>
                                            </div>
                                            <div className={styles.orderDate}>
                                                {formatDate(order.createdAt)}
                                            </div>
                                            <div className={styles.actions}>
                                                <button
                                                    className={styles.viewButton}
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    <i className="fas fa-eye"></i>
                                                </button>
                                                <button
                                                    className={styles.editButton}
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <div className={styles.pagination}>
                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                                            disabled={pagination.currentPage === 1}
                                        >
                                            <i className="fas fa-chevron-left"></i>
                                        </button>

                                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                                            <button
                                                key={page}
                                                onClick={() => handlePageChange(page)}
                                                className={page === pagination.currentPage ? styles.activePage : ''}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                                            disabled={pagination.currentPage === pagination.totalPages}
                                        >
                                            <i className="fas fa-chevron-right"></i>
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Order Detail Modal */}
                {selectedOrder && (
                    <OrderDetailModal
                        order={selectedOrder}
                        onClose={() => setSelectedOrder(null)}
                        onUpdateStatus={updateOrderStatus}
                    />
                )}
            </div>
        </div>
    );
}

// Order Detail Modal Component
function OrderDetailModal({ order, onClose, onUpdateStatus }) {
    const [formData, setFormData] = useState({
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        adminNote: order.adminNote || '',
        estimatedDelivery: order.estimatedDelivery ?
            new Date(order.estimatedDelivery).toISOString().split('T')[0] : ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdateStatus(
            order._id,
            formData.orderStatus,
            formData.paymentStatus,
            formData.adminNote,
            formData.estimatedDelivery
        );
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className={styles.detailOverlay} onClick={onClose}>
            <div className={styles.detailModal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.detailHeader}>
                    <h3>Chi tiết đơn hàng {order.orderNumber}</h3>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className={styles.detailContent}>
                    <div className={styles.detailSection}>
                        <h4>Thông tin khách hàng</h4>
                        <div className={styles.customerDetails}>
                            <p><strong>Tên:</strong> {order.shippingAddress.fullName}</p>
                            <p><strong>SĐT:</strong> {order.shippingAddress.phone}</p>
                            <p><strong>Địa chỉ:</strong> {order.shippingAddress.address}, {order.shippingAddress.ward}, {order.shippingAddress.district}, {order.shippingAddress.city}</p>
                            {order.shippingAddress.note && (
                                <p><strong>Ghi chú:</strong> {order.shippingAddress.note}</p>
                            )}
                        </div>
                    </div>

                    <div className={styles.detailSection}>
                        <h4>Sản phẩm</h4>
                        <div className={styles.orderItems}>
                            {order.items.map((item, index) => (
                                <div key={index} className={styles.orderItem}>
                                    <div className={styles.itemImage}>
                                        <img
                                            src={item.productId?.images?.[0]?.url || '/images/default-fruit.jpg'}
                                            alt={item.productName}
                                        />
                                    </div>
                                    <div className={styles.itemInfo}>
                                        <h5>{item.productName}</h5>
                                        <p>Số lượng: {item.quantity} {item.unit}</p>
                                        <p>Giá: {formatPrice(item.price)}</p>
                                    </div>
                                    <div className={styles.itemTotal}>
                                        {formatPrice(item.totalPrice)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.detailSection}>
                        <h4>Thông tin đơn hàng</h4>
                        <div className={styles.orderDetails}>
                            <p><strong>Tạm tính:</strong> {formatPrice(order.subtotal)}</p>
                            <p><strong>Phí giao hàng:</strong> {formatPrice(order.shippingFee)}</p>
                            <p><strong>Giảm giá:</strong> {formatPrice(order.voucherDiscount)}</p>
                            {order.driverTip && order.driverTip.amount > 0 && (
                                <p><strong>Thưởng tài xế:</strong> +{formatPrice(order.driverTip.amount)}</p>
                            )}
                            <p><strong>Tổng cộng:</strong> {formatPrice(order.total)}</p>
                            <p><strong>Phương thức thanh toán:</strong> {order.paymentMethod}</p>
                            <p><strong>Ngày tạo:</strong> {formatDate(order.createdAt)}</p>
                        </div>
                    </div>

                    {/* Thông tin thời gian giao hàng */}
                    <div className={styles.detailSection}>
                        <h4>Thông tin giao hàng</h4>
                        <div className={styles.deliveryDetails}>
                            <p><strong>Khoảng thời gian:</strong>
                                {order.deliveryTimeSlot === 'priority' && 'Ưu tiên (19:29)'}
                                {order.deliveryTimeSlot === 'standard' && 'Tiêu chuẩn (19:35)'}
                                {order.deliveryTimeSlot === 'economy' && 'Tiết kiệm (19:45)'}
                            </p>
                            <p><strong>Thời gian giao:</strong> {order.deliveryTime || '19:35'}</p>
                            <p><strong>Ngày giao:</strong> {order.deliveryDate ? formatDate(order.deliveryDate) : 'Hôm nay'}</p>
                            {order.estimatedDelivery && (
                                <p><strong>Dự kiến giao:</strong> {formatDate(order.estimatedDelivery)}</p>
                            )}
                            {order.actualDelivery && (
                                <p><strong>Thực tế giao:</strong> {formatDate(order.actualDelivery)}</p>
                            )}
                        </div>
                    </div>

                    {/* Thông tin voucher */}
                    {order.appliedVoucher && (
                        <div className={styles.detailSection}>
                            <h4>Voucher áp dụng</h4>
                            <div className={styles.voucherDetails}>
                                <p><strong>Mã voucher:</strong> {order.appliedVoucher.code}</p>
                                <p><strong>Giảm giá:</strong> -{formatPrice(order.appliedVoucher.discountAmount)}</p>
                                {order.appliedVoucher.discountType && (
                                    <p><strong>Loại giảm giá:</strong>
                                        {order.appliedVoucher.discountType === 'percentage' && 'Phần trăm'}
                                        {order.appliedVoucher.discountType === 'fixed_amount' && 'Số tiền cố định'}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Ghi chú khách hàng */}
                    {order.customerNote && (
                        <div className={styles.detailSection}>
                            <h4>Ghi chú khách hàng</h4>
                            <div className={styles.customerNote}>
                                <p>{order.customerNote}</p>
                            </div>
                        </div>
                    )}

                    <div className={styles.detailSection}>
                        <h4>Cập nhật trạng thái</h4>
                        <form onSubmit={handleSubmit} className={styles.updateForm}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Trạng thái đơn hàng</label>
                                    <select
                                        value={formData.orderStatus}
                                        onChange={(e) => setFormData(prev => ({ ...prev, orderStatus: e.target.value }))}
                                    >
                                        <option value="pending">Chờ xác nhận</option>
                                        <option value="confirmed">Đã xác nhận</option>
                                        <option value="processing">Đang xử lý</option>
                                        <option value="shipping">Đang giao</option>
                                        <option value="delivered">Đã giao</option>
                                        <option value="cancelled">Đã hủy</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Trạng thái thanh toán</label>
                                    <select
                                        value={formData.paymentStatus}
                                        onChange={(e) => setFormData(prev => ({ ...prev, paymentStatus: e.target.value }))}
                                    >
                                        <option value="pending">Chờ thanh toán</option>
                                        <option value="paid">Đã thanh toán</option>
                                        <option value="failed">Thanh toán thất bại</option>
                                        <option value="refunded">Đã hoàn tiền</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Ngày giao hàng dự kiến</label>
                                <input
                                    type="date"
                                    value={formData.estimatedDelivery}
                                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedDelivery: e.target.value }))}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Ghi chú admin</label>
                                <textarea
                                    value={formData.adminNote}
                                    onChange={(e) => setFormData(prev => ({ ...prev, adminNote: e.target.value }))}
                                    rows="3"
                                    placeholder="Ghi chú cho khách hàng..."
                                />
                            </div>

                            <div className={styles.formActions}>
                                <button type="button" onClick={onClose} className={styles.cancelButton}>
                                    Hủy
                                </button>
                                <button type="submit" className={styles.updateButton}>
                                    <i className="fas fa-save"></i>
                                    Cập nhật
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
