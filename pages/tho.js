import React from 'react';
import styles from '../styles/ThoPage.module.css';

const ThoPage = () => {
    return (
        <div className={styles.thoPage}>
            <div className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>Mệnh Thổ</h1>
                    <p className={styles.heroSubtitle}>Thổ Hoàng - Sự ổn định và tin cậy</p>
                    <div className={styles.heroDescription}>
                        <p>Mệnh Thổ đại diện cho sự ổn định, tin cậy và khả năng chịu đựng.
                            Những người mệnh Thổ thường có tính cách thực tế, kiên trì và có khả năng chịu đựng tốt.</p>
                    </div>
                    <button className={styles.ctaButton}>Đặt Tiệc Mệnh Thổ</button>
                </div>
                <div className={styles.heroImage}>
                    <img src="/assets/img/earth.png" alt="Mệnh Thổ" />
                </div>
            </div>

            <section className={`${styles.section} ${styles.characteristics}`}>
                <h2 className={styles.sectionTitle}>Đặc Điểm Mệnh Thổ</h2>
                <div className={styles.grid}>
                    <div className={styles.card}>
                        <div className={styles.icon}>🏔️</div>
                        <h3>Ổn định</h3>
                        <p>Luôn giữ vững lập trường và ổn định</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🤝</div>
                        <h3>Tin cậy</h3>
                        <p>Người khác có thể tin cậy và dựa vào</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>💪</div>
                        <h3>Kiên trì</h3>
                        <p>Khả năng chịu đựng và kiên trì cao</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🌱</div>
                        <h3>Thực tế</h3>
                        <p>Cách suy nghĩ thực tế và chân thành</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.luckyElements}`}>
                <h2 className={styles.sectionTitle}>Màu May Mắn</h2>
                <div className={styles.colorPalette}>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FF9800' }}></div>
                        <span>Cam vàng</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFB74D' }}></div>
                        <span>Cam nhạt</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#D4A574' }}></div>
                        <span>Nâu vàng</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFF3E0' }}></div>
                        <span>Kem vàng</span>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.services}`}>
                <h2 className={styles.sectionTitle}>Dịch Vụ Đặt Tiệc Mệnh Thổ</h2>
                <div className={styles.serviceGrid}>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Sinh Nhật</h3>
                        <p>Thiết kế tiệc sinh nhật ấm cúng với tông màu nâu vàng</p>
                        <div className={styles.price}>Từ 1.700.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Cưới</h3>
                        <p>Tiệc cưới truyền thống với decor ấm áp, tin cậy</p>
                        <div className={styles.price}>Từ 7.500.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Công Ty</h3>
                        <p>Sự kiện doanh nghiệp vững chắc và chuyên nghiệp</p>
                        <div className={styles.price}>Từ 4.200.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Gia Đình</h3>
                        <p>Tiệc gia đình ấm cúng với không gian thân thuộc</p>
                        <div className={styles.price}>Từ 1.200.000đ</div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.testimonials}`}>
                <h2 className={styles.sectionTitle}>Ý Kiến Khách Hàng</h2>
                <div className={styles.testimonialGrid}>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc cưới với màu nâu vàng mệnh Thổ rất ấm áp và truyền thống. Chúng tôi cảm thấy rất hạnh phúc với lựa chọn này."
                        </div>
                        <div className={styles.author}>
                            <strong>Trần Thị Bình</strong><br />
                            Khách hàng từ Vinh
                        </div>
                    </div>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc sinh nhật với decor ấm cúng, màu sắc rất phù hợp với mệnh Thổ của gia đình. Dịch vụ rất tận tâm."
                        </div>
                        <div className={styles.author}>
                            <strong>Bùi Văn Sơn</strong><br />
                            Khách hàng từ TP.HCM
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ThoPage;
