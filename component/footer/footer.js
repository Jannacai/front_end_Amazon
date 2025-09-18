import styles from './footer.module.css'
import Link from 'next/link' // Thêm import Link

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.footerContent}>
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Hoa Quả Amazon</h3>
                        <p className={styles.description}>
                            Cung cấp trái cây tươi ngon chất lượng cao,
                            giao hàng nhanh chóng tận nơi.
                        </p>
                        <div className={styles.social}>
                            <Link href="#" className={styles.socialLink}>📘</Link>
                            <Link href="#" className={styles.socialLink}>📷</Link>
                            <Link href="#" className={styles.socialLink}>🐦</Link>
                        </div>
                    </div>

                    <div className={styles.section}>
                        <h4 className={styles.sectionTitle}>Liên kết nhanh</h4>
                        <ul className={styles.linkList}>
                            <li><Link href="/">Trang chủ</Link></li>
                            <li><Link href="/products">Sản phẩm</Link></li>
                            <li><Link href="/categories">Danh mục</Link></li>
                            <li><Link href="/about">Giới thiệu</Link></li>
                        </ul>
                    </div>

                    <div className={styles.section}>
                        <h4 className={styles.sectionTitle}>Hỗ trợ</h4>
                        <ul className={styles.linkList}>
                            <li><Link href="/contact">Liên hệ</Link></li>
                            <li><Link href="/shipping">Vận chuyển</Link></li>
                            <li><Link href="/return">Đổi trả</Link></li>
                            <li><Link href="/faq">FAQ</Link></li>
                        </ul>
                    </div>

                    <div className={styles.section}>
                        <h4 className={styles.sectionTitle}>Liên hệ</h4>
                        <div className={styles.contactInfo}>
                            <p>📞 0123 456 789</p>
                            <p>📧 info@traicayxanhtuoi.com</p>
                            <p>📍 123 Đường ABC, Quận XYZ, TP.HCM</p>
                        </div>
                    </div>
                </div>

                <div className={styles.footerBottom}>
                    <p>&copy; 2025 Hoa Quả Amazon. Tất cả quyền được bảo lưu.</p>
                </div>
            </div>
        </footer>
    )
}
