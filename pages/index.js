import Footer from '../component/footer/footer';
import Features from '../component/Features/Features';
import Hero from '../component/Hero/Hero';
import MobileCategories from '../component/MobileCategories/MobileCategories';
import ShopeeFoodDeals from '../component/ShopeeFoodDeals/ShopeeFoodDeals';
import FreshFruitSection from '../component/FreshFruitSection';
import MobileSlider from '../component/MobileSlider';
import MobileAds from '../component/MobileAdsSection/index';
import FlashSale from '../component/FlashSale';
import ComboServiceSection from '../component/ComboServiceSection';
import VoucherSection from '../component/VoucherSection';
import NguyenHanhSection from '../component/NguyenHanhSection';

import styles from '../styles/Home.module.css';

export default function Home() {
    return (
        <div className="mobile-content-wrapper">
            <div className='containerMain'>
                <MobileSlider />
                <MobileCategories />
                <ShopeeFoodDeals />
            </div>
            <div className='container'>
                <div className={styles.contentDesktop}>
                    <h1 className={styles.title}>Chào mừng đến với Trái Cây Xanh</h1>
                </div>
            </div>
            <div className='containerMain'>
                <Hero />
                <Features />
                <NguyenHanhSection />
                <ComboServiceSection />
                <FlashSale />
            </div>
            <div className='containerMain'>
                <FreshFruitSection
                    products={[]}
                    showLoadMore={true}
                    onLoadMore={() => {
                        // Có thể thêm logic load more sau này
                        console.log('Load more fruits');
                    }}
                />

                <MobileAds />
                <VoucherSection />
            </div>
            <Footer />
        </div>
    );
}