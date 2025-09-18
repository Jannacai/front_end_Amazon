import React from 'react';
import styles from '../styles/ThuyPage.module.css';

const ThuyPage = () => {
    return (
        <div className={styles.thuyPage}>
            <div className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>Mệnh Thủy</h1>
                    <p className={styles.heroSubtitle}>Thủy Hắc - Sự uyển chuyển và trí tuệ</p>
                    <div className={styles.heroDescription}>
                        <p>Mệnh Thủy đại diện cho sự uyển chuyển, trí tuệ và khả năng thích ứng.
                            Những người mệnh Thủy thường có tính cách linh hoạt, sáng tạo và có khả năng giao tiếp tốt.</p>
                    </div>
                    <button className={styles.ctaButton}>Đặt Tiệc Mệnh Thủy</button>
                </div>
                <div className={styles.heroImage}>
                    <img src="/assets/img/drop.png" alt="Mệnh Thủy" />
                </div>
            </div>

            <section className={`${styles.section} ${styles.characteristics}`}>
                <h2 className={styles.sectionTitle}>Đặc Điểm Mệnh Thủy</h2>
                <div className={styles.grid}>
                    <div className={styles.card}>
                        <div className={styles.icon}>🌊</div>
                        <h3>Uyển chuyển</h3>
                        <p>Khả năng thích ứng và linh hoạt</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🧠</div>
                        <h3>Trí tuệ</h3>
                        <p>Sự thông minh và khả năng học hỏi nhanh</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>💬</div>
                        <h3>Giao tiếp</h3>
                        <p>Khả năng giao tiếp và thuyết phục xuất sắc</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🎭</div>
                        <h3>Sáng tạo</h3>
                        <p>Giàu trí tưởng tượng và ý tưởng độc đáo</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.luckyElements}`}>
                <h2 className={styles.sectionTitle}>Màu May Mắn</h2>
                <div className={styles.colorPalette}>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#2196F3' }}></div>
                        <span>Xanh dương</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#64B5F6' }}></div>
                        <span>Xanh dương nhạt</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#0D47A1' }}></div>
                        <span>Xanh navy</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#A8D8EA' }}></div>
                        <span>Xanh pastel</span>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.services}`}>
                <h2 className={styles.sectionTitle}>Dịch Vụ Đặt Tiệc Mệnh Thủy</h2>
                <div className={styles.serviceGrid}>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Sinh Nhật</h3>
                        <p>Thiết kế tiệc sinh nhật hiện đại với tông màu xanh dương</p>
                        <div className={styles.price}>Từ 1.900.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Cưới</h3>
                        <p>Tiệc cưới lãng mạn với decor tinh tế, hiện đại</p>
                        <div className={styles.price}>Từ 9.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Công Ty</h3>
                        <p>Sự kiện doanh nghiệp sáng tạo và hiện đại</p>
                        <div className={styles.price}>Từ 4.800.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Gia Đình</h3>
                        <p>Tiệc gia đình vui tươi với không gian hiện đại</p>
                        <div className={styles.price}>Từ 1.400.000đ</div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.testimonials}`}>
                <h2 className={styles.sectionTitle}>Ý Kiến Khách Hàng</h2>
                <div className={styles.testimonialGrid}>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc sinh nhật với màu xanh mệnh Thủy rất tinh tế và hiện đại. Trang trí đẹp mắt, dịch vụ chuyên nghiệp."
                        </div>
                        <div className={styles.author}>
                            <strong>Hoàng Thị Linh</strong><br />
                            Khách hàng từ Cần Thơ
                        </div>
                    </div>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc cưới với decor xanh dương rất lãng mạn và sang trọng. Chúng tôi rất hài lòng với tất cả dịch vụ."
                        </div>
                        <div className={styles.author}>
                            <strong>Đỗ Văn Đức</strong><br />
                            Khách hàng từ TP.HCM
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ThuyPage;
