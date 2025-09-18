import React from 'react';
import styles from '../styles/KimPage.module.css';

const KimPage = () => {
    return (
        <div className={styles.kimPage}>
            <div className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>Mệnh Kim</h1>
                    <p className={styles.heroSubtitle}>Kim Bạch - Sự tinh khiết và kiên cường</p>
                    <div className={styles.heroDescription}>
                        <p>Mệnh Kim đại diện cho sự tinh khiết, kiên cường và khả năng lãnh đạo.
                            Những người mệnh Kim thường có tính cách mạnh mẽ, quyết đoán và có năng lực tổ chức tốt.</p>
                    </div>
                    <button className={styles.ctaButton}>Đặt Tiệc Mệnh Kim</button>
                </div>
                <div className={styles.heroImage}>
                    <img src="/assets/img/computer.png" alt="Mệnh Kim" />
                </div>
            </div>

            <section className={`${styles.section} ${styles.characteristics}`}>
                <h2 className={styles.sectionTitle}>Đặc Điểm Mệnh Kim</h2>
                <div className={styles.grid}>
                    <div className={styles.card}>
                        <div className={styles.icon}>⚡</div>
                        <h3>Kiếm cường</h3>
                        <p>Tính cách mạnh mẽ, quyết đoán</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>💎</div>
                        <h3>Tinh khiết</h3>
                        <p>Nhu cầu sự hoàn hảo và tinh tế</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>👑</div>
                        <h3>Lãnh đạo</h3>
                        <p>Khả năng lãnh đạo và tổ chức xuất sắc</p>
                    </div>
                    <div className={styles.card}>
                        <div className={styles.icon}>🎯</div>
                        <h3>Chính xác</h3>
                        <p>Luôn hướng đến sự chính xác và hoàn hảo</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.luckyElements}`}>
                <h2 className={styles.sectionTitle}>Màu May Mắn</h2>
                <div className={styles.colorPalette}>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFD700' }}></div>
                        <span>Vàng</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFFFFF' }}></div>
                        <span>Trắng</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#C0C0C0' }}></div>
                        <span>Bạc</span>
                    </div>
                    <div className={styles.colorItem}>
                        <div className={styles.colorBox} style={{ background: '#FFD700' }}></div>
                        <span>Vàng kim loại</span>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.services}`}>
                <h2 className={styles.sectionTitle}>Dịch Vụ Đặt Tiệc Mệnh Kim</h2>
                <div className={styles.serviceGrid}>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Sinh Nhật</h3>
                        <p>Thiết kế tiệc sinh nhật sang trọng với tông màu vàng-trắng</p>
                        <div className={styles.price}>Từ 2.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Cưới</h3>
                        <p>Tiệc cưới đẳng cấp với decor tinh tế, quý phái</p>
                        <div className={styles.price}>Từ 10.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Công Ty</h3>
                        <p>Sự kiện doanh nghiệp chuyên nghiệp và tinh tế</p>
                        <div className={styles.price}>Từ 5.000.000đ</div>
                    </div>
                    <div className={styles.serviceCard}>
                        <h3>Tiệc Gia Đình</h3>
                        <p>Tiệc gia đình ấm cúng với không gian sang trọng</p>
                        <div className={styles.price}>Từ 1.500.000đ</div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.testimonials}`}>
                <h2 className={styles.sectionTitle}>Ý Kiến Khách Hàng</h2>
                <div className={styles.testimonialGrid}>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Tiệc sinh nhật cho con gái rất tinh tế và đẳng cấp. Màu sắc mệnh Kim hoàn toàn phù hợp với phong cách của gia đình chúng tôi."
                        </div>
                        <div className={styles.author}>
                            <strong>Nguyễn Thị Lan</strong><br />
                            Khách hàng từ Hà Nội
                        </div>
                    </div>
                    <div className={styles.testimonial}>
                        <div className={styles.quote}>
                            "Dịch vụ chuyên nghiệp, decor đẹp mắt. Đặc biệt là sự tinh tế trong từng chi tiết, rất phù hợp với mệnh Kim của tôi."
                        </div>
                        <div className={styles.author}>
                            <strong>Trần Văn Minh</strong><br />
                            Khách hàng từ TP.HCM
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default KimPage;
