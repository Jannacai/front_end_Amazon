import React, { useState, useEffect } from 'react';
import styles from './UserInfoModal.module.css'; // Sử dụng CSS của UserInfoModal
import { useAuth } from '../../contexts';
import axios from 'axios';

const api = axios.create({
    baseURL: '' // Sử dụng Next.js API route
});

const ShippingInfoModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [shippingAddresses, setShippingAddresses] = useState([]);
    const [currentAddress, setCurrentAddress] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        city: 'Hồ Chí Minh',
        district: 'Quận 1',
        ward: '',
        note: '',
        isDefault: false
    });

    // Lấy danh sách địa chỉ giao hàng
    const fetchShippingAddresses = async () => {
        if (!isOpen || !user) return;

        setLoading(true);
        setError('');

        try {
            const response = await api.get('/api/users/shipping-addresses', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setShippingAddresses(response.data.addresses || []);
        } catch (err) {
            console.error('Lỗi khi lấy danh sách địa chỉ:', err);
            setError('Không thể tải danh sách địa chỉ giao hàng');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý thay đổi input
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            fullName: '',
            phone: '',
            address: '',
            city: 'Hồ Chí Minh',
            district: 'Quận 1',
            ward: '',
            note: '',
            isDefault: false
        });
        setCurrentAddress(null);
        setIsEditing(false);
        setIsAdding(false);
        setError('');
        setSuccess('');
    };

    // Thêm địa chỉ mới
    const handleAddAddress = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/api/users/shipping-addresses', formData, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            setSuccess('Thêm địa chỉ giao hàng thành công');
            resetForm();
            fetchShippingAddresses();
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra khi thêm địa chỉ');
        } finally {
            setLoading(false);
        }
    };

    // Cập nhật địa chỉ
    const handleUpdateAddress = async (e) => {
        e.preventDefault();
        if (!currentAddress) return;

        setLoading(true);
        setError('');

        try {
            const response = await api.put(`/api/users/shipping-addresses/${currentAddress._id}`, formData, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            setSuccess('Cập nhật địa chỉ giao hàng thành công');
            resetForm();
            fetchShippingAddresses();
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật địa chỉ');
        } finally {
            setLoading(false);
        }
    };

    // Xóa địa chỉ
    const handleDeleteAddress = async (addressId) => {
        if (!window.confirm('Bạn có chắc muốn xóa địa chỉ này?')) return;

        setLoading(true);
        setError('');

        try {
            await api.delete(`/api/users/shipping-addresses/${addressId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            setSuccess('Xóa địa chỉ giao hàng thành công');
            fetchShippingAddresses();
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa địa chỉ');
        } finally {
            setLoading(false);
        }
    };

    // Chỉnh sửa địa chỉ
    const handleEdit = (address) => {
        setCurrentAddress(address);
        setFormData({
            fullName: address.fullName || '',
            phone: address.phone || '',
            address: address.address || '',
            city: address.city || 'Hồ Chí Minh',
            district: address.district || 'Quận 1',
            ward: address.ward || '',
            note: address.note || '',
            isDefault: address.isDefault || false
        });
        setIsEditing(true);
        setIsAdding(false);
    };

    // Thêm mới
    const handleAddNew = () => {
        resetForm();
        setIsAdding(true);
        setIsEditing(false);
    };

    // Đặt làm mặc định
    const handleSetDefault = async (addressId) => {
        try {
            await api.patch(`/api/users/shipping-addresses/${addressId}`, { isDefault: true }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            setSuccess('Đã đặt địa chỉ làm mặc định');
            fetchShippingAddresses();
        } catch (err) {
            setError('Không thể đặt địa chỉ làm mặc định');
        }
    };

    // Load địa chỉ khi modal mở
    useEffect(() => {
        if (isOpen) {
            fetchShippingAddresses();
        }
    }, [isOpen, user]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý thông tin giao hàng</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Messages */}
                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                {/* Add/Edit Form */}
                {(isAdding || isEditing) && (
                    <div className={styles.formSection}>
                        <h3>{isEditing ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}</h3>

                        <form onSubmit={isEditing ? handleUpdateAddress : handleAddAddress} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Họ tên *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Nhập họ tên"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Số điện thoại *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Nhập số điện thoại"
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Địa chỉ *</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Nhập địa chỉ chi tiết"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Thành phố *</label>
                                    <select
                                        name="city"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Quận/Huyện *</label>
                                    <select
                                        name="district"
                                        value={formData.district}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="Quận 1">Quận 1</option>
                                        <option value="Quận 2">Quận 2</option>
                                        <option value="Quận 3">Quận 3</option>
                                        <option value="Quận 4">Quận 4</option>
                                        <option value="Quận 5">Quận 5</option>
                                        <option value="Quận 6">Quận 6</option>
                                        <option value="Quận 7">Quận 7</option>
                                        <option value="Quận 8">Quận 8</option>
                                        <option value="Quận 9">Quận 9</option>
                                        <option value="Quận 10">Quận 10</option>
                                        <option value="Quận 11">Quận 11</option>
                                        <option value="Quận 12">Quận 12</option>
                                        <option value="Quận Bình Tân">Quận Bình Tân</option>
                                        <option value="Quận Bình Thạnh">Quận Bình Thạnh</option>
                                        <option value="Quận Gò Vấp">Quận Gò Vấp</option>
                                        <option value="Quận Phú Nhuận">Quận Phú Nhuận</option>
                                        <option value="Quận Tân Bình">Quận Tân Bình</option>
                                        <option value="Quận Tân Phú">Quận Tân Phú</option>
                                        <option value="Huyện Bình Chánh">Huyện Bình Chánh</option>
                                        <option value="Huyện Cần Giờ">Huyện Cần Giờ</option>
                                        <option value="Huyện Củ Chi">Huyện Củ Chi</option>
                                        <option value="Huyện Hóc Môn">Huyện Hóc Môn</option>
                                        <option value="Huyện Nhà Bè">Huyện Nhà Bè</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Phường/Xã *</label>
                                <input
                                    type="text"
                                    name="ward"
                                    value={formData.ward}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Nhập phường/xã"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Ghi chú</label>
                                <textarea
                                    name="note"
                                    value={formData.note}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="Ghi chú về địa chỉ..."
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        name="isDefault"
                                        checked={formData.isDefault}
                                        onChange={handleInputChange}
                                    />
                                    <span>Đặt làm địa chỉ mặc định</span>
                                </label>
                            </div>

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (isEditing ? 'Cập nhật' : 'Thêm mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Address List */}
                <div className={styles.addressSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách địa chỉ giao hàng</h3>
                        <button
                            className={styles.addButton}
                            onClick={handleAddNew}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm địa chỉ
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : shippingAddresses.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-map-marker-alt"></i>
                            <p>Chưa có địa chỉ giao hàng nào</p>
                        </div>
                    ) : (
                        <div className={styles.addressList}>
                            {shippingAddresses.map(address => (
                                <div key={address._id} className={styles.addressItem}>
                                    <div className={styles.addressHeader}>
                                        <div className={styles.addressInfo}>
                                            <h4>{address.fullName}</h4>
                                            {address.isDefault && (
                                                <span className={styles.defaultBadge}>Mặc định</span>
                                            )}
                                        </div>
                                        <div className={styles.addressActions}>
                                            <button
                                                className={styles.editBtn}
                                                onClick={() => handleEdit(address)}
                                            >
                                                <i className="fas fa-edit"></i>
                                                Sửa
                                            </button>
                                            <button
                                                className={styles.deleteBtn}
                                                onClick={() => handleDeleteAddress(address._id)}
                                            >
                                                <i className="fas fa-trash"></i>
                                                Xóa
                                            </button>
                                        </div>
                                    </div>

                                    <div className={styles.addressDetails}>
                                        <p><strong>SĐT:</strong> {address.phone}</p>
                                        <p><strong>Địa chỉ:</strong> {address.address}, {address.ward}</p>
                                        <p><strong>Quận/Huyện:</strong> {address.district}, {address.city}</p>
                                        {address.note && <p><strong>Ghi chú:</strong> {address.note}</p>}
                                    </div>

                                    {!address.isDefault && (
                                        <div className={styles.addressStatus}>
                                            <button
                                                className={styles.setDefaultBtn}
                                                onClick={() => handleSetDefault(address._id)}
                                            >
                                                <i className="fas fa-star"></i>
                                                Đặt làm mặc định
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShippingInfoModal;
