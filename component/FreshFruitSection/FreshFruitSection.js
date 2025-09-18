import React, { useState, useEffect } from 'react';
import styles from './FreshFruitSection.module.css';
import axios from 'axios';
import Link from 'next/link';
import { useAuth, useCart } from '../../contexts';

const FreshFruitSection = ({ title, products = [], onLoadMore, showLoadMore = false }) => {
    const [loading, setLoading] = useState(false);
    const [filteredProducts, setFilteredProducts] = useState(products);
    const [hoveredProduct, setHoveredProduct] = useState(null);
    const [showExpandedList, setShowExpandedList] = useState(false);
    const [fruits, setFruits] = useState([]);

    const { isAuthenticated } = useAuth();
    const { addToCart } = useCart();

    // Fetch dữ liệu từ API nếu không có products prop
    useEffect(() => {
        if (!products || products.length === 0) {
            fetchFruits();
        }
    }, [products]);

    useEffect(() => {
        setFilteredProducts(products.length > 0 ? products : fruits);
    }, [products, fruits]);

    const fetchFruits = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/fruits');
            const fruitsData = response.data.fruits || response.data || [];
            setFruits(fruitsData);
        } catch (err) {
            console.error('Fetch fruits error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Xử lý khi nhấp vào sản phẩm để xem chi tiết
    const handleProductClick = (product) => {
        const productId = product._id || product.id;
        if (productId) {
            // Có thể thêm navigation sau này
            console.log('Click vào sản phẩm:', productId);
        }
    };

    const handleLoadMore = async () => {
        if (onLoadMore && !loading) {
            setLoading(true);
            try {
                await onLoadMore();
            } catch (error) {
                console.error('Lỗi khi load thêm sản phẩm:', error);
            } finally {
                setLoading(false);
            }
        }
    };

    // Handle mobile load more
    const handleMobileLoadMore = () => {
        setShowExpandedList(true);
    };

    // Handle close expanded list
    const handleCloseExpandedList = () => {
        setShowExpandedList(false);
    };

    // Handle add to cart
    const handleAddToCart = async (product) => {
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng');
            return;
        }

        try {
            const success = await addToCart(
                product._id || product.id,
                'Fruit',
                1
            );

            if (success) {
                alert(`Đã thêm ${getProductName(product)} vào giỏ hàng!`);
            }
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error);
            alert('Có lỗi xảy ra khi thêm vào giỏ hàng');
        }
    };

    const getProductName = (product) => {
        if (typeof product.name === 'string') {
            return product.name;
        } else if (product.name && typeof product.name === 'object') {
            return product.name.text || product.name.title || 'Tên sản phẩm';
        } else {
            const fallbackNames = [
                'Mận tím tươi ngon',
                'Táo đỏ giòn ngọt',
                'Dâu tây mọng nước',
                'Xoài cát Hòa Lộc',
                'Cam sành Bắc Giang',
                'Bưởi da xanh',
                'Thanh long ruột đỏ',
                'Nhãn lồng Hưng Yên'
            ];
            const randomIndex = Math.floor(Math.random() * fallbackNames.length);
            return fallbackNames[randomIndex];
        }
    };

    const getProductPrice = (product) => {
        if (product.pricing?.basePrice !== undefined) {
            return product.pricing.basePrice;
        } else if (product.price !== undefined) {
            return typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
        } else {
            return 0;
        }
    };

    const getProductImage = (product) => {
        if (product.images && product.images.length > 0) {
            return product.images.find(img => img.isPrimary)?.url || product.images[0].url;
        } else if (product.image) {
            return product.image;
        }
        return '/images/fruit-background.svg';
    };

    // Lấy ngày hôm nay
    const getTodayDate = () => {
        const today = new Date();
        const day = today.getDate().toString().padStart(2, '0');
        const month = (today.getMonth() + 1).toString().padStart(2, '0');
        const year = today.getFullYear();
        return `${day}/${month}/${year}`;
    };

    if (!filteredProducts || filteredProducts.length === 0) {
        return (
            <section className={styles.productList}>
                <div className={styles.container}>
                    <h2 className={styles.title}>
                        {title || `Trái cây cắt sẵn hôm nay: ${getTodayDate()}`}
                    </h2>
                    {loading ? (
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner}></div>
                            <p>Đang tải sản phẩm...</p>
                        </div>
                    ) : (
                        <div className={styles.noResults}>
                            <p>🔍 Không có sản phẩm nào</p>
                        </div>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className={styles.productList}>
            <div className={styles.container}>
                {/* Mobile Header - Title + Load More Icon */}
                <div className={styles.mobileHeader}>
                    <h2 className={styles.mobileTitle}>
                        {title || `Trái cây cắt sẵn hôm nay: ${getTodayDate()}`}
                    </h2>

                    {/* Mobile Load More Icon */}
                    {showLoadMore && onLoadMore && filteredProducts.length > 0 && (
                        <button
                            className={styles.mobileLoadMoreIcon}
                            onClick={handleMobileLoadMore}
                            title="Xem thêm sản phẩm"
                        >
                            <i className="fas fa-arrow-right"></i>
                        </button>
                    )}
                </div>

                {/* Desktop Title */}
                <h2 className={styles.desktopTitle}>
                    {title || `Trái cây cắt sẵn hôm nay: ${getTodayDate()}`}
                </h2>

                {/* Desktop Grid Layout */}
                <div className={styles.productsGrid}>
                    {filteredProducts.map((product) => {
                        const productName = getProductName(product);
                        const productPrice = getProductPrice(product);
                        const productImage = getProductImage(product);

                        return (
                            <div
                                key={(() => {
                                    if (product._id) {
                                        return product._id;
                                    } else if (product.id) {
                                        return product.id;
                                    } else {
                                        return `product-${Math.random().toString(36).substr(2, 9)}`;
                                    }
                                })()}
                                className={styles.productCard}
                                onMouseEnter={() => setHoveredProduct(product._id || product.id)}
                                onMouseLeave={() => setHoveredProduct(null)}
                                onClick={() => handleProductClick(product)}
                                style={{ cursor: 'pointer' }}
                            >
                                {/* Product Image Container - GrabFood Style */}
                                <div className={styles.productImageContainer}>
                                    <img
                                        src={productImage}
                                        alt={productName}
                                        className={styles.productImage}
                                        onError={(e) => {
                                            e.target.src = '/images/fruit-background.svg';
                                            e.target.onerror = null;
                                        }}
                                    />

                                    {/* Discount Badge - Top Left */}
                                    {product.discount && (
                                        <div className={styles.discountBadge}>
                                            -{(() => {
                                                if (typeof product.discount === 'object' && product.discount.value !== undefined) {
                                                    return product.discount.value;
                                                } else if (typeof product.discount === 'number' || typeof product.discount === 'string') {
                                                    return product.discount;
                                                } else {
                                                    return '0';
                                                }
                                            })()}%
                                        </div>
                                    )}

                                    {/* Quick Info Badges - Top Right */}
                                    <div className={styles.quickInfoBadges}>
                                        {product.quality && (
                                            <div className={styles.qualityBadge}>
                                                ⭐ {product.quality.grade || product.quality}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Product Info - GrabFood Style Layout */}
                                <div className={styles.productInfo}>
                                    {/* Product Name - Primary Info */}
                                    <h3 className={styles.productTitle} title={productName}>
                                        {productName.length > 40 ? `${productName.substring(0, 40)}...` : productName}
                                    </h3>

                                    {/* Category & Origin - Secondary Info */}
                                    <div className={styles.productMeta}>
                                        {product.category && (
                                            <span className={styles.category}>
                                                <i className="fas fa-folder"></i> {(() => {
                                                    if (typeof product.category === 'string') {
                                                        return product.category;
                                                    } else if (typeof product.category === 'object' && product.category.name) {
                                                        return product.category.name;
                                                    } else {
                                                        return 'Trái cây';
                                                    }
                                                })()}
                                            </span>
                                        )}
                                        {product.origin && (
                                            <span className={styles.origin}>
                                                <i className="fas fa-globe"></i> {(() => {
                                                    if (typeof product.origin === 'object' && product.origin.country) {
                                                        return product.origin.country;
                                                    } else if (typeof product.origin === 'string') {
                                                        return product.origin;
                                                    } else {
                                                        return 'Việt Nam';
                                                    }
                                                })()}
                                            </span>
                                        )}
                                    </div>

                                    {/* Rating & Stock - Tertiary Info */}
                                    <div className={styles.productStats}>
                                        <div className={styles.rating}>
                                            <span className={styles.stars}>
                                                {(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        const average = product.rating.average || 0;
                                                        return (
                                                            <>
                                                                {Array(Math.floor(average)).fill(0).map((_, i) => (
                                                                    <i key={i} className="fas fa-star"></i>
                                                                ))}
                                                                {Array(5 - Math.floor(average)).fill(0).map((_, i) => (
                                                                    <i key={i + Math.floor(average)} className="far fa-star"></i>
                                                                ))}
                                                            </>
                                                        );
                                                    } else if (typeof product.rating === 'string') {
                                                        return product.rating;
                                                    } else {
                                                        return (
                                                            <>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                            </>
                                                        );
                                                    }
                                                })()}
                                            </span>
                                            <span className={styles.ratingText}>
                                                {(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        return `${product.rating.average || 0}/5`;
                                                    } else {
                                                        return '5/5';
                                                    }
                                                })()}
                                            </span>
                                        </div>
                                        <div className={styles.stockInfo}>
                                            <i className="fas fa-box"></i> {(() => {
                                                const currentStock = product.inventory?.currentStock;
                                                if (typeof currentStock === 'number') {
                                                    return currentStock;
                                                } else if (typeof currentStock === 'string') {
                                                    return parseFloat(currentStock) || 0;
                                                } else {
                                                    return 0;
                                                }
                                            })()} {product.inventory?.unit || 'kg'}
                                        </div>
                                    </div>

                                    {/* Price Section - Main Action */}
                                    <div className={styles.priceSection}>
                                        <div className={styles.priceInfo}>
                                            <span className={styles.currentPrice}>
                                                {productPrice.toLocaleString()}đ
                                            </span>
                                            {product.pricing?.salePrice && (
                                                <span className={styles.originalPrice}>
                                                    {(() => {
                                                        if (typeof product.pricing.salePrice === 'number') {
                                                            return product.pricing.salePrice.toLocaleString();
                                                        } else {
                                                            return product.pricing.salePrice;
                                                        }
                                                    })()}đ
                                                </span>
                                            )}
                                            {product.inventory?.unit && (
                                                <span className={styles.pricePerUnit}>
                                                    /{product.inventory.unit}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className={styles.productActions}>
                                        <button className={styles.addToCartBtn}>
                                            🛒
                                        </button>
                                        <button className={styles.buyNowBtn}>
                                            Mua ngay
                                        </button>
                                    </div>
                                </div>

                                {/* Hover Detail Panel - Desktop Only */}
                                {hoveredProduct === (product._id || product.id) && (
                                    <div className={styles.hoverDetailPanel}>
                                        <div className={styles.detailContent}>
                                            <h4>Thông tin chi tiết</h4>

                                            {/* Detailed Description */}
                                            <p className={styles.detailedDescription}>
                                                {(() => {
                                                    if (typeof product.description === 'string') {
                                                        return product.description;
                                                    } else if (product.description && typeof product.description === 'object') {
                                                        return product.description.text || product.description.content || 'Mô tả sản phẩm';
                                                    } else {
                                                        return 'Mô tả sản phẩm';
                                                    }
                                                })()}
                                            </p>

                                            {/* Detailed Classification */}
                                            <div className={styles.detailedClassification}>
                                                {product.category && (
                                                    <div className={styles.classificationItem}>
                                                        <span><i className="fas fa-folder"></i> Danh mục:</span>
                                                        <span>
                                                            {(() => {
                                                                if (typeof product.category === 'string') {
                                                                    return product.category;
                                                                } else if (typeof product.category === 'object' && product.category.name) {
                                                                    return product.category.name;
                                                                } else {
                                                                    return 'Không xác định';
                                                                }
                                                            })()}
                                                        </span>
                                                    </div>
                                                )}

                                                {product.origin && (
                                                    <div className={styles.classificationItem}>
                                                        <span><i className="fas fa-globe"></i> Nguồn gốc:</span>
                                                        <span>
                                                            {(() => {
                                                                if (product.origin && typeof product.origin === 'object' && product.origin.country) {
                                                                    return product.origin.country;
                                                                } else if (typeof product.origin === 'string') {
                                                                    return product.origin;
                                                                } else {
                                                                    return 'Không xác định';
                                                                }
                                                            })()}
                                                            {(() => {
                                                                if (product.origin && typeof product.origin === 'object' && product.origin.organic) {
                                                                    return (
                                                                        <>
                                                                            {' '}<i className="fas fa-seedling"></i> Organic
                                                                        </>
                                                                    );
                                                                }
                                                                return '';
                                                            })()}
                                                        </span>
                                                    </div>
                                                )}

                                                {product.deliveryTime && (
                                                    <div className={styles.classificationItem}>
                                                        <span><i className="fas fa-clock"></i> Giao hàng:</span>
                                                        <span>
                                                            {(() => {
                                                                if (typeof product.deliveryTime === 'object' && product.deliveryTime.value !== undefined) {
                                                                    return product.deliveryTime.value;
                                                                } else if (typeof product.deliveryTime === 'string' || typeof product.deliveryTime === 'number') {
                                                                    return product.deliveryTime;
                                                                } else {
                                                                    return '15-30 phút';
                                                                }
                                                            })()}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* View Details Button */}
                                            <Link href={`/products/${product._id || product.id}`} className={styles.viewDetailsBtn}>
                                                Xem chi tiết <i className="fas fa-arrow-right"></i>
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Mobile Horizontal Scroll Layout - GrabFood Style */}
                <div className={styles.mobileProductsScroll}>
                    <div className={styles.mobileProductsContainer}>
                        {filteredProducts.map((product) => {
                            const productName = getProductName(product);
                            const productPrice = getProductPrice(product);
                            const productImage = getProductImage(product);

                            return (
                                <div
                                    key={(() => {
                                        if (product._id) {
                                            return product._id;
                                        } else if (product.id) {
                                            return product.id;
                                        } else {
                                            return `product-${Math.random().toString(36).substr(2, 9)}`;
                                        }
                                    })()}
                                    className={styles.mobileProductCard}
                                    onClick={() => handleProductClick(product)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {/* Mobile Product Image - GrabFood Style */}
                                    <div className={styles.mobileProductImage}>
                                        <img
                                            src={productImage}
                                            alt={productName}
                                            onError={(e) => {
                                                e.target.src = '/images/fruit-background.svg';
                                                e.target.onerror = null;
                                            }}
                                        />

                                        {/* Mobile Discount Badge - GrabFood Style */}
                                        {product.discount && (
                                            <div className={styles.mobileDiscountBadge}>
                                                -{(() => {
                                                    if (typeof product.discount === 'object' && product.discount.value !== undefined) {
                                                        return product.discount.value;
                                                    } else if (typeof product.discount === 'number' || typeof product.discount === 'string') {
                                                        return product.discount;
                                                    } else {
                                                        return '0';
                                                    }
                                                })()}%
                                            </div>
                                        )}
                                    </div>

                                    {/* Mobile Product Info - Enhanced */}
                                    <div className={styles.mobileProductInfo}>
                                        {/* Mobile Product Name & Cart Button Row */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                                            {/* Mobile Product Name - Enhanced */}
                                            <h3 className={styles.mobileProductTitle} title={productName} style={{ flex: 1, margin: 0 }}>
                                                {productName.length > 25 ? `${productName.substring(0, 25)}...` : productName}
                                            </h3>

                                            {/* Mobile Cart Button - Amazon Fruit Theme */}
                                            <button
                                                className={styles.mobileCartButton}
                                                onClick={() => handleAddToCart(product)}
                                                title="Thêm vào giỏ hàng"
                                                style={{ position: 'static', marginLeft: '0.5rem' }}
                                            >
                                                <i className="fas fa-shopping-cart"></i>
                                            </button>
                                        </div>

                                        {/* Mobile Category - Enhanced */}
                                        {product.category && (
                                            <div className={styles.mobileCategory}>
                                                {(() => {
                                                    if (typeof product.category === 'string') {
                                                        return product.category;
                                                    } else if (product.category && typeof product.category === 'object' && product.category.name) {
                                                        return product.category.name;
                                                    } else {
                                                        return 'Trái cây tươi';
                                                    }
                                                })()}
                                            </div>
                                        )}

                                        {/* Mobile Rating - Enhanced */}
                                        <div className={styles.mobileRating}>
                                            <span className={styles.mobileStars}>
                                                {(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        const average = product.rating.average || 0;
                                                        return (
                                                            <>
                                                                {Array(Math.floor(average)).fill(0).map((_, i) => (
                                                                    <i key={i} className="fas fa-star"></i>
                                                                ))}
                                                                {Array(5 - Math.floor(average)).fill(0).map((_, i) => (
                                                                    <i key={i + Math.floor(average)} className="far fa-star"></i>
                                                                ))}
                                                            </>
                                                        );
                                                    } else if (typeof product.rating === 'string') {
                                                        return product.rating;
                                                    } else {
                                                        return (
                                                            <>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                                <i className="fas fa-star"></i>
                                                            </>
                                                        );
                                                    }
                                                })()}
                                            </span>
                                            <span className={styles.mobileRatingText}>
                                                {(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        return `${product.rating.average || 0}`;
                                                    } else {
                                                        return '5';
                                                    }
                                                })()}
                                            </span>
                                        </div>

                                        {/* Mobile Price - Enhanced */}
                                        <div className={styles.mobilePrice}>
                                            <span className={styles.mobileOriginalPrice}>
                                                {productPrice.toLocaleString()}₫
                                            </span>
                                            {product.pricing?.salePrice && (
                                                <span className={styles.mobileCurrentPrice}>
                                                    {(() => {
                                                        if (typeof product.pricing.salePrice === 'number') {
                                                            return product.pricing.salePrice.toLocaleString();
                                                        } else {
                                                            return product.pricing.salePrice;
                                                        }
                                                    })()}₫
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Load More Button - GrabFood Mobile Style */}
                {showLoadMore && onLoadMore && filteredProducts.length > 0 && (
                    <div className={styles.loadMoreContainer}>
                        <button
                            className={styles.loadMoreBtn}
                            onClick={handleLoadMore}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className={styles.spinner}></span>
                                    Đang tải...
                                </>
                            ) : (
                                'Xem thêm sản phẩm'
                            )}
                        </button>
                    </div>
                )}

                {/* No Results */}
                {filteredProducts.length === 0 && products.length > 0 && (
                    <div className={styles.noResults}>
                        <p>🔍 Không tìm thấy sản phẩm nào phù hợp với bộ lọc</p>
                    </div>
                )}
            </div>

            {/* Expanded Product List - GrabFood Mobile Style */}
            {showExpandedList && (
                <div className={styles.expandedProductList}>
                    {/* Header */}
                    <div className={styles.expandedHeader}>
                        <button
                            className={styles.backButton}
                            onClick={handleCloseExpandedList}
                        >
                            <i className="fas fa-arrow-left"></i>
                        </button>
                        <h2 className={styles.expandedTitle}>
                            {title || `Trái cây cắt sẵn hôm nay: ${getTodayDate()}`}
                        </h2>
                    </div>

                    {/* Product List */}
                    <div className={styles.expandedProductsContainer}>
                        {filteredProducts.map((product) => {
                            const productName = getProductName(product);
                            const productPrice = getProductPrice(product);
                            const productImage = getProductImage(product);

                            return (
                                <div
                                    key={(() => {
                                        if (product._id) {
                                            return product._id;
                                        } else if (product.id) {
                                            return product.id;
                                        } else {
                                            return `product-${Math.random().toString(36).substr(2, 9)}`;
                                        }
                                    })()}
                                    className={styles.expandedProductCard}
                                >
                                    {/* Product Image */}
                                    <div className={styles.expandedProductImage}>
                                        <img
                                            src={productImage}
                                            alt={productName}
                                            onError={(e) => {
                                                e.target.src = '/images/fruit-background.svg';
                                                e.target.onerror = null;
                                            }}
                                        />

                                        {/* Promo Tags */}
                                        <div className={styles.promoTags}>
                                            {product.discount && (
                                                <div className={styles.promoTag}>
                                                    <i className="fas fa-percentage"></i> {(() => {
                                                        if (typeof product.discount === 'object' && product.discount.value !== undefined) {
                                                            return product.discount.value;
                                                        } else if (typeof product.discount === 'number' || typeof product.discount === 'string') {
                                                            return product.discount;
                                                        } else {
                                                            return '0';
                                                        }
                                                    })()}%
                                                </div>
                                            )}
                                            <div className={styles.priceTag}>
                                                {productPrice.toLocaleString()}₫
                                            </div>
                                        </div>
                                    </div>

                                    {/* Product Info */}
                                    <div className={styles.expandedProductInfo}>
                                        {/* Product Name */}
                                        <h3 className={styles.expandedProductName}>
                                            {productName.length > 50 ? `${productName.substring(0, 50)}...` : productName}
                                        </h3>

                                        {/* Rating */}
                                        <div className={styles.expandedRating}>
                                            <i className="fas fa-star"></i>
                                            <span className={styles.ratingValue}>
                                                {(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        return `${product.rating.average || 0}`;
                                                    } else {
                                                        return '5';
                                                    }
                                                })()}
                                            </span>
                                            <span className={styles.reviewCount}>
                                                ({(() => {
                                                    if (product.rating && typeof product.rating === 'object') {
                                                        return `${product.rating.count || 0}`;
                                                    } else {
                                                        return '0';
                                                    }
                                                })()})
                                            </span>
                                        </div>

                                        {/* Category */}
                                        {product.category && (
                                            <div className={styles.expandedCategory}>
                                                {(() => {
                                                    if (typeof product.category === 'string') {
                                                        return product.category;
                                                    } else if (product.category && typeof product.category === 'object' && product.category.name) {
                                                        return product.category.name;
                                                    } else {
                                                        return 'Trái cây tươi';
                                                    }
                                                })()}
                                            </div>
                                        )}

                                        {/* Delivery Info */}
                                        <div className={styles.deliveryInfo}>
                                            <span className={styles.deliveryFee}>Miễn phí 9.000₫</span>
                                            <span className={styles.deliveryTime}>- 20 phút trở lên</span>
                                        </div>

                                        {/* Promotions */}
                                        <div className={styles.promotions}>
                                            <div className={styles.promotionTag}>
                                                <i className="fas fa-percentage"></i> Lên đến {(() => {
                                                    if (product.discount && typeof product.discount === 'object' && product.discount.value !== undefined) {
                                                        return `${product.discount.value}%`;
                                                    } else if (product.discount) {
                                                        return `${product.discount}%`;
                                                    } else {
                                                        return '20%';
                                                    }
                                                })()}
                                            </div>
                                            <div className={styles.promotionNote}>
                                                Chỉ mục đã chọn
                                            </div>
                                        </div>

                                        {/* Deal Tag */}
                                        <div className={styles.dealTag}>
                                            Deal mừng trở lại
                                        </div>

                                        {/* Cart Icon */}
                                        <button
                                            className={styles.cartIcon}
                                            title="Thêm vào giỏ hàng"
                                            onClick={() => handleAddToCart(product)}
                                        >
                                            <i className="fas fa-shopping-cart"></i>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </section>
    );
};

export default FreshFruitSection;
