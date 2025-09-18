'use client'

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from './Header.module.css';
import { useAuth, useCart } from '../../contexts';
import AuthModal from '../auth/AuthModal';
import UserInfoModal from '../auth/UserInfoModal';
import AdminProductModal from '../admin/AdminProductModal';
import AdminVoucherModal from '../admin/AdminVoucherModal';
import AdminMobileAdsModal from '../admin/AdminMobileAdsModal';
import AdminMobileSlider from '../admin/AdminMobileSliderModal';
import AdminFlashSaleModal from '../admin/AdminFlashSaleModal';
import AdminOrderModal from '../admin/AdminOrderModal';
import AdminShopeeFoodModal from '../admin/AdminShopeeFoodModal';

import ShippingInfoModal from '../auth/ShippingInfoModal';





export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [isMobile, setIsMobile] = useState(false);
    const [isScrolling, setIsScrolling] = useState(false);
    const [placeholderText, setPlaceholderText] = useState('');
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isMobileAuthModalOpen, setIsMobileAuthModalOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isUserInfoModalOpen, setIsUserInfoModalOpen] = useState(false);
    const [isAdminProductModalOpen, setIsAdminProductModalOpen] = useState(false);
    const [isAdminVoucherModalOpen, setIsAdminVoucherModalOpen] = useState(false);
    const [isAdminMobileAdsModalOpen, setIsAdminMobileAdsModalOpen] = useState(false);
    const [isAdminMobileSliderOpen, setIsAdminMobileSliderOpen] = useState(false);
    const [isAdminFlashSaleModalOpen, setIsAdminFlashSaleModalOpen] = useState(false);
    const [isAdminOrderModalOpen, setIsAdminOrderModalOpen] = useState(false);
    const [isAdminShopeeFoodModalOpen, setIsAdminShopeeFoodModalOpen] = useState(false);

    const [isShippingInfoModalOpen, setIsShippingInfoModalOpen] = useState(false);



    const userMenuRef = useRef(null);
    const scrollTimeoutRef = useRef(null);
    const lastScrollTimeRef = useRef(0);
    const rafRef = useRef(null);

    const { user, isAuthenticated, logout } = useAuth();
    const { cartItemCount } = useCart();
    const router = useRouter();

    // Kiểm tra xem có phải trang chủ không
    const isHomePage = useMemo(() => {
        return router.pathname === '/';
    }, [router.pathname]);

    // Mảng các placeholder texts - sử dụng useMemo để tránh re-render không cần thiết
    const placeholderTexts = useMemo(() => [
        'Tìm trái cây cắt sẵn',
        'Tìm setup tiệc theo yêu cầu',
        'Tìm hoa quả nhập khẩu',
        'Tìm giỏ quà tặng',
        'Tìm nước ép tươi'
    ], []);

    // Kiểm tra user có phải admin không
    const isAdmin = useMemo(() => {
        return user?.role === 'admin' || user?.role === 'manager';
    }, [user?.role]);

    // Hàm lấy tên cuối từ fullName
    const getLastName = (fullName) => {
        if (!fullName) return '';
        const parts = fullName.trim().split(' ');
        return parts[parts.length - 1];
    };

    // Sử dụng useMemo để tránh tính toán lại mỗi lần render
    const userDisplayName = useMemo(() => {
        if (!user) {
            return 'User';
        }

        if (!user.fullName) {
            return user.email || 'User';
        }

        const lastName = getLastName(user.fullName);
        return lastName || user.fullName || user.email || 'User';
    }, [user]);

    useEffect(() => {
        // Kiểm tra kích thước màn hình
        const checkMobile = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Typing animation effect
    useEffect(() => {
        const currentText = placeholderTexts[placeholderIndex];
        const typingSpeed = isDeleting ? 30 : 80;

        const timeout = setTimeout(() => {
            if (!isDeleting) {
                // Typing
                if (charIndex < currentText.length) {
                    setPlaceholderText(currentText.substring(0, charIndex + 1) + '|');
                    setCharIndex(charIndex + 1);
                } else {
                    // Finished typing, wait then start deleting
                    setPlaceholderText(currentText + '...');
                    setTimeout(() => setIsDeleting(true), 2000);
                }
            } else {
                // Deleting
                if (charIndex > 0) {
                    setPlaceholderText(currentText.substring(0, charIndex - 1) + '|');
                    setCharIndex(charIndex - 1);
                } else {
                    // Finished deleting, move to next text
                    setIsDeleting(false);
                    setPlaceholderIndex((placeholderIndex + 1) % placeholderTexts.length);
                }
            }
        }, typingSpeed);

        return () => clearTimeout(timeout);
    }, [charIndex, isDeleting, placeholderIndex, placeholderTexts]);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Logic cho desktop header
            setIsScrolled(currentScrollY > 20);

            // Logic cho mobile header và bottom navigation
            if (isMobile) {
                // Luôn hiện header khi ở đầu trang
                if (currentScrollY <= 20) {
                    setIsHeaderVisible(true);
                    setIsScrolling(false);

                    // Xóa timeout nếu ở đầu trang
                    if (scrollTimeoutRef.current) {
                        clearTimeout(scrollTimeoutRef.current);
                        scrollTimeoutRef.current = null;
                    }
                    return;
                }

                // Phát hiện đang cuộn
                if (!isScrolling) {
                    setIsScrolling(true);
                    setIsHeaderVisible(false);
                }

                // Xóa timeout cũ nếu có
                if (scrollTimeoutRef.current) {
                    clearTimeout(scrollTimeoutRef.current);
                }

                // Đặt timeout để hiện lại header sau khi dừng cuộn
                scrollTimeoutRef.current = setTimeout(() => {
                    setIsScrolling(false);
                    setIsHeaderVisible(true);
                    scrollTimeoutRef.current = null;
                }, 600); // Thời gian chờ 600ms
            }

            setLastScrollY(currentScrollY);
        };

        // Thêm throttle để giảm tần suất xử lý
        let ticking = false;
        const throttledHandleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', throttledHandleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', throttledHandleScroll);
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
        };
    }, [isMobile, isScrolling]);

    // Debug AdminOrderModal state changes
    useEffect(() => {
        console.log('🔍 AdminOrderModal state thay đổi:', isAdminOrderModalOpen);
    }, [isAdminOrderModalOpen]);

    // Xử lý click outside để đóng user menu
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Xử lý ESC key để đóng user menu
    useEffect(() => {
        const handleEscKey = (event) => {
            if (event.key === 'Escape') {
                setIsUserMenuOpen(false);
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => {
            document.removeEventListener('keydown', handleEscKey);
        };
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // Implement search functionality here
            console.log('Searching for:', searchQuery);
        }
    };

    const toggleUserMenu = () => {
        setIsUserMenuOpen(!isUserMenuOpen);
    };

    const handleLogout = () => {
        logout();
        setIsUserMenuOpen(false);
    };

    const handleMobileAuthClick = () => {
        if (isAuthenticated) {
            if (isAdmin) {
                // Nếu là admin, mở menu quản lý (không mở trực tiếp modal)
                // Modal sẽ được mở thông qua menu quản lý
                setIsUserMenuOpen(true);
            } else {
                // Nếu là user thường, mở thông tin người dùng
                setIsUserInfoModalOpen(true);
            }
        } else {
            // Nếu chưa đăng nhập, mở modal đăng nhập
            setIsMobileAuthModalOpen(true);
        }
    };

    const closeMobileAuthModal = () => {
        setIsMobileAuthModalOpen(false);
    };

    return (
        <>
            <header className={`${styles.header} ${isHomePage ? styles.homeHeader : ''} ${isScrolled && !isHomePage ? styles.scrolled : ''} ${!isHeaderVisible && !isHomePage ? styles.headerHidden : ''} ${!isHomePage && isMobile ? styles.headerMobileHidden : ''}`}>
                {/* Desktop Header */}
                <div className={styles.desktopHeader}>
                    <div className={styles.container}>
                        <div className={styles.logoSection}>
                            <div className={styles.logo}>
                                <i className="fas fa-apple-alt"></i>
                                <div className={styles.logoText}>
                                    <h2>Hoa Quả Amazon</h2>
                                    <p>Nhanh gọn và tận tâm</p>
                                </div>
                            </div>
                        </div>

                        <div className={styles.centerSection}>
                            <nav className={styles.nav}>
                                <ul className={styles.navList}>
                                    <li className={styles.navItem}>
                                        <Link href="/" className={styles.navLink}>Trang chủ</Link>
                                    </li>
                                    <li className={styles.navItem}>
                                        <Link href="/products" className={styles.navLink}>Sản phẩm</Link>
                                    </li>
                                    <li className={styles.navItem}>
                                        <Link href="/about" className={styles.navLink}>Giới thiệu</Link>
                                    </li>
                                    <li className={styles.navItem}>
                                        <Link href="/contact" className={styles.navLink}>Liên hệ</Link>
                                    </li>
                                </ul>
                            </nav>
                            <div className={styles.searchBar}>
                                <form onSubmit={handleSearchSubmit}>
                                    <div className={styles.searchInputWrapper}>
                                        <i className="fas fa-search searchIcon"></i>
                                        <input
                                            type="text"
                                            placeholder={placeholderText}
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div className={styles.rightSection}>
                            <Link href="/orders" className={styles.cartButton}>
                                <i className="fas fa-shopping-cart"></i>
                                {cartItemCount > 0 && <span className={styles.cartBadge}>{cartItemCount}</span>}
                            </Link>
                            {isAuthenticated ? (
                                <div className={styles.userSection} ref={userMenuRef}>
                                    <button
                                        className={styles.userButton}
                                        onClick={toggleUserMenu}
                                        aria-label="Mở menu người dùng"
                                    >
                                        <i className="fas fa-user-circle"></i>
                                        <span className={styles.userName}>
                                            {userDisplayName}
                                        </span>
                                        <i className={`fas fa-chevron-down ${styles.chevron} ${isUserMenuOpen ? styles.chevronUp : ''}`}></i>
                                    </button>

                                    {isUserMenuOpen && (
                                        <div className={styles.userMenu}>
                                            <button className={styles.menuItem} onClick={() => setIsUserInfoModalOpen(true)}>
                                                <i className="fas fa-user"></i>
                                                Thông tin người dùng
                                            </button>

                                            <button className={styles.menuItem} onClick={() => setIsShippingInfoModalOpen(true)}>
                                                <i className="fas fa-map-marker-alt"></i>
                                                Thông tin giao hàng
                                            </button>

                                            {isAdmin && (
                                                <>
                                                    <div className={styles.menuDivider}></div>
                                                    <div className={styles.adminSection}>
                                                        <span className={styles.adminLabel}>Quản lý hệ thống</span>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminProductModalOpen(true)}>
                                                            <i className="fas fa-box"></i>
                                                            Quản lý sản phẩm
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminVoucherModalOpen(true)}>
                                                            <i className="fas fa-ticket-alt"></i>
                                                            Quản lý voucher
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminMobileAdsModalOpen(true)}>
                                                            <i className="fas fa-ticket-alt"></i>
                                                            Quản lý quảng cáo
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminMobileSliderOpen(true)}>
                                                            <i className="fas fa-ticket-alt"></i>
                                                            Quản lý Slider
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminFlashSaleModalOpen(true)}>
                                                            <i className="fas fa-ticket-alt"></i>
                                                            Quản lý chiến dịch FlashSale
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => setIsAdminShopeeFoodModalOpen(true)}>
                                                            <i className="fas fa-utensils"></i>
                                                            Quản lý ShopeeFood Deals
                                                        </button>
                                                        <button className={styles.menuItem} onClick={() => {
                                                            console.log('🔍 Click vào Quản lý đơn hàng');
                                                            console.log('📊 Trạng thái hiện tại:', {
                                                                isAdminOrderModalOpen,
                                                                isAdmin,
                                                                user: user?.role
                                                            });
                                                            setIsAdminOrderModalOpen(true);
                                                            console.log('✅ Đã set isAdminOrderModalOpen = true');
                                                        }}>
                                                            <i className="fas fa-shopping-bag"></i>
                                                            Quản lý đơn hàng
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            <div className={styles.menuDivider}></div>
                                            <button className={styles.menuItem} onClick={handleLogout}>
                                                <i className="fas fa-sign-out-alt"></i>
                                                Đăng xuất
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <button className={styles.authButton} onClick={() => setIsMobileAuthModalOpen(true)}>
                                    Đăng nhập
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Header - Tối ưu không gian */}
                <div className={styles.mobileHeader}>
                    <div className={styles.mobileContainer}>
                        <div className={styles.mobileLogo}>
                            <i className="fas fa-apple-alt"></i>
                            <span>Hoa Quả<br />Amazon</span>
                        </div>

                        <div className={styles.mobileSearchArea}>
                            <form onSubmit={handleSearchSubmit} className={styles.mobileSearchForm}>
                                <div className={styles.mobileSearchWrapper}>
                                    <i className="fas fa-search"></i>
                                    <input
                                        type="text"
                                        placeholder={placeholderText}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        id="mobileSearchInput"
                                    />
                                </div>
                            </form>
                        </div>

                        <Link
                            href="/orders"
                            className={styles.mobileCartBtn}
                        >
                            <i className="fas fa-shopping-cart"></i>
                            {cartItemCount > 0 && <span className={styles.mobileCartBadge}>{cartItemCount}</span>}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Mobile Bottom Navigation */}
            <nav className={`${styles.mobileBottomNav} ${!isHeaderVisible ? styles.bottomNavHidden : ''}`}>
                <button className={styles.navItem}>
                    <i className="fas fa-home"></i>
                    <span>Trang chủ</span>
                </button>
                <button className={styles.navItem}>
                    <i class="fa-regular fa-comments"></i>
                    <span>Chat Với Shop</span>
                </button>
                <Link
                    href="/orders"
                    className={styles.navItem}
                >
                    <i className="fas fa-shopping-cart"></i>
                    <span>Đơn hàng</span>
                    {cartItemCount > 0 && <span className={styles.bottomNavBadge}>{cartItemCount}</span>}
                </Link>
                <button className={styles.navItem} onClick={handleMobileAuthClick}>
                    <i className="fas fa-user"></i>
                    <span>{isAuthenticated ? userDisplayName : 'Tài khoản'}</span>
                </button>
            </nav>

            {/* AuthModal for mobile bottom nav */}
            <AuthModal
                isOpen={isMobileAuthModalOpen}
                onClose={closeMobileAuthModal}
            />

            {/* UserInfoModal for displaying user profile */}
            <UserInfoModal
                isOpen={isUserInfoModalOpen}
                onClose={() => setIsUserInfoModalOpen(false)}
            />

            {/* Admin Product Management Modal */}
            <AdminProductModal
                isOpen={isAdminProductModalOpen}
                onClose={() => setIsAdminProductModalOpen(false)}
            />

            {/* Admin Voucher Management Modal */}
            <AdminVoucherModal
                isOpen={isAdminVoucherModalOpen}
                onClose={() => setIsAdminVoucherModalOpen(false)}
            />
            <AdminMobileAdsModal
                isOpen={isAdminMobileAdsModalOpen}
                onClose={() => setIsAdminMobileAdsModalOpen(false)}
            />
            <AdminMobileSlider
                isOpen={isAdminMobileSliderOpen}
                onClose={() => setIsAdminMobileSliderOpen(false)}
            />
            <AdminFlashSaleModal
                isOpen={isAdminFlashSaleModalOpen}
                onClose={() => setIsAdminFlashSaleModalOpen(false)}
            />

            {/* Admin ShopeeFood Deals Modal */}
            <AdminShopeeFoodModal
                isOpen={isAdminShopeeFoodModalOpen}
                onClose={() => setIsAdminShopeeFoodModalOpen(false)}
            />

            {/* Admin Order Modal */}
            <AdminOrderModal
                isOpen={isAdminOrderModalOpen}
                onClose={() => {
                    console.log('🔒 Đóng AdminOrderModal');
                    setIsAdminOrderModalOpen(false);
                }}
            />



            {/* Shipping Info Modal */}
            <ShippingInfoModal
                isOpen={isShippingInfoModalOpen}
                onClose={() => setIsShippingInfoModalOpen(false)}
            />
        </>
    );
}