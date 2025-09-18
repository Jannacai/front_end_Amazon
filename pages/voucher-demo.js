import React from 'react';
import VoucherSection from '../component/VoucherSection';
import styles from './voucher-demo.module.css';

const VoucherDemo = () => {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Voucher Section Demo</h1>
                <p>Component hiển thị các thẻ voucher với thiết kế đẹp</p>
            </div>

            <div className={styles.content}>
                <VoucherSection />
            </div>
        </div>
    );
};

export default VoucherDemo;
















