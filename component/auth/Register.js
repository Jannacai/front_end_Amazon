import { useState } from 'react';
import axios from 'axios';
import styles from './Register.module.css';

export default function Register({ onSwitchToLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: '',
        address: '',
        city: 'Hồ Chí Minh',
        district: '',
        ward: ''
    });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Danh sách quận/huyện HCM
    const hcmDistricts = [
        'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10',
        'Quận 11', 'Quận 12', 'Quận Bình Tân', 'Quận Bình Thạnh', 'Quận Gò Vấp', 'Quận Phú Nhuận', 'Quận Tân Bình', 'Quận Tân Phú',
        'Huyện Bình Chánh', 'Huyện Cần Giờ', 'Huyện Củ Chi', 'Huyện Hóc Môn', 'Huyện Nhà Bè'
    ];

    // Danh sách phường/xã mẫu cho HCM (có thể mở rộng)
    const hcmWards = [
        'Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 8', 'Phường 9', 'Phường 10',
        'Phường 11', 'Phường 12', 'Phường 13', 'Phường 14', 'Phường 15', 'Phường 16', 'Phường 17', 'Phường 18', 'Phường 19', 'Phường 20',
        'Phường 21', 'Phường 22', 'Phường 23', 'Phường 24', 'Phường 25', 'Phường 26', 'Phường 27', 'Phường 28', 'Phường 29', 'Phường 30',
        'Xã An Phú', 'Xã An Phú Tây', 'Xã Bình Chánh', 'Xã Bình Hưng', 'Xã Bình Lợi', 'Xã Đa Phước', 'Xã Hưng Long', 'Xã Lê Minh Xuân',
        'Xã Phạm Văn Hai', 'Xã Phong Phú', 'Xã Quy Đức', 'Xã Tân Kiên', 'Xã Tân Nhựt', 'Xã Tân Quý Tây', 'Xã Tân Túc', 'Xã Vĩnh Lộc A',
        'Xã Vĩnh Lộc B', 'Xã An Lạc', 'Xã An Lạc A', 'Xã Bình Hưng Hòa', 'Xã Bình Hưng Hòa A', 'Xã Bình Trị Đông', 'Xã Bình Trị Đông A',
        'Xã Bình Trị Đông B', 'Xã Tân Tạo', 'Xã Tân Tạo A', 'Xã Tân Thành', 'Xã Tân Thành A', 'Xã Tân Thành B', 'Xã Tân Thành C'
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateForm = () => {
        if (!formData.fullName.trim()) {
            setMessage('Vui lòng nhập họ và tên');
            return false;
        }
        if (formData.password.length < 6) {
            setMessage('Mật khẩu phải có ít nhất 6 ký tự');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setMessage('Mật khẩu xác nhận không khớp');
            return false;
        }
        if (!formData.phone.trim()) {
            setMessage('Vui lòng nhập số điện thoại');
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
        if (!formData.address.trim()) {
            setMessage('Vui lòng nhập địa chỉ');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');

        if (!validateForm()) {
            setIsLoading(false);
            return;
        }

        try {
            const response = await axios.post(`/api/auth/register`, {
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                district: formData.district,
                ward: formData.ward
            });

            setMessage('Đăng ký thành công! Vui lòng đăng nhập.');
            // Clear form
            setFormData({
                email: '',
                password: '',
                confirmPassword: '',
                fullName: '',
                phone: '',
                address: '',
                city: 'Hồ Chí Minh',
                district: '',
                ward: ''
            });
            // Switch to login after 2 seconds
            setTimeout(() => {
                if (onSwitchToLogin) {
                    onSwitchToLogin();
                }
            }, 2000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Lỗi xảy ra');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.logo}>
                <i className="fas fa-apple-alt"></i>
                <h1 className={styles.brandTitle}>Hoa Quả Amazon</h1>
            </div>
            <h2 className={styles.title}>Đăng ký</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label htmlFor="fullName" className={styles.label}>
                        Họ và tên *
                    </label>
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
                    <label htmlFor="email" className={styles.label}>
                        Email *
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="Nhập email của bạn"
                        className={styles.input}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="phone" className={styles.label}>
                        Số điện thoại *
                    </label>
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
                    <label htmlFor="district" className={styles.label}>
                        Quận/Huyện *
                    </label>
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
                            <option key={district} value={district}>
                                {district}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label htmlFor="ward" className={styles.label}>
                        Phường/Xã *
                    </label>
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
                            <option key={ward} value={ward}>
                                {ward}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label htmlFor="address" className={styles.label}>
                        Địa chỉ chi tiết *
                    </label>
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

                <div className={styles.field}>
                    <label htmlFor="password" className={styles.label}>
                        Mật khẩu *
                    </label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="Nhập mật khẩu (ít nhất 6 ký tự)"
                        className={styles.input}
                        autoComplete="new-password"
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="confirmPassword" className={styles.label}>
                        Xác nhận mật khẩu *
                    </label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="Nhập lại mật khẩu"
                        className={styles.input}
                        autoComplete="new-password"
                    />
                </div>

                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isLoading}
                >
                    {isLoading ? 'Đang đăng ký...' : 'Đăng ký'}
                </button>
            </form>
            {message && (
                <p className={`${styles.message} ${message.includes('thành công') ? styles.success : styles.error}`}>
                    {message}
                </p>
            )}
        </div>
    );
}