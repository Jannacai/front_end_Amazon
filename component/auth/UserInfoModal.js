import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts';
import styles from './UserInfoModal.module.css';
import UserProfileModal from './UserProfileModal';
import axios from 'axios';

const api = axios.create({
    baseURL: '' // Sử dụng Next.js API route
});

export default function UserInfoModal({ isOpen, onClose }) {
    const { user } = useAuth();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [shippingAddresses, setShippingAddresses] = useState([]);
    const [loading, setLoading] = useState(false);

    // Lấy danh sách địa chỉ giao hàng
    const fetchShippingAddresses = async () => {
        if (!isOpen || !user) return;

        setLoading(true);
        try {
            const response = await api.get('/api/users/shipping-addresses', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setShippingAddresses(response.data.addresses || []);
        } catch (err) {
            console.error('Lỗi khi lấy danh sách địa chỉ:', err);
        } finally {
            setLoading(false);
        }
    };

    // Lắng nghe sự kiện cập nhật thành công
    useEffect(() => {
        const handleProfileUpdated = () => {
            setIsEditModalOpen(false);
            onClose();
        };

        window.addEventListener('profileUpdated', handleProfileUpdated);

        return () => {
            window.removeEventListener('profileUpdated', handleProfileUpdated);
        };
    }, [onClose]);

    // Load địa chỉ khi modal mở
    useEffect(() => {
        if (isOpen) {
            fetchShippingAddresses();
        }
    }, [isOpen, user]);

    if (!isOpen) return null;

    const handleEditClick = () => {
        setIsEditModalOpen(true);
    };

    const handleEditClose = () => {
        setIsEditModalOpen(false);
    };

    const handleClose = () => {
        setIsEditModalOpen(false);
        onClose();
    };

    // Lấy địa chỉ mặc định
    const defaultAddress = shippingAddresses.find(addr => addr.isDefault) || shippingAddresses[0];

    return (
        <>
            <div className={styles.modalOverlay}>
                <div className={styles.modalContent}>
                    <button className={styles.closeButton} onClick={onClose}>
                        &times;
                    </button>

                    <div className={styles.header}>
                        <div className={styles.logo}>
                            <i className="fas fa-user-circle"></i>
                            <h1 className={styles.title}>Thông tin người dùng</h1>
                        </div>
                    </div>

                    <div className={styles.userInfo}>
                        <div className={styles.infoSection}>
                            <h3 className={styles.sectionTitle}>Thông tin cá nhân</h3>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Họ và tên:</span>
                                <span className={styles.value}>{user?.fullName || 'Chưa cập nhật'}</span>
                            </div>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Email:</span>
                                <span className={styles.value}>{user?.email || 'Chưa cập nhật'}</span>
                            </div>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Số điện thoại:</span>
                                <span className={styles.value}>{user?.phone || 'Chưa cập nhật'}</span>
                            </div>
                        </div>

                        <div className={styles.infoSection}>
                            <h3 className={styles.sectionTitle}>Địa chỉ giao hàng</h3>

                            {loading ? (
                                <div className={styles.loading}>Đang tải...</div>
                            ) : shippingAddresses.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <p>Chưa có địa chỉ giao hàng nào</p>
                                </div>
                            ) : (
                                <>
                                    {defaultAddress && (
                                        <div className={styles.defaultAddress}>
                                            <div className={styles.addressHeader}>
                                                <span className={styles.defaultBadge}>Địa chỉ mặc định</span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.label}>Họ tên:</span>
                                                <span className={styles.value}>{defaultAddress.fullName}</span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.label}>Số điện thoại:</span>
                                                <span className={styles.value}>{defaultAddress.phone}</span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.label}>Địa chỉ:</span>
                                                <span className={styles.value}>
                                                    {defaultAddress.address}, {defaultAddress.ward}, {defaultAddress.district}, {defaultAddress.city}
                                                </span>
                                            </div>
                                            {defaultAddress.note && (
                                                <div className={styles.infoRow}>
                                                    <span className={styles.label}>Ghi chú:</span>
                                                    <span className={styles.value}>{defaultAddress.note}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {shippingAddresses.length > 1 && (
                                        <div className={styles.additionalAddresses}>
                                            <p className={styles.addressCount}>
                                                Và {shippingAddresses.length - 1} địa chỉ khác
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className={styles.infoSection}>
                            <h3 className={styles.sectionTitle}>Thông tin tài khoản</h3>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Vai trò:</span>
                                <span className={styles.value}>
                                    {user?.role === 'admin' ? 'Quản trị viên' :
                                        user?.role === 'manager' ? 'Quản lý' :
                                            user?.role === 'employee' ? 'Nhân viên' : 'Khách hàng'}
                                </span>
                            </div>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Ngày tham gia:</span>
                                <span className={styles.value}>
                                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
                                </span>
                            </div>
                        </div>

                        <div className={styles.actions}>
                            <button className={styles.editButton} onClick={handleEditClick}>
                                <i className="fas fa-edit"></i>
                                Chỉnh sửa thông tin
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <UserProfileModal
                isOpen={isEditModalOpen}
                onClose={handleEditClose}
            />
        </>
    );
}
