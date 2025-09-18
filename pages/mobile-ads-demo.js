import React, { useState } from 'react';
import MobileAdsSection from '../component/MobileAdsSection';
import AdminMobileAdsModal from '../component/admin/AdminMobileAdsModal';
import styles from './mobile-ads-demo.module.css';

const MobileAdsDemo = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Demo Mobile Ads Section</h1>
                <p>Trang demo cho component hiển thị ảnh quảng cáo mobile</p>

                <button
                    className={styles.adminButton}
                    onClick={openModal}
                >
                    <i className="fas fa-cog"></i>
                    Quản lý Ảnh Quảng cáo
                </button>
            </div>

            <div className={styles.content}>
                <div className={styles.section}>
                    <h2>Mobile Ads Section</h2>
                    <p>Component hiển thị ảnh quảng cáo theo kiểu scroll ngang (GrabFood style)</p>
                    <MobileAdsSection />
                </div>
            </div>

            {/* Admin Modal */}
            <AdminMobileAdsModal
                isOpen={isModalOpen}
                onClose={closeModal}
            />
        </div>
    );
};

export default MobileAdsDemo;
