import { useState, useEffect, useCallback, useMemo } from 'react';
import styles from './AdminFlashSaleModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const AdminFlashSaleModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('fruits');
    const [flashSales, setFlashSales] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingFlashSale, setEditingFlashSale] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        productId: '',
        productModel: 'Fruit',
        flashSalePrice: 0,
        discountPercentage: 0,
        flashSaleQuantity: 1,
        startTime: '',
        endTime: '',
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

    // Lấy danh sách flash sale
    const fetchFlashSales = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            if (!checkTokenValidity()) {
                setError('Token không hợp lệ. Vui lòng đăng nhập lại!');
                return;
            }

            const token = localStorage.getItem('accessToken');
            const response = await api.get('/api/flash-sale', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data && response.data.success) {
                setFlashSales(response.data.flashSales);
            } else {
                setFlashSales([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi lấy danh sách flash sale:', err);
            if (err.response?.status === 401) {
                setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
            } else {
                setError('Không thể tải danh sách flash sale');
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

        // Tự động tính phần trăm giảm giá khi thay đổi giá flash sale
        if (name === 'flashSalePrice' && formData.productId) {
            const selectedProduct = products.find(p => p._id === formData.productId);
            if (selectedProduct && selectedProduct.price) {
                const discount = Math.round(((selectedProduct.price - value) / selectedProduct.price) * 100);
                setFormData(prev => ({
                    ...prev,
                    discountPercentage: Math.max(0, discount)
                }));
            }
        }
    };

    // Xử lý thay đổi sản phẩm
    const handleProductChange = (e) => {
        const productId = e.target.value;
        const selectedProduct = products.find(p => p._id === productId);

        if (selectedProduct) {
            const discount = Math.round(((selectedProduct.price - formData.flashSalePrice) / selectedProduct.price) * 100);
            setFormData(prev => ({
                ...prev,
                productId,
                discountPercentage: Math.max(0, discount)
            }));
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            title: '',
            productId: '',
            productModel: 'Fruit',
            flashSalePrice: 0,
            discountPercentage: 0,
            flashSaleQuantity: 1,
            startTime: '',
            endTime: '',
            order: 0
        });
        setEditingFlashSale(null);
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
            const endpoint = '/api/flash-sale';

            if (editingFlashSale) {
                // UPDATE
                await api.put(`${endpoint}/${editingFlashSale._id}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                setSuccess('Cập nhật flash sale thành công');
            } else {
                // CREATE
                await api.post(endpoint, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                setSuccess('Tạo flash sale thành công');
            }

            resetForm();
            fetchFlashSales();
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

    // Xóa flash sale
    const handleDelete = async (flashSaleId) => {
        if (!window.confirm('Bạn có chắc muốn xóa flash sale này?')) return;

        setLoading(true);
        setError('');

        try {
            if (!checkTokenValidity()) {
                throw new Error('Token không hợp lệ. Vui lòng đăng nhập lại.');
            }

            const token = localStorage.getItem('accessToken');
            await api.delete(`/api/flash-sale/${flashSaleId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setSuccess('Xóa flash sale thành công');
            fetchFlashSales();
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa flash sale');
        } finally {
            setLoading(false);
        }
    };

    // Edit flash sale
    const handleEdit = (flashSale) => {
        setEditingFlashSale(flashSale);
        setFormData({
            title: flashSale.title || '',
            productId: flashSale.product?._id || '',
            productModel: flashSale.productModel || 'Fruit',
            flashSalePrice: flashSale.flashSalePrice || 0,
            discountPercentage: flashSale.discountPercentage || 0,
            flashSaleQuantity: flashSale.flashSaleQuantity || 1,
            startTime: flashSale.startTime ? new Date(flashSale.startTime).toISOString().slice(0, 16) : '',
            endTime: flashSale.endTime ? new Date(flashSale.endTime).toISOString().slice(0, 16) : '',
            order: flashSale.order || 0
        });
        setShowAddForm(true);
    };

    // Thay đổi trạng thái flash sale
    const handleToggleStatus = async (flashSale, newStatus) => {
        try {
            if (!checkTokenValidity()) return;

            const token = localStorage.getItem('accessToken');
            await api.patch(`/api/flash-sale/${flashSale._id}/status`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            setSuccess('Cập nhật trạng thái thành công');
            fetchFlashSales();
        } catch (err) {
            setError('Không thể cập nhật trạng thái');
        }
    };

    // Load data khi component mount hoặc tab thay đổi
    useEffect(() => {
        if (isOpen) {
            fetchFlashSales();
            fetchProducts();
        }
    }, [isOpen, activeTab, fetchFlashSales, fetchProducts]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý Flash Sale</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Messages */}
                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                {/* Add/Edit Form */}
                {showAddForm && (
                    <div className={styles.formSection}>
                        <h3>{editingFlashSale ? 'Chỉnh sửa Flash Sale' : 'Tạo Flash Sale mới'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Tiêu đề Flash Sale *</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Ví dụ: Flash Sale Trái Cây Tươi"
                                    />
                                </div>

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
                            </div>

                            <div className={styles.formRow}>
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

                                <div className={styles.formGroup}>
                                    <label>Giá Flash Sale (₫) *</label>
                                    <input
                                        type="number"
                                        name="flashSalePrice"
                                        value={formData.flashSalePrice}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="1000"
                                        required
                                        placeholder="Giá khuyến mãi"
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Phần trăm giảm giá (%)</label>
                                    <input
                                        type="number"
                                        name="discountPercentage"
                                        value={formData.discountPercentage}
                                        onChange={handleInputChange}
                                        min="0"
                                        max="100"
                                        readOnly
                                        className={styles.readOnly}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Số lượng Flash Sale *</label>
                                    <input
                                        type="number"
                                        name="flashSaleQuantity"
                                        value={formData.flashSaleQuantity}
                                        onChange={handleInputChange}
                                        min="1"
                                        required
                                        placeholder="Số lượng khuyến mãi"
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Thời gian bắt đầu *</label>
                                    <input
                                        type="datetime-local"
                                        name="startTime"
                                        value={formData.startTime}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Thời gian kết thúc *</label>
                                    <input
                                        type="datetime-local"
                                        name="endTime"
                                        value={formData.endTime}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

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

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (editingFlashSale ? 'Cập nhật' : 'Tạo mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Flash Sale List */}
                <div className={styles.flashSaleSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách Flash Sale</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                        >
                            <i className="fas fa-plus"></i>
                            Tạo Flash Sale
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : flashSales.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-fire"></i>
                            <p>Chưa có Flash Sale nào</p>
                        </div>
                    ) : (
                        <div className={styles.flashSaleList}>
                            {flashSales.map(flashSale => (
                                <div key={flashSale._id} className={styles.flashSaleItem}>
                                    <div className={styles.flashSaleImage}>
                                        {flashSale.product?.images && flashSale.product.images.length > 0 ? (
                                            <img
                                                src={flashSale.product.images.find(img => img.isPrimary)?.url || flashSale.product.images[0].url}
                                                alt={flashSale.product.name}
                                            />
                                        ) : (
                                            <div className={styles.noImage}>
                                                <i className="fas fa-image"></i>
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.flashSaleInfo}>
                                        <h4>{flashSale.title}</h4>
                                        <p><strong>Sản phẩm:</strong> {flashSale.product?.name || 'N/A'}</p>
                                        <p><strong>Giá gốc:</strong> {flashSale.product?.price?.toLocaleString('vi-VN')}₫</p>
                                        <p><strong>Giá Flash Sale:</strong> {flashSale.flashSalePrice?.toLocaleString('vi-VN')}₫</p>
                                        <p><strong>Giảm giá:</strong> -{flashSale.discountPercentage}%</p>
                                        <p><strong>Số lượng:</strong> {flashSale.soldQuantity}/{flashSale.flashSaleQuantity}</p>
                                        <p><strong>Trạng thái:</strong>
                                            <span className={`${styles.status} ${styles[flashSale.status]}`}>
                                                {flashSale.status === 'active' ? 'Đang hoạt động' :
                                                    flashSale.status === 'inactive' ? 'Tạm dừng' :
                                                        flashSale.status === 'expired' ? 'Đã hết hạn' : 'Lên lịch'}
                                            </span>
                                        </p>
                                        <p><strong>Thời gian:</strong> {new Date(flashSale.startTime).toLocaleString('vi-VN')} - {new Date(flashSale.endTime).toLocaleString('vi-VN')}</p>
                                    </div>

                                    <div className={styles.flashSaleActions}>
                                        <button
                                            className={styles.editBtn}
                                            onClick={() => handleEdit(flashSale)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Sửa
                                        </button>

                                        <button
                                            className={styles.toggleBtn}
                                            onClick={() => handleToggleStatus(flashSale, flashSale.status === 'active' ? 'inactive' : 'active')}
                                        >
                                            <i className={`fas fa-${flashSale.status === 'active' ? 'pause' : 'play'}`}></i>
                                            {flashSale.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}
                                        </button>

                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDelete(flashSale._id)}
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

export default AdminFlashSaleModal;

