import { useState, useContext } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts';
import styles from './Login.module.css';

export default function Login({ isOpen, onClose }) {
    const { setUser, setIsAuthenticated, updateAuth } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await axios.post(`${apiUrl}/api/auth/login`, {
                email,
                password,
            }, {
                headers: { 'Content-Type': 'application/json' }
            });

            localStorage.setItem('accessToken', response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);

            // Chỉ sử dụng updateAuth để cập nhật state
            updateAuth(response.data.user, true);

            setMessage(`Đăng nhập thành công! Chào mừng ${response.data.user.fullName || response.data.user.email}`);

            // Đóng modal sau 1 giây để user thấy thông báo
            setTimeout(() => {
                if (onClose && typeof onClose === 'function') {
                    onClose();
                }
            }, 1000);
        } catch (error) {
            if (error.response) {
                // Server trả về error response
                setMessage(error.response.data?.message || `Lỗi server: ${error.response.status}`);
            } else if (error.request) {
                // Request được gửi nhưng không nhận được response
                setMessage('Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.');
            } else {
                // Lỗi khác
                setMessage(`Lỗi: ${error.message}`);
            }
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
            <h2 className={styles.title}>Đăng nhập</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label htmlFor="email" className={styles.label}>
                        Email
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className={styles.input}
                        placeholder="Nhập email của bạn"
                        disabled={isLoading}
                    />
                </div>
                <div className={styles.field}>
                    <label htmlFor="password" className={styles.label}>
                        Mật khẩu
                    </label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className={styles.input}
                        placeholder="Nhập mật khẩu của bạn"
                        disabled={isLoading}
                    />
                </div>
                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isLoading}
                >
                    {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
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