import { useState } from 'react';
import styles from './AuthModal.module.css';
import Login from './login';
import Register from './Register';

export default function AuthModal({ isOpen, onClose }) {
    const [isLogin, setIsLogin] = useState(true);

    if (!isOpen) return null;

    const handleSwitchToLogin = () => {
        setIsLogin(true);
    };

    const handleSwitchToRegister = () => {
        setIsLogin(false);
    };

    // Reset về login khi đóng modal
    const handleClose = () => {
        setIsLogin(true);
        onClose();
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modalContent} ${!isLogin ? styles.modalContentLarge : ''}`}>
                <button className={styles.closeButton} onClick={handleClose}>
                    &times;
                </button>
                {isLogin ? (
                    <Login isOpen={isOpen} onClose={handleClose} />
                ) : (
                    <Register onSwitchToLogin={handleSwitchToLogin} />
                )}
                <p className={styles.toggleText}>
                    {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
                    <button
                        className={styles.toggleButton}
                        onClick={isLogin ? handleSwitchToRegister : handleSwitchToLogin}
                    >
                        {isLogin ? 'Đăng ký' : 'Đăng nhập'}
                    </button>
                </p>
            </div>
        </div>
    );
}