import { useState, useEffect } from 'react';
import styles from './ShopeeFoodDeals.module.css';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const ShopeeFoodDeals = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Format giá tiền
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    // Lấy dữ liệu ShopeeFood Deals từ backend
    const fetchShopeeFoodDeals = async () => {
        try {
            setLoading(true);
            setError('');

            console.log('🔍 Đang tải ShopeeFood Deals...');

            // Lấy dữ liệu từ API shopee-food-deals
            const response = await api.get('/api/shopee-food-deals');

            console.log('📦 API Response:', response.data);
            console.log('📦 Response status:', response.status);
            console.log('📦 Response data keys:', Object.keys(response.data));
            console.log('📦 Full response data:', JSON.stringify(response.data, null, 2));

            // Xử lý nhiều cấu trúc response có thể có
            let dealsData = null;

            if (response.data && response.data.success && response.data.shopeeFoodDeals) {
                // Cấu trúc: { success: true, shopeeFoodDeals: [...] }
                dealsData = response.data.shopeeFoodDeals;
                console.log('✅ Tìm thấy shopeeFoodDeals trong response.success:', dealsData.length);
            } else if (response.data && Array.isArray(response.data)) {
                // Cấu trúc: [...] (mảng trực tiếp)
                dealsData = response.data;
                console.log('✅ Response là mảng trực tiếp:', dealsData.length);
            } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
                // Cấu trúc: { data: [...] }
                dealsData = response.data.data;
                console.log('✅ Tìm thấy deals trong response.data:', dealsData.length);
            } else {
                console.log('❌ Không tìm thấy dữ liệu deals trong response');
                console.log('📋 Cấu trúc response:', response.data);
            }

            if (dealsData && Array.isArray(dealsData)) {
                // Lọc chỉ lấy các deals đang active và có sản phẩm
                const activeDeals = dealsData
                    .filter(deal => {
                        console.log('🔍 Kiểm tra deal:', deal._id, 'status:', deal.status, 'hasProduct:', !!deal.product, 'productId:', deal.productId);
                        return deal.status === 'active' && (deal.product || deal.productId); // Kiểm tra cả product và productId
                    })
                    .sort((a, b) => (a.order || 0) - (b.order || 0)) // Sắp xếp theo thứ tự
                    .slice(0, 4); // Lấy tối đa 4 deals

                console.log('🎯 Active deals sau khi lọc:', activeDeals.length);
                console.log('📋 Active deals details:', activeDeals.map(d => ({
                    id: d._id,
                    status: d.status,
                    hasProduct: !!d.product,
                    productId: d.productId,
                    productName: d.product?.name
                })));

                if (activeDeals.length > 0) {
                    // Transform data để phù hợp với component
                    const transformedProducts = activeDeals.map(deal => {
                        console.log('🔄 Transform deal:', deal._id, 'hasProduct:', !!deal.product, 'productName:', deal.product?.name);

                        // Sử dụng dữ liệu thực từ populate nếu có, ngược lại tạo mock data
                        const productData = deal.product ? {
                            // Dữ liệu thực từ populate
                            name: deal.product.name,
                            price: deal.product.price,
                            images: deal.product.images || [],
                            category: deal.product.category || deal.productModel
                        } : {
                            // Mock data khi populate không hoạt động
                            name: `Sản phẩm ${deal.productModel} ${deal.productId.slice(-4)}`,
                            price: 50000 + (deal.discountPercentage * 1000),
                            images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                            category: deal.productModel === 'Fruit' ? 'Trái cây' :
                                deal.productModel === 'Cake' ? 'Bánh ngọt' :
                                    deal.productModel === 'Juice' ? 'Nước ép' :
                                        deal.productModel === 'FreshFlower' ? 'Hoa tươi' : 'Đồ ăn'
                        };

                        return {
                            _id: deal._id,
                            name: productData.name,
                            price: productData.price,
                            discountPercentage: deal.discountPercentage,
                            discountedPrice: Math.round(productData.price * (1 - deal.discountPercentage / 100)),
                            images: productData.images,
                            category: productData.category,
                            productModel: deal.productModel,
                            productId: deal.productId,
                            title: deal.title || 'quà tặng', // Thêm title từ deal
                            isRealData: !!deal.product // Flag để biết có phải dữ liệu thực không
                        };
                    });

                    console.log('✨ Transformed products:', transformedProducts.length);
                    setProducts(transformedProducts);
                } else {
                    console.log('⚠️ Không có deals active nào, sử dụng fallback data');
                    // Thêm fallback data để test UI
                    setProducts([
                        {
                            _id: 'fallback-1',
                            name: "CƠM GÀ SỐT BBQ",
                            price: 65000,
                            discountPercentage: 20,
                            discountedPrice: 52000,
                            images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                            category: "Món chính",
                            title: "quà tặng"
                        },
                        {
                            _id: 'fallback-2',
                            name: "MI TRÔN GÀ TẦM",
                            price: 49000,
                            discountPercentage: 15,
                            discountedPrice: 41650,
                            images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                            category: "Mì",
                            title: "quà tặng"
                        },
                        {
                            _id: 'fallback-3',
                            name: "TRÀ SỮA PHỞ MAI",
                            price: 45000,
                            discountPercentage: 25,
                            discountedPrice: 33750,
                            images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                            category: "Đồ uống",
                            title: "quà tặng"
                        }
                    ]);
                }
            } else {
                console.log('❌ Dữ liệu deals không phải là mảng');
                setProducts([]);
            }

        } catch (err) {
            console.error('❌ Lỗi khi tải ShopeeFood Deals:', err);
            console.error('❌ Error details:', err.response?.data || err.message);
            setError('Không thể tải dữ liệu deals');

            // Fallback với dữ liệu mẫu nếu không có dữ liệu từ backend
            setProducts([
                {
                    _id: 'fallback-1',
                    name: "CƠM GÀ SỐT BBQ",
                    price: 65000,
                    discountPercentage: 20,
                    discountedPrice: 52000,
                    images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                    category: "Món chính",
                    title: "quà tặng"
                },
                {
                    _id: 'fallback-2',
                    name: "MI TRÔN GÀ TẦM",
                    price: 49000,
                    discountPercentage: 15,
                    discountedPrice: 41650,
                    images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                    category: "Mì",
                    title: "quà tặng"
                },
                {
                    _id: 'fallback-3',
                    name: "TRÀ SỮA PHỞ MAI",
                    price: 45000,
                    discountPercentage: 25,
                    discountedPrice: 33750,
                    images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                    category: "Đồ uống",
                    title: "quà tặng"
                },
                {
                    _id: 'fallback-4',
                    name: "BÁNH MÌ THỊT NƯỚNG",
                    price: 35000,
                    discountPercentage: 10,
                    discountedPrice: 31500,
                    images: [{ url: "/images/default-fruit.jpg", isPrimary: true }],
                    category: "Bánh mì",
                    title: "quà tặng"
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShopeeFoodDeals();
    }, []);

    const handleViewMore = () => {
        // Logic để xem thêm deals
        console.log('Xem thêm deals...');
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Đang tải deals ngon...</p>
                </div>
            </div>
        );
    }

    if (error && products.length === 0) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>
                    <p>Không thể tải deals. Vui lòng thử lại sau.</p>
                </div>
            </div>
        );
    }

    console.log('🎨 Render ShopeeFoodDeals:', { products: products.length, loading, error });

    console.log('🎨 Rendering ShopeeFoodDeals component with watermark');

    return (
        <div className={styles.container}>
            {/* Header với tiêu đề và nút Xem thêm */}
            <div className={styles.header}>
                <div className={styles.dealVipBadge} style={{
                    display: 'block',
                    position: 'absolute',
                    top: '90%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '55px',
                    fontWeight: '900',
                    color: 'rgba(255, 87, 34, 0.3)', // Tăng opacity để đậm và rõ ràng hơn
                    textTransform: 'uppercase',
                    letterSpacing: '12px',
                    zIndex: '10',
                    pointerEvents: 'none',
                    textShadow: '3px 3px 6px rgba(255, 87, 34, 0.15), 0 0 30px rgba(255, 87, 34, 0.2)',
                    whiteSpace: 'nowrap'
                }}>
                    DEAL VIP
                </div>
                <h2 className={styles.title}>ĐẶT TIỆC HÔM NAY</h2>
                <button className={styles.viewMoreBtn} onClick={handleViewMore}>
                    Đặt Ngay
                    <i className="fas fa-chevron-right"></i>
                </button>
            </div>

            {/* Grid các sản phẩm từ API shopee-food-deals */}
            <div className={styles.productsGrid}>
                {console.log('📋 Rendering products:', products)}

                {products.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                        <p>🔍 Đang tải sản phẩm từ API...</p>
                        <p style={{ fontSize: '12px', marginTop: '8px' }}>
                            Nếu không thấy sản phẩm, hãy kiểm tra Console để xem lỗi API
                        </p>
                    </div>
                ) : (
                    products.map((product) => {
                        console.log('🎁 Rendering product:', product.name, product._id);

                        // Sử dụng discountPercentage và discountedPrice từ API
                        const discountPercent = product.discountPercentage || 20;
                        const discountedPrice = product.discountedPrice || Math.floor(product.price * (1 - discountPercent / 100));

                        return (

                            <div key={product._id} className={styles.productCard}>
                                {/* Badge giảm giá */}
                                <div className={styles.productImage}>

                                    <img
                                        src={product.images?.find(img => img.isPrimary)?.url || product.images?.[0]?.url || '/images/default-fruit.jpg'}
                                        alt={product.name}
                                        loading="lazy"
                                        onError={(e) => {
                                            e.target.src = '/images/default-fruit.jpg';
                                        }}
                                    />

                                </div>
                                <div className={styles.discountBadge}>
                                    -{discountPercent}%
                                </div>

                                {/* Thông tin sản phẩm */}
                                <div className={styles.productInfo}>
                                    <h3 className={styles.productName}>
                                        {product.name || product.title || 'Sản phẩm'}
                                        {!product.isRealData && (
                                            <span style={{
                                                fontSize: '10px',
                                                color: '#ff6b6b',
                                                marginLeft: '4px',
                                                fontWeight: 'normal'
                                            }}>
                                                (Mock)
                                            </span>
                                        )}
                                    </h3>

                                    {product.category && (
                                        <p className={styles.productLabel}>{product.category}</p>
                                    )}

                                    <div className={styles.priceSection}>
                                        <span className={styles.originalPrice}>
                                            {formatPrice(product.price)}
                                        </span>
                                        <span className={styles.discountedPrice}>
                                            {formatPrice(discountedPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
            <div className={styles.gift}>
                {products.length > 0 && products[0].title ? (
                    products[0].title
                ) : (
                    <>
                        Combo <strong>10 người</strong><br />
                        <strong>150K</strong> + 5 lon Cola
                    </>
                )}
            </div>
        </div>
    );
};

export default ShopeeFoodDeals;
