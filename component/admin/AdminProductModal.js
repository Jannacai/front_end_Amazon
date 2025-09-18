import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import styles from './AdminProductModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const AdminProductModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const fileInputRef = useRef(null);
    const [activeTab, setActiveTab] = useState('fresh-flowers');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        subCategory: '',
        stock: 0,
        unit: '',
        price: 0,
        description: '',
        images: [],
        // Thêm các trường bắt buộc cho từng loại sản phẩm
        color: '',
        flowerType: 'Hoa tươi',
        size: 'Vừa',
        freshness: 'Tươi',
        shelfLife: 7,
        // Trường cho bánh ngọt
        flavor: '',
        cakeType: 'Bánh tươi',
        weight: 0,
        // Trường cho nước ép
        juiceType: 'Tươi',
        volume: 0,
        sugarContent: 'Vừa phải'
    });

    // State cho quản lý ảnh
    const [imageFiles, setImageFiles] = useState([]);

    // Cấu hình Cloudinary - sử dụng preset thực tế


    // Các loại sản phẩm
    const productTypes = [
        { key: 'fresh-flowers', label: 'Hoa Tươi', model: 'FreshFlower' },
        { key: 'cakes', label: 'Bánh Ngọt', model: 'Cake' },
        { key: 'fruits', label: 'Trái Cây', model: 'Fruit' },
        { key: 'juices', label: 'Nước Ép', model: 'Juice' }
    ];

    // Categories cho từng loại sản phẩm
    const categories = {
        'fresh-flowers': ['Hoa hồng', 'Hoa cúc', 'Hoa lan', 'Hoa hướng dương', 'Hoa tulip', 'Hoa cẩm chướng', 'Hoa khác'],
        'cakes': ['Bánh kem', 'Bánh ngọt', 'Bánh mì', 'Bánh quy', 'Bánh trái cây', 'Bánh đặc biệt'],
        'fruits': ['Trái cây nhiệt đới', 'Trái cây có múi', 'Trái cây mọng nước', 'Trái cây khô', 'Trái cây nhập khẩu', 'Trái cây địa phương'],
        'juices': ['Nước ép trái cây', 'Nước ép rau củ', 'Sinh tố', 'Nước ép hỗn hợp', 'Nước ép đặc biệt']
    };

    // Units cho từng loại sản phẩm
    const units = {
        'fresh-flowers': ['Bó', 'Cành', 'Chậu', 'Giỏ', 'Lọ'],
        'cakes': ['Cái', 'Kg', 'Gói', 'Hộp', 'Phần'],
        'fruits': ['Kg', 'Quả', 'Gói', 'Hộp', 'Túi'],
        'juices': ['Chai', 'Ly', 'Bình', 'Hộp', 'Gói']
    };

    // Helper function để lấy endpoint theo loại sản phẩm
    const getEndpointByType = (type) => {
        switch (type) {
            case 'fruits':
                return '/api/fruits';
            case 'cakes':
                return '/api/cakes';
            case 'juices':
                return '/api/juices';
            case 'fresh-flowers':
                return '/api/fresh-flowers';
            default:
                return '/api/fruits';
        }
    };

    // Kiểm tra token có hợp lệ không
    const checkTokenValidity = () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            console.log('❌ Không có token');
            return false;
        }

        try {
            // Decode JWT token để kiểm tra expiration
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

    // Test API connection
    const testAPIConnection = async () => {
        try {
            console.log('🔍 Testing API connection...');

            // Kiểm tra token trước
            if (!checkTokenValidity()) {
                console.log('❌ Token không hợp lệ, không thể test API');
                return false;
            }

            const response = await api.get('/api/fresh-flowers');
            console.log('✅ API connection successful:', response.status);
            return true;
        } catch (err) {
            console.error('❌ API connection failed:', err);
            return false;
        }
    };

    // Lấy danh sách sản phẩm
    const fetchProducts = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            // Test API connection first
            const isConnected = await testAPIConnection();
            if (!isConnected) {
                setError('Không thể kết nối đến API. Vui lòng kiểm tra backend!');
                return;
            }

            const currentType = productTypes.find(pt => pt.key === activeTab);
            console.log('🔍 Fetching products for:', currentType.key);

            const endpoint = getEndpointByType(activeTab);

            const response = await api.get(endpoint);

            // Map response data keys
            let dataKey;
            switch (activeTab) {
                case 'fresh-flowers':
                    dataKey = 'freshFlowers';
                    break;
                case 'cakes':
                    dataKey = 'cakes';
                    break;
                case 'fruits':
                    dataKey = 'fruits';
                    break;
                case 'juices':
                    dataKey = 'juices';
                    break;
                default:
                    dataKey = 'products';
            }

            console.log('API Response:', response.data);
            console.log('Looking for key:', dataKey);
            console.log('Available keys:', Object.keys(response.data));

            // Thử nhiều cách để lấy dữ liệu sản phẩm
            let productsData = response.data[dataKey] || response.data.products || response.data.data || [];

            // Nếu response.data là array trực tiếp
            if (Array.isArray(response.data)) {
                productsData = response.data;
            }

            console.log('Final products data:', productsData);
            console.log('Sample product structure:', productsData[0]);
            setProducts(productsData);
        } catch (err) {
            console.error('❌ Fetch products error:', err);
            if (err.response) {
                // Server trả về response với status code
                console.error('❌ Response status:', err.response.status);
                console.error('❌ Response data:', err.response.data);
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại. Vui lòng kiểm tra backend!');
                } else if (err.response.status === 401) {
                    setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
                } else {
                    setError(`Lỗi server: ${err.response.status} - ${err.response.data.message || 'Không thể tải danh sách sản phẩm'}`);
                }
            } else if (err.request) {
                // Request được gửi nhưng không nhận được response
                console.error('❌ No response received:', err.request);
                setError('Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không!');
            } else {
                // Lỗi khác
                console.error('❌ Other error:', err.message);
                setError(`Lỗi: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    }, [isOpen, activeTab]);



    // Xử lý chọn ảnh - chỉ lưu file, không upload
    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files);

        // Kiểm tra và lọc file hợp lệ
        const validFiles = files.filter(file => {
            if (file.size > 5 * 1024 * 1024) {
                setError(`File ${file.name} quá lớn (tối đa 5MB)`);
                return false;
            }
            if (!file.type.startsWith('image/')) {
                setError(`File ${file.name} không phải là ảnh`);
                return false;
            }
            return true;
        });

        if (validFiles.length > 0) {
            // Thêm file mới vào imageFiles
            setImageFiles(prev => [...prev, ...validFiles]);

            // Tạo preview cho ảnh mới
            const newPreviews = validFiles.map((file, index) => ({
                url: URL.createObjectURL(file),
                alt: file.name,
                isPrimary: false, // Ảnh mới không phải primary
                isNew: true, // Đánh dấu là ảnh mới
                file: file // Lưu reference đến file
            }));

            setFormData(prev => ({
                ...prev,
                images: [...prev.images, ...newPreviews]
            }));

            setSuccess(`Đã chọn ${validFiles.length} ảnh mới`);
        }
    };





    // Xóa ảnh
    const removeImage = useCallback((index) => {
        setFormData(prev => {
            const newImages = [...prev.images];
            const removed = newImages.splice(index, 1)[0];

            console.log('🗑️ Bắt đầu xóa ảnh ở index:', index);
            console.log('🗑️ Ảnh bị xóa:', { alt: removed.alt, isNew: removed.isNew, isPrimary: removed.isPrimary });

            // Nếu là ảnh mới, xóa khỏi imageFiles
            if (removed.isNew && removed.file) {
                setImageFiles(prev => prev.filter(f => f !== removed.file));
                console.log('🗑️ Đã xóa ảnh mới khỏi imageFiles:', removed.alt);
            } else {
                console.log('🗑️ Đã xóa ảnh cũ khỏi formData:', removed.alt);
                // Nếu xóa ảnh cũ, cần đảm bảo không còn reference đến ảnh đã xóa
            }

            // Đảm bảo có ít nhất một ảnh primary
            if (newImages.length > 0 && !newImages.some(img => img.isPrimary)) {
                newImages[0].isPrimary = true;
                console.log('🏆 Đã tự động đặt ảnh đầu tiên làm primary:', newImages[0].alt);
            }

            console.log('📸 Sau khi xóa, còn lại:', newImages.length, 'ảnh');
            console.log('📸 Ảnh còn lại:', newImages.map(img => ({ alt: img.alt, isPrimary: img.isPrimary })));

            return {
                ...prev,
                images: newImages
            };
        });
    }, []);

    // Đặt ảnh làm primary
    const setPrimaryImage = useCallback((index) => {
        setFormData(prev => {
            console.log('🏆 Bắt đầu đặt ảnh làm primary ở index:', index);
            console.log('🏆 Ảnh hiện tại:', prev.images[index]?.alt);

            const newImages = prev.images.map((img, i) => ({
                ...img,
                isPrimary: i === index
            }));

            console.log(`🏆 Đã đặt ảnh "${newImages[index].alt}" làm primary`);
            console.log('📸 Trạng thái ảnh sau khi đặt primary:', newImages.map(img => ({ alt: img.alt, isPrimary: img.isPrimary })));

            return {
                ...prev,
                images: newImages
            };
        });
    }, []);

    // Xử lý thay đổi input
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            category: '',
            subCategory: '',
            stock: 0,
            unit: '',
            price: 0,
            description: '',
            images: [],
            // Reset các trường đặc biệt
            color: '',
            flowerType: 'Hoa tươi',
            size: 'Vừa',
            freshness: 'Tươi',
            shelfLife: 7,
            // Reset trường cho bánh ngọt
            flavor: '',
            cakeType: 'Bánh tươi',
            weight: 0,
            // Reset trường cho nước ép
            juiceType: 'Tươi',
            volume: 0,
            sugarContent: 'Vừa phải'
        });
        setEditingProduct(null);
        setShowAddForm(false);
        setError('');
        setSuccess('');
        setImageFiles([]);

        console.log('🔄 Form đã được reset');
    };

    // Xử lý submit form - cải thiện để xử lý ảnh hoàn chỉnh
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Kiểm tra token
            const token = localStorage.getItem('accessToken');
            console.log('Access Token:', token ? 'Có token' : 'Không có token');

            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const currentType = productTypes.find(pt => pt.key === activeTab);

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

            // Xử lý ảnh - phân biệt ảnh cũ và ảnh mới
            const existingImages = formData.images.filter(img => !img.isNew);
            const newImageFiles = imageFiles.filter(file => file && file instanceof File);

            console.log('📸 Ảnh cũ sẽ giữ lại:', existingImages.length);
            console.log('📸 Ảnh mới sẽ upload:', newImageFiles.length);
            console.log('📸 Ảnh cũ chi tiết:', existingImages.map(img => ({ url: img.url, alt: img.alt, isPrimary: img.isPrimary })));

            // Kiểm tra xem có ít nhất một ảnh primary không
            if (existingImages.length > 0 && !existingImages.some(img => img.isPrimary)) {
                console.log('⚠️ Không có ảnh primary, tự động đặt ảnh đầu tiên làm primary');
                existingImages[0].isPrimary = true;
            }

            // Tạo dữ liệu sản phẩm với ảnh đã được xử lý
            const productData = {
                ...formData,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock),
                images: existingImages // Chỉ giữ ảnh đã có (đã xóa ảnh không mong muốn, đã cập nhật primary)
            };

            console.log('🎯 Dữ liệu cuối cùng sẽ gửi lên backend:');
            console.log('- Tên sản phẩm:', productData.name);
            console.log('- Số ảnh:', productData.images.length);
            console.log('- Ảnh primary:', productData.images.find(img => img.isPrimary)?.alt || 'Không có');
            console.log('- Ảnh chi tiết:', productData.images.map(img => ({ alt: img.alt, isPrimary: img.isPrimary, url: img.url.substring(0, 50) + '...' })));

            if (editingProduct) {
                // UPDATE - Gửi FormData để xử lý ảnh mới và ảnh cũ
                console.log('🔄 Bắt đầu cập nhật sản phẩm với ảnh...');
                console.log('📸 Dữ liệu ảnh sẽ gửi lên backend:', productData.images);

                // Kiểm tra token trước khi gửi request
                const token = localStorage.getItem('accessToken');
                if (!token) {
                    throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
                }

                console.log('🔑 Token:', token.substring(0, 20) + '...');

                const formDataToSend = new FormData();
                formDataToSend.append('data', JSON.stringify(productData));

                // Thêm file ảnh mới nếu có
                if (newImageFiles.length > 0) {
                    newImageFiles.forEach((file, index) => {
                        formDataToSend.append('images', file);
                        console.log(`📤 Thêm ảnh mới: ${file.name}`);
                    });
                }

                console.log('📤 FormData sẽ gửi:');
                console.log('- data:', JSON.stringify(productData, null, 2));
                console.log('- images:', newImageFiles.map(f => f.name));

                await api.put(`${endpoint}/${editingProduct._id}`, formDataToSend, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                        // Không set Content-Type để browser tự động set multipart/form-data
                    }
                });
                setSuccess('Cập nhật sản phẩm thành công');
            } else {
                // CREATE - Gửi FormData để upload ảnh
                console.log('🆕 Bắt đầu tạo sản phẩm mới với ảnh...');
                console.log('📸 Dữ liệu ảnh sẽ gửi lên backend:', productData.images);

                const formDataToSend = new FormData();
                formDataToSend.append('data', JSON.stringify(productData));

                // Thêm file ảnh mới nếu có
                if (newImageFiles.length > 0) {
                    newImageFiles.forEach((file, index) => {
                        formDataToSend.append('images', file);
                        console.log(`📤 Thêm ảnh mới: ${file.name}`);
                    });
                }

                console.log('📤 FormData sẽ gửi:');
                console.log('- data:', JSON.stringify(productData, null, 2));
                console.log('- images:', newImageFiles.map(f => f.name));

                await api.post(endpoint, formDataToSend, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                        // Không set Content-Type để browser tự động set multipart/form-data
                    }
                });
                setSuccess('Tạo sản phẩm thành công');
            }

            resetForm();
            fetchProducts();
        } catch (err) {
            console.error('❌ Lỗi submit form:', err);
            if (err.response) {
                // Server trả về response với status code
                console.error('❌ Response status:', err.response.status);
                console.error('❌ Response data:', err.response.data);
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại. Vui lòng kiểm tra backend!');
                } else if (err.response.status === 401) {
                    setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
                } else if (err.response.status === 400) {
                    setError(`Dữ liệu không hợp lệ: ${err.response.data.message || 'Vui lòng kiểm tra thông tin nhập'}`);
                } else {
                    setError(`Lỗi server: ${err.response.status} - ${err.response.data.message || 'Có lỗi xảy ra khi xử lý yêu cầu'}`);
                }
            } else if (err.request) {
                // Request được gửi nhưng không nhận được response
                console.error('❌ No response received:', err.request);
                setError('Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không!');
            } else {
                // Lỗi khác
                console.error('❌ Other error:', err.message);
                setError(`Lỗi: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    // Xóa sản phẩm
    const handleDelete = async (productId) => {
        if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;

        setLoading(true);
        setError('');

        try {
            const currentType = productTypes.find(pt => pt.key === activeTab);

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

            await api.delete(`${endpoint}/${productId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            setSuccess('Xóa sản phẩm thành công');
            fetchProducts();
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa sản phẩm');
        } finally {
            setLoading(false);
        }
    };

    // Edit sản phẩm
    const handleEdit = (product) => {
        console.log('✏️ Bắt đầu chỉnh sửa sản phẩm:', product.name);
        console.log('📸 Ảnh hiện tại:', product.images?.length || 0);

        setEditingProduct(product);
        setFormData({
            name: product.name || '',
            category: product.category || '',
            subCategory: product.subCategory || '',
            stock: product.stock || 0,
            unit: product.unit || '',
            price: product.price || 0,
            description: product.description || '',
            images: product.images || [],
            // Thêm các trường đặc biệt
            color: product.color || '',
            flowerType: product.flowerType || 'Hoa tươi',
            size: product.size || 'Vừa',
            freshness: product.freshness || 'Tươi',
            shelfLife: product.shelfLife || 7,
            flavor: product.flavor || '',
            cakeType: product.cakeType || 'Bánh tươi',
            weight: product.weight || 0,
            juiceType: product.juiceType || 'Tươi',
            volume: product.volume || 0,
            sugarContent: product.sugarContent || 'Vừa phải'
        });

        // Reset imageFiles để chuẩn bị cho ảnh mới
        setImageFiles([]);
        setShowAddForm(true);

        console.log('✅ Đã load dữ liệu sản phẩm để chỉnh sửa');
    };

    // Load products khi tab thay đổi
    useEffect(() => {
        if (isOpen) {
            fetchProducts();
        }
    }, [isOpen, activeTab]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý sản phẩm</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Tabs */}
                <div className={styles.tabs}>
                    {productTypes.map(type => (
                        <button
                            key={type.key}
                            className={`${styles.tab} ${activeTab === type.key ? styles.activeTab : ''}`}
                            onClick={() => setActiveTab(type.key)}
                        >
                            {type.label}
                        </button>
                    ))}
                </div>

                {/* Messages */}
                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                {/* Add/Edit Form */}
                {showAddForm && (
                    <div className={styles.formSection}>
                        <h3>{editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Tên sản phẩm *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Nhập tên sản phẩm"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Danh mục *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Chọn danh mục</option>
                                        {categories[activeTab]?.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Danh mục phụ</label>
                                    <input
                                        type="text"
                                        name="subCategory"
                                        value={formData.subCategory}
                                        onChange={handleInputChange}
                                        placeholder="Danh mục phụ (tùy chọn)"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Đơn vị *</label>
                                    <select
                                        name="unit"
                                        value={formData.unit}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Chọn đơn vị</option>
                                        {units[activeTab]?.map(unit => (
                                            <option key={unit} value={unit}>{unit}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Số lượng kho *</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleInputChange}
                                        min="0"
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Giá *</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="1000"
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Mô tả</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="Mô tả sản phẩm"
                                />
                            </div>

                            {/* Các trường đặc biệt cho hoa tươi */}
                            {activeTab === 'fresh-flowers' && (
                                <>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Màu sắc *</label>
                                            <input
                                                type="text"
                                                name="color"
                                                value={formData.color}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Ví dụ: Đỏ, Trắng, Vàng..."
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Loại hoa *</label>
                                            <select
                                                name="flowerType"
                                                value={formData.flowerType}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="Hoa tươi">Hoa tươi</option>
                                                <option value="Hoa khô">Hoa khô</option>
                                                <option value="Hoa giả">Hoa giả</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Kích thước</label>
                                            <select
                                                name="size"
                                                value={formData.size}
                                                onChange={handleInputChange}
                                            >
                                                <option value="Nhỏ">Nhỏ</option>
                                                <option value="Vừa">Vừa</option>
                                                <option value="Lớn">Lớn</option>
                                                <option value="Rất lớn">Rất lớn</option>
                                            </select>
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Độ tươi</label>
                                            <select
                                                name="freshness"
                                                value={formData.freshness}
                                                onChange={handleInputChange}
                                            >
                                                <option value="Mới hái">Mới hái</option>
                                                <option value="Tươi">Tươi</option>
                                                <option value="Bình thường">Bình thường</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Thời hạn bảo quản (ngày)</label>
                                        <input
                                            type="number"
                                            name="shelfLife"
                                            value={formData.shelfLife}
                                            onChange={handleInputChange}
                                            min="1"
                                            max="30"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Các trường đặc biệt cho bánh ngọt */}
                            {activeTab === 'cakes' && (
                                <>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Hương vị *</label>
                                            <input
                                                type="text"
                                                name="flavor"
                                                value={formData.flavor}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Ví dụ: Socola, Vanilla, Dâu..."
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Loại bánh *</label>
                                            <select
                                                name="cakeType"
                                                value={formData.cakeType}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="Bánh tươi">Bánh tươi</option>
                                                <option value="Bánh đông lạnh">Bánh đông lạnh</option>
                                                <option value="Bánh khô">Bánh khô</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Kích thước</label>
                                            <select
                                                name="size"
                                                value={formData.size}
                                                onChange={handleInputChange}
                                            >
                                                <option value="Nhỏ">Nhỏ</option>
                                                <option value="Vừa">Vừa</option>
                                                <option value="Lớn">Lớn</option>
                                                <option value="Rất lớn">Rất lớn</option>
                                            </select>
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Trọng lượng (gram)</label>
                                            <input
                                                type="number"
                                                name="weight"
                                                value={formData.weight}
                                                onChange={handleInputChange}
                                                min="0"
                                                placeholder="Trọng lượng bánh"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Các trường đặc biệt cho nước ép */}
                            {activeTab === 'juices' && (
                                <>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Hương vị *</label>
                                            <input
                                                type="text"
                                                name="flavor"
                                                value={formData.flavor}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Ví dụ: Cam, Táo, Dâu..."
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Loại nước ép *</label>
                                            <select
                                                name="juiceType"
                                                value={formData.juiceType}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="Tươi">Tươi</option>
                                                <option value="Đóng chai">Đóng chai</option>
                                                <option value="Đông lạnh">Đông lạnh</option>
                                                <option value="Bột pha">Bột pha</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Thể tích (ml) *</label>
                                            <input
                                                type="number"
                                                name="volume"
                                                value={formData.volume}
                                                onChange={handleInputChange}
                                                required
                                                min="0"
                                                placeholder="Thể tích nước ép"
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Hàm lượng đường</label>
                                            <select
                                                name="sugarContent"
                                                value={formData.sugarContent}
                                                onChange={handleInputChange}
                                            >
                                                <option value="Không đường">Không đường</option>
                                                <option value="Ít đường">Ít đường</option>
                                                <option value="Vừa phải">Vừa phải</option>
                                                <option value="Nhiều đường">Nhiều đường</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Upload ảnh - cải thiện từ ProductManagement.js */}
                            <div className={styles.formGroup}>
                                <label>Hình ảnh sản phẩm</label>



                                <div className={styles.imageUploadSection}>
                                    <div className={styles.imageUploadArea}>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageSelect}
                                            className={styles.fileInput}
                                            id="imageUpload"
                                        />
                                        <label htmlFor="imageUpload" className={styles.uploadButton}>
                                            📁 Chọn Ảnh
                                        </label>
                                        <p className={styles.uploadHint}>
                                            Chọn nhiều ảnh (JPG, PNG, WebP) - Tối đa 5MB mỗi ảnh
                                        </p>
                                    </div>

                                    {/* Preview ảnh */}
                                    {formData.images.length > 0 && (
                                        <div className={styles.imagePreviewGrid}>
                                            {formData.images.map((image, index) => (
                                                <div key={index} className={styles.imagePreviewItem}>
                                                    <img
                                                        src={image.url}
                                                        alt={image.alt || 'Preview'}
                                                        className={styles.previewImage}
                                                    />
                                                    <div className={styles.imageActions}>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPrimaryImage(index)}
                                                            className={`${styles.primaryBtn} ${image.isPrimary ? styles.active : ''}`}
                                                        >
                                                            {image.isPrimary ? '✅ Chính' : '⭐ Chính'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeImage(index)}
                                                            className={styles.removeBtn}
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                    {image.isPrimary && (
                                                        <div className={styles.primaryBadge}>Ảnh chính</div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (editingProduct ? 'Cập nhật' : 'Thêm mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Product List */}
                <div className={styles.productSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách sản phẩm</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm sản phẩm
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : products.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-box-open"></i>
                            <p>Chưa có sản phẩm nào</p>
                        </div>
                    ) : (
                        <div className={styles.productList}>
                            {products.map(product => (
                                <div key={product._id} className={styles.productItem}>
                                    <div className={styles.productImage}>
                                        {product.images && Array.isArray(product.images) && product.images.length > 0 ? (
                                            <img
                                                src={product.images.find(img => img.isPrimary)?.url || product.images[0].url}
                                                alt={product.name || 'Sản phẩm'}
                                            />
                                        ) : (
                                            <div className={styles.noImage}>
                                                <i className="fas fa-image"></i>
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.productInfo}>
                                        <h4>{product.name || product.title || 'Không có tên'}</h4>
                                        <p><strong>Danh mục:</strong> {product.category || 'Không có'}</p>
                                        <p><strong>Giá:</strong> {product.price ? product.price.toLocaleString('vi-VN') : '0'} VNĐ</p>
                                        <p><strong>Kho:</strong> {product.stock || 0} {product.unit || 'đơn vị'}</p>
                                        <p><strong>Trạng thái:</strong>
                                            <span className={`${styles.status} ${styles[product.status]}`}>
                                                {product.status === 'active' ? 'Hoạt động' :
                                                    product.status === 'inactive' ? 'Không hoạt động' : 'Hết hàng'}
                                            </span>
                                        </p>
                                    </div>

                                    <div className={styles.productActions}>
                                        <button
                                            className={styles.editBtn}
                                            onClick={() => handleEdit(product)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Sửa
                                        </button>
                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDelete(product._id)}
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

export default AdminProductModal;
