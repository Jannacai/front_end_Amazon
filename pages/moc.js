import React from 'react';
import styles from '../styles/MocPage.module.css';

const MocPage = () => {
    return (
        <div className={styles.mocPage}>
            <div className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>Mệnh Mộc</h1>
                    <p className={styles.heroSubtitle}>Mộc Thanh - Sự phát triển và hòa hợp</p>
                    <div className={styles.heroDescription}>
                        <p>Mệnh Mộc đại diện cho sự phát triển, hòa hợp và khả năng thích ứng.
                            Những người mệnh Mộc thường có tính cách thân thiện, sáng tạo và có khả năng hòa nhập tốt.</p>
                    </div>
                    <button className={styles.ctaButton}>Đặt Tiệc Mệnh Mộc</button>
                </div>
                <div className={styles.heroImage}>
                    <img src="/assets/img/forest.png" alt="Mệnh Mộc" />
                </div>
            </div>

            <section className={`${styles.section} ${styles.characteristics}`}>
                <h2 className={styles.sectionTitle}>Đặc Điểm Mệnh Mộc</h2>
                <div className={styles.grid}>
                    <div className={styles.card}>
                        <div className={styles.icon}>🌱</div>
                        <h3>Phát triển</h3>
                        <p>Luôn hướng đến sự phát triển và tiến bộ</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🤝</div>
                        <h3>Hòa hợp</h3>
                        <p>Khả năng hòa nhập và làm việc nhóm tốt</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🎨</div>
                        <h3>Sáng tạo</h3>
                        <p>Giàu trí tưởng tượng và ý tưởng độc đáo</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🌿</div>
                        <h3>Hòa bình</h3>
                        <p>Yêu chuộng hòa bình và tránh xung đột</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.luckyElements}`}>
                <h2 className={styles.sectionTitle}>Màu May Mắn</h2>
                <div className={styles.colorPalette}>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#4CAF50' }}></div>
                        <span>Xanh lục</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#81C784' }}></div>
                        <span>Xanh lục nhạt</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#2E7D32' }}></div>
                        <span>Xanh lục đậm</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#A8E6CF' }}></div>
                        <span>Xanh mint</span>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.services}`}>
                <h2 className={styles.sectionTitle}>Dịch Vụ Đặt Tiệc Mệnh Mộc</h2>
                <div className={styles.serviceGrid}>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Sinh Nhật</h3>
                        <p>Thiết kế tiệc sinh nhật tự nhiên với tông màu xanh lục</p>
                        <div className={styles.price}>Từ 1.800.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Cưới</h3>
                        <p>Tiệc cưới lãng mạn với decor tự nhiên, hoa lá</p>
                        <div className={styles.price}>Từ 8.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Công Ty</h3>
                        <p>Sự kiện team building thân thiện và sáng tạo</p>
                        <div className={styles.price}>Từ 4.500.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Gia Đình</h3>
                        <p>Tiệc gia đình ấm áp với không gian xanh mát</p>
                        <div className={styles.price}>Từ 1.300.000đ</div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.testimonials}`}>
                <h2 className={styles.sectionTitle}>Ý Kiến Khách Hàng</h2>
                <div className={styles.testimonialGrid}>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc cưới trong vườn với màu xanh mệnh Mộc rất lãng mạn và tự nhiên. Chúng tôi rất hài lòng với dịch vụ."
                        </div>
                        <div className={styles.author}>
                            <strong>Phạm Thị Mai</strong><br />
                            Khách hàng từ Đà Nẵng
                        </div>
                    </div>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc sinh nhật cho con trai với theme tự nhiên, màu xanh rất phù hợp với tính cách của bé. Dịch vụ rất chuyên nghiệp."
                        </div>
                        <div className={styles.author}>
                            <strong>Lê Văn Hùng</strong><br />
                            Khách hàng từ Hải Phòng
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default MocPage;
