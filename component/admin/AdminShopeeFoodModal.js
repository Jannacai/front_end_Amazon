import { useState, useEffect, useCallback, useMemo } from 'react';
import styles from './AdminShopeeFoodModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const AdminShopeeFoodModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('fruits');
    const [shopeeFoodDeals, setShopeeFoodDeals] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingDeal, setEditingDeal] = useState(null);
    const [formData, setFormData] = useState({
        productId: '',
        productModel: 'Fruit',
        discountPercentage: 20, // Mặc định 20% giảm giá
        title: 'quà tặng',
        order: 0
    });

    // Các loại sản phẩm
    const productTypes = [
        { key: 'fruits', label: 'Trái Cây', model: 'Fruit' },
        { key: 'fresh-flowers', label: 'Hoa Tươi', model: 'FreshFlower' },
        { key: 'cakes', label: 'Bánh Ngọt', model: 'Cake' },
        { key: 'juices', label: 'Nước Ép', model: 'Juice' }
    ];

    // Kiểm tra token có hợp lệ không
    const checkTokenValidity = () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            console.log('❌ Không có token');
            return false;
        }

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentTime = Date.now() / 1000;

            if (payload.exp < currentTime) {
                console.log('❌ Token đã hết hạn');
                localStorage.removeItem('accessToken');
                return false;
            }

            console.log('✅ Token hợp lệ, expires:', new Date(payload.exp * 1000));
            return true;
        } catch (err) {
            console.log('❌ Token không hợp lệ:', err);
            return false;
        }
    };

    // Lấy danh sách ShopeeFood Deals
    const fetchShopeeFoodDeals = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            if (!checkTokenValidity()) {
                setError('Token không hợp lệ. Vui lòng đăng nhập lại!');
                return;
            }

            const token = localStorage.getItem('accessToken');
            const response = await api.get('/api/shopee-food-deals', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data && response.data.success) {
                setShopeeFoodDeals(response.data.shopeeFoodDeals);
            } else {
                setShopeeFoodDeals([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi lấy danh sách ShopeeFood Deals:', err);
            if (err.response?.status === 401) {
                setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
            } else {
                setError('Không thể tải danh sách ShopeeFood Deals');
            }
        } finally {
            setLoading(false);
        }
    }, [isOpen]);

    // Lấy danh sách sản phẩm theo loại
    const fetchProducts = useCallback(async () => {
        if (!isOpen) return;

        try {
            if (!checkTokenValidity()) return;

            const token = localStorage.getItem('accessToken');

            // Sửa endpoint để phù hợp với backend
            let endpoint;
            switch (activeTab) {
                case 'fruits':
                    endpoint = '/api/fruits';
                    break;
                case 'cakes':
                    endpoint = '/api/cakes';
                    break;
                case 'juices':
                    endpoint = '/api/juices';
                    break;
                case 'fresh-flowers':
                    endpoint = '/api/fresh-flowers';
                    break;
                default:
                    endpoint = '/api/fruits';
            }

            const response = await api.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            let dataKey;
            switch (activeTab) {
                case 'fruits':
                    dataKey = 'fruits';
                    break;
                case 'fresh-flowers':
                    dataKey = 'freshFlowers';
                    break;
                case 'cakes':
                    dataKey = 'cakes';
                    break;
                case 'juices':
                    dataKey = 'juices';
                    break;
                default:
                    dataKey = 'products';
            }

            setProducts(response.data[dataKey] || []);
        } catch (err) {
            console.error('❌ Lỗi khi lấy danh sách sản phẩm:', err);
        }
    }, [isOpen, activeTab]);

    // Xử lý thay đổi input
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Xử lý thay đổi sản phẩm
    const handleProductChange = (e) => {
        const productId = e.target.value;
        setFormData(prev => ({
            ...prev,
            productId
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            productId: '',
            productModel: 'Fruit',
            discountPercentage: 20,
            title: 'quà tặng',
            order: 0
        });
        setEditingDeal(null);
        setShowAddForm(false);
        setError('');
        setSuccess('');
    };

    // Xử lý submit form
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            if (!checkTokenValidity()) {
                throw new Error('Token không hợp lệ. Vui lòng đăng nhập lại.');
            }

            const token = localStorage.getItem('accessToken');
            const endpoint = '/api/shopee-food-deals';

            if (editingDeal) {
                // UPDATE
                await api.put(`${endpoint}/${editingDeal._id}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                setSuccess('Cập nhật ShopeeFood Deal thành công');
            } else {
                // CREATE
                await api.post(endpoint, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                setSuccess('Tạo ShopeeFood Deal thành công');
            }

            resetForm();
            fetchShopeeFoodDeals();
        } catch (err) {
            console.error('❌ Lỗi khi submit form:', err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Có lỗi xảy ra khi xử lý yêu cầu');
            }
        } finally {
            setLoading(false);
        }
    };

    // Xóa ShopeeFood Deal
    const handleDelete = async (dealId) => {
        if (!window.confirm('Bạn có chắc muốn xóa ShopeeFood Deal này?')) return;

        setLoading(true);
        setError('');

        try {
            if (!checkTokenValidity()) {
                throw new Error('Token không hợp lệ. Vui lòng đăng nhập lại.');
            }

            const token = localStorage.getItem('accessToken');
            await api.delete(`/api/shopee-food-deals/${dealId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setSuccess('Xóa ShopeeFood Deal thành công');
            fetchShopeeFoodDeals();
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa ShopeeFood Deal');
        } finally {
            setLoading(false);
        }
    };

    // Edit ShopeeFood Deal
    const handleEdit = (deal) => {
        setEditingDeal(deal);
        setFormData({
            productId: deal.product?._id || '',
            productModel: deal.productModel || 'Fruit',
            discountPercentage: deal.discountPercentage || 20,
            title: deal.title || 'quà tặng',
            order: deal.order || 0
        });
        setShowAddForm(true);
    };

    // Thay đổi trạng thái ShopeeFood Deal
    const handleToggleStatus = async (deal, newStatus) => {
        try {
            if (!checkTokenValidity()) return;

            const token = localStorage.getItem('accessToken');
            await api.patch(`/api/shopee-food-deals/${deal._id}/status`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            setSuccess('Cập nhật trạng thái thành công');
            fetchShopeeFoodDeals();
        } catch (err) {
            setError('Không thể cập nhật trạng thái');
        }
    };

    // Load data khi component mount hoặc tab thay đổi
    useEffect(() => {
        if (isOpen) {
            fetchShopeeFoodDeals();
            fetchProducts();
        }
    }, [isOpen, activeTab, fetchShopeeFoodDeals, fetchProducts]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý ShopeeFood Deals</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Messages */}
                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                {/* Product Type Tabs */}
                <div className={styles.tabs}>
                    {productTypes.map(type => (
                        <button
                            key={type.key}
                            className={`${styles.tab} ${activeTab === type.key ? styles.active : ''}`}
                            onClick={() => setActiveTab(type.key)}
                        >
                            {type.label}
                        </button>
                    ))}
                </div>

                {/* Add/Edit Form */}
                {showAddForm && (
                    <div className={styles.formSection}>
                        <h3>{editingDeal ? 'Chỉnh sửa ShopeeFood Deal' : 'Thêm sản phẩm vào ShopeeFood Deals'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Loại sản phẩm *</label>
                                    <select
                                        name="productModel"
                                        value={formData.productModel}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {productTypes.map(type => (
                                            <option key={type.key} value={type.model}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Chọn sản phẩm *</label>
                                    <select
                                        name="productId"
                                        value={formData.productId}
                                        onChange={handleProductChange}
                                        required
                                    >
                                        <option value="">Chọn sản phẩm</option>
                                        {products.map(product => (
                                            <option key={product._id} value={product._id}>
                                                {product.name} - {product.price?.toLocaleString()}₫
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Title hiển thị</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="Ví dụ: quà tặng"
                                        maxLength="50"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Phần trăm khuyến mãi (%)*</label>
                                    <input
                                        type="number"
                                        name="discountPercentage"
                                        value={formData.discountPercentage}
                                        onChange={handleInputChange}
                                        min="0"
                                        max="100"
                                        required
                                        placeholder="Ví dụ: 20"
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Thứ tự hiển thị</label>
                                    <input
                                        type="number"
                                        name="order"
                                        value={formData.order}
                                        onChange={handleInputChange}
                                        min="0"
                                        placeholder="Thứ tự (0 = đầu tiên)"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    {/* Empty div for layout balance */}
                                </div>
                            </div>

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (editingDeal ? 'Cập nhật' : 'Thêm vào Deals')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* ShopeeFood Deals List */}
                <div className={styles.dealsSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách ShopeeFood Deals ({shopeeFoodDeals.length}/4)</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                            disabled={shopeeFoodDeals.length >= 4}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm Deal
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : shopeeFoodDeals.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-utensils"></i>
                            <p>Chưa có ShopeeFood Deal nào</p>
                            <small>Hiển thị tối đa 4 sản phẩm khuyến mãi</small>
                        </div>
                    ) : (
                        <div className={styles.dealsList}>
                            {shopeeFoodDeals.map(deal => (
                                <div key={deal._id} className={styles.dealItem}>
                                    <div className={styles.dealImage}>
                                        {deal.product?.images && deal.product.images.length > 0 ? (
                                            <img
                                                src={deal.product.images.find(img => img.isPrimary)?.url || deal.product.images[0].url}
                                                alt={deal.product.name}
                                            />
                                        ) : (
                                            <div className={styles.noImage}>
                                                <i className="fas fa-image"></i>
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.dealInfo}>
                                        <h4>{deal.product?.name || 'N/A'}</h4>
                                        <p><strong>Giá gốc:</strong> {deal.product?.price?.toLocaleString('vi-VN')}₫</p>
                                        <p><strong>Giá khuyến mãi:</strong> {Math.round(deal.product?.price * (1 - deal.discountPercentage / 100))?.toLocaleString('vi-VN')}₫</p>
                                        <p><strong>Giảm giá:</strong> -{deal.discountPercentage}%</p>
                                        <p><strong>Trạng thái:</strong>
                                            <span className={`${styles.status} ${styles[deal.status]}`}>
                                                {deal.status === 'active' ? 'Đang hiển thị' :
                                                    deal.status === 'inactive' ? 'Tạm ẩn' : 'Chưa kích hoạt'}
                                            </span>
                                        </p>
                                    </div>

                                    <div className={styles.dealActions}>
                                        <button
                                            className={styles.editBtn}
                                            onClick={() => handleEdit(deal)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Sửa
                                        </button>

                                        <button
                                            className={styles.toggleBtn}
                                            onClick={() => handleToggleStatus(deal, deal.status === 'active' ? 'inactive' : 'active')}
                                        >
                                            <i className={`fas fa-${deal.status === 'active' ? 'eye-slash' : 'eye'}`}></i>
                                            {deal.status === 'active' ? 'Ẩn' : 'Hiện'}
                                        </button>

                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDelete(deal._id)}
                                        >
                                            <i className="fas fa-trash"></i>
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminShopeeFoodModal;
