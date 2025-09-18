import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts';
import styles from './UserProfileModal.module.css';

export default function UserProfileModal({ isOpen, onClose }) {
    const { user, updateAuth } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        city: 'Hồ Chí Minh',
        district: '',
        ward: ''
    });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Danh sách quận/huyện HCM - sử dụng useMemo để tránh tạo lại array
    const hcmDistricts = useMemo(() => [
        'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10',
        'Quận 11', 'Quận 12', 'Quận Bình Tân', 'Quận Bình Thạnh', 'Quận Gò Vấp', 'Quận Phú Nhuận', 'Quận Tân Bình', 'Quận Tân Phú',
        'Huyện Bình Chánh', 'Huyện Cần Giờ', 'Huyện Củ Chi', 'Huyện Hóc Môn', 'Huyện Nhà Bè'
    ], []);

    // Danh sách phường/xã mẫu cho HCM - sử dụng useMemo để tránh tạo lại array
    const hcmWards = useMemo(() => [
        'Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 8', 'Phường 9', 'Phường 10',
        'Phường 11', 'Phường 12', 'Phường 13', 'Phường 14', 'Phường 15', 'Phường 16', 'Phường 17', 'Phường 18', 'Phường 19', 'Phường 20',
        'Phường 21', 'Phường 22', 'Phường 23', 'Phường 24', 'Phường 25', 'Phường 26', 'Phường 27', 'Phường 28', 'Phường 29', 'Phường 30'
    ], []);

    // Khởi tạo form data từ user hiện tại
    useEffect(() => {
        if (user && isOpen) {
            setFormData({
                fullName: user.fullName || '',
                phone: user.phone || '',
                address: user.address || '',
                city: user.city || 'Hồ Chí Minh',
                district: user.district || '',
                ward: user.ward || ''
            });
            setMessage('');
        }
    }, [user, isOpen]);

    // Tối ưu hóa: Sử dụng useCallback để tránh tạo lại function
    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    // Tối ưu hóa: Sử dụng useCallback để tránh tạo lại function
    const validateForm = useCallback(() => {
        if (!formData.fullName.trim()) {
            setMessage('Vui lòng nhập họ và tên');
            return false;
        }
        if (!formData.phone.trim()) {
            setMessage('Vui lòng nhập số điện thoại');
            return false;
        }
        if (!formData.address.trim()) {
            setMessage('Vui lòng nhập địa chỉ');
            return false;
        }
        if (!formData.district) {
            setMessage('Vui lòng chọn quận/huyện');
            return false;
        }
        if (!formData.ward) {
            setMessage('Vui lòng chọn phường/xã');
            return false;
        }
        return true;
    }, [formData]);

    // Tối ưu hóa: Sử dụng useCallback để tránh tạo lại function
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setMessage('');

        try {
            const response = await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/update-profile`,
                formData,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    }
                }
            );

            console.log('Profile update response:', response.data);

            // Cập nhật user data trong context
            updateAuth(response.data.user, true);

            setMessage('Cập nhật thông tin thành công!');

            // Đóng modal sau 1.5 giây và đóng cả modal thông tin
            setTimeout(() => {
                onClose();
                // Thông báo cho parent component để đóng modal thông tin
                window.dispatchEvent(new CustomEvent('profileUpdated'));
            }, 1500);

        } catch (error) {
            console.error('Profile update error:', error.response?.data || error.message);
            setMessage(error.response?.data?.message || 'Lỗi xảy ra khi cập nhật thông tin');
        } finally {
            setIsLoading(false);
        }
    }, [formData, validateForm, updateAuth, onClose]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <button className={styles.closeButton} onClick={onClose}>
                    &times;
                </button>

                <div className={styles.header}>
                    <div className={styles.logo}>
                        <i className="fas fa-user-edit"></i>
                        <h1 className={styles.title}>Chỉnh sửa thông tin</h1>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.field}>
                        <label htmlFor="fullName" className={styles.label}>Họ và tên *</label>
                        <input
                            type="text"
                            id="fullName"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            placeholder="Nhập họ và tên đầy đủ"
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="phone" className={styles.label}>Số điện thoại *</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            placeholder="VD: 0901234567"
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="district" className={styles.label}>Quận/Huyện *</label>
                        <select
                            id="district"
                            name="district"
                            value={formData.district}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            className={styles.select}
                        >
                            <option value="">Chọn quận/huyện</option>
                            {hcmDistricts.map((district) => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="ward" className={styles.label}>Phường/Xã *</label>
                        <select
                            id="ward"
                            name="ward"
                            value={formData.ward}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            className={styles.select}
                        >
                            <option value="">Chọn phường/xã</option>
                            {hcmWards.map((ward) => (
                                <option key={ward} value={ward}>{ward}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="address" className={styles.label}>Địa chỉ chi tiết *</label>
                        <textarea
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            placeholder="Nhập địa chỉ chi tiết (số nhà, tên đường)"
                            rows="3"
                            className={styles.textarea}
                        />
                    </div>

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
                    </button>
                </form>

                {message && (
                    <p className={`${styles.message} ${message.includes('thành công') ? styles.success : styles.error}`}>
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
}
