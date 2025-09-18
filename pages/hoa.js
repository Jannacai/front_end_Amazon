import React from 'react';
import styles from '../styles/HoaPage.module.css';

const HoaPage = () => {
    return (
        <div className={styles.hoaPage}>
            <div className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>Mệnh Hỏa</h1>
                    <p className={styles.heroSubtitle}>Hỏa Đỏ - Sự nhiệt huyết và đam mê</p>
                    <div className={styles.heroDescription}>
                        <p>Mệnh Hỏa đại diện cho sự nhiệt huyết, đam mê và năng lượng mạnh mẽ.
                            Những người mệnh Hỏa thường có tính cách sôi nổi, nhiệt tình và có khả năng lãnh đạo xuất sắc.</p>
                    </div>
                    <button className={styles.ctaButton}>Đặt Tiệc Mệnh Hỏa</button>
                </div>
                <div className={styles.heroImage}>
                    <img src="/assets/img/fire.png" alt="Mệnh Hỏa" />
                </div>
            </div>

            <section className={`${styles.section} ${styles.characteristics}`}>
                <h2 className={styles.sectionTitle}>Đặc Điểm Mệnh Hỏa</h2>
                <div className={styles.grid}>
                    <div className={styles.card}>
                        <div className={styles.icon}>🔥</div>
                        <h3>Nhiệt huyết</h3>
                        <p>Đầy năng lượng và nhiệt tình</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>❤️</div>
                        <h3>Đam mê</h3>
                        <p>Yêu thích những gì mình làm</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>👑</div>
                        <h3>Lãnh đạo</h3>
                        <p>Khả năng lãnh đạo và thuyết phục</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>⚡</div>
                        <h3>Năng động</h3>
                        <p>Luôn tràn đầy năng lượng và sáng tạo</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.luckyElements}`}>
                <h2 className={styles.sectionTitle}>Màu May Mắn</h2>
                <div className={styles.colorPalette}>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#F44336' }}></div>
                        <span>Đỏ</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FF8A80' }}></div>
                        <span>Đỏ cam</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#D32F2F' }}></div>
                        <span>Đỏ đậm</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFB3BA' }}></div>
                        <span>Hồng cam</span>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.services}`}>
                <h2 className={styles.sectionTitle}>Dịch Vụ Đặt Tiệc Mệnh Hỏa</h2>
                <div className={styles.serviceGrid}>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Sinh Nhật</h3>
                        <p>Thiết kế tiệc sinh nhật sôi động với tông màu đỏ cam</p>
                        <div className={styles.price}>Từ 2.100.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Cưới</h3>
                        <p>Tiệc cưới lãng mạn với decor đỏ cam nhiệt huyết</p>
                        <div className={styles.price}>Từ 11.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Công Ty</h3>
                        <p>Sự kiện doanh nghiệp năng động và sáng tạo</p>
                        <div className={styles.price}>Từ 5.500.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Gia Đình</h3>
                        <p>Tiệc gia đình vui tươi với không gian ấm áp</p>
                        <div className={styles.price}>Từ 1.600.000đ</div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.testimonials}`}>
                <h2 className={styles.sectionTitle}>Ý Kiến Khách Hàng</h2>
                <div className={styles.testimonialGrid}>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc sinh nhật với màu đỏ mệnh Hỏa rất sôi động và vui nhộn. Con tôi rất thích, dịch vụ rất chuyên nghiệp."
                        </div>
                        <div className={styles.author}>
                            <strong>Nguyễn Thị Hoa</strong><br />
                            Khách hàng từ Nha Trang
                        </div>
                    </div>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc cưới với decor đỏ cam rất lãng mạn và đầy năng lượng. Chúng tôi rất hài lòng với sự nhiệt tình của đội ngũ."
                        </div>
                        <div className={styles.author}>
                            <strong>Vũ Văn Tùng</strong><br />
                            Khách hàng từ Hà Nội
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HoaPage;
