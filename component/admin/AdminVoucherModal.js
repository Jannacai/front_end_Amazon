import { useState, useEffect, useCallback } from 'react';
import styles from './AdminVoucherModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

const AdminVoucherModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingVoucher, setEditingVoucher] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        minimumOrderAmount: 0,
        maximumDiscountAmount: 0,
        applicableProducts: 'all',
        productCategories: [],
        startDate: '',
        endDate: '',
        usageLimit: 1,
        perUserLimit: 1,
        isPublic: true
    });

    // Lấy danh sách voucher
    const fetchVouchers = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.get('/api/vouchers', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setVouchers(response.data.vouchers || []);
        } catch (err) {
            setError('Không thể tải danh sách voucher');
            console.error('Fetch vouchers error:', err);
        } finally {
            setLoading(false);
        }
    }, [isOpen]);

    // Xử lý thay đổi input
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Xử lý thay đổi product categories
    const handleCategoryChange = (category) => {
        setFormData(prev => ({
            ...prev,
            productCategories: prev.productCategories.includes(category)
                ? prev.productCategories.filter(c => c !== category)
                : [...prev.productCategories, category]
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            code: '',
            name: '',
            description: '',
            discountType: 'percentage',
            discountValue: 0,
            minimumOrderAmount: 0,
            maximumDiscountAmount: 0,
            applicableProducts: 'all',
            productCategories: [],
            startDate: '',
            endDate: '',
            usageLimit: 1,
            perUserLimit: 1,
            isPublic: true
        });
        setEditingVoucher(null);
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
            const voucherData = {
                ...formData,
                discountValue: parseFloat(formData.discountValue),
                minimumOrderAmount: parseFloat(formData.minimumOrderAmount),
                maximumDiscountAmount: parseFloat(formData.maximumDiscountAmount),
                usageLimit: parseInt(formData.usageLimit),
                perUserLimit: parseInt(formData.perUserLimit)
            };

            if (editingVoucher) {
                // Update
                await axios.put(`/api/vouchers/${editingVoucher._id}`, voucherData, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    }
                });
                setSuccess('Cập nhật voucher thành công');
            } else {
                // Create
                await axios.post('/api/vouchers', voucherData, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    }
                });
                setSuccess('Tạo voucher thành công');
            }

            resetForm();
            fetchVouchers();
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    // Xóa voucher
    const handleDelete = async (voucherId) => {
        if (!window.confirm('Bạn có chắc muốn xóa voucher này?')) return;

        setLoading(true);
        setError('');

        try {
            await axios.delete(`/api/vouchers/${voucherId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            setSuccess('Xóa voucher thành công');
            fetchVouchers();
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa voucher');
        } finally {
            setLoading(false);
        }
    };

    // Edit voucher
    const handleEdit = (voucher) => {
        setEditingVoucher(voucher);
        setFormData({
            code: voucher.code || '',
            name: voucher.name || '',
            description: voucher.description || '',
            discountType: voucher.discountType || 'percentage',
            discountValue: voucher.discountValue || 0,
            minimumOrderAmount: voucher.minimumOrderAmount || 0,
            maximumDiscountAmount: voucher.maximumDiscountAmount || 0,
            applicableProducts: voucher.applicableProducts || 'all',
            productCategories: voucher.productCategories || [],
            startDate: voucher.startDate ? new Date(voucher.startDate).toISOString().split('T')[0] : '',
            endDate: voucher.endDate ? new Date(voucher.endDate).toISOString().split('T')[0] : '',
            usageLimit: voucher.usageLimit || 1,
            perUserLimit: voucher.perUserLimit || 1,
            isPublic: voucher.isPublic !== undefined ? voucher.isPublic : true
        });
        setShowAddForm(true);
    };

    // Cập nhật trạng thái voucher
    const handleStatusChange = async (voucherId, newStatus) => {
        try {
            await axios.patch(`/api/vouchers/${voucherId}/status`,
                { status: newStatus },
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    }
                }
            );
            setSuccess('Cập nhật trạng thái thành công');
            fetchVouchers();
        } catch (err) {
            setError('Không thể cập nhật trạng thái');
        }
    };

    // Load vouchers khi modal mở
    useEffect(() => {
        if (isOpen) {
            fetchVouchers();
        }
    }, [isOpen, fetchVouchers]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý voucher</h2>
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
                        <h3>{editingVoucher ? 'Chỉnh sửa voucher' : 'Thêm voucher mới'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Mã voucher *</label>
                                    <input
                                        type="text"
                                        name="code"
                                        value={formData.code}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Nhập mã voucher"
                                        maxLength="20"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Tên voucher *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Nhập tên voucher"
                                        maxLength="100"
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
                                    placeholder="Mô tả voucher"
                                    maxLength="500"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Loại giảm giá *</label>
                                    <select
                                        name="discountType"
                                        value={formData.discountType}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="percentage">Phần trăm (%)</option>
                                        <option value="fixed_amount">Số tiền cố định (VNĐ)</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Giá trị giảm *</label>
                                    <input
                                        type="number"
                                        name="discountValue"
                                        value={formData.discountValue}
                                        onChange={handleInputChange}
                                        min="0"
                                        step={formData.discountType === 'percentage' ? '1' : '1000'}
                                        required
                                    />
                                    <small>
                                        {formData.discountType === 'percentage' ? 'Nhập phần trăm (0-100)' : 'Nhập số tiền (VNĐ)'}
                                    </small>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Giá trị đơn hàng tối thiểu</label>
                                    <input
                                        type="number"
                                        name="minimumOrderAmount"
                                        value={formData.minimumOrderAmount}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="1000"
                                        placeholder="0"
                                    />
                                    <small>Để trống nếu không có yêu cầu</small>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Giảm giá tối đa</label>
                                    <input
                                        type="number"
                                        name="maximumDiscountAmount"
                                        value={formData.maximumDiscountAmount}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="1000"
                                        placeholder="Không giới hạn"
                                    />
                                    <small>Để trống nếu không giới hạn</small>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Áp dụng cho</label>
                                    <select
                                        name="applicableProducts"
                                        value={formData.applicableProducts}
                                        onChange={handleInputChange}
                                    >
                                        <option value="all">Tất cả sản phẩm</option>
                                        <option value="specific_categories">Danh mục cụ thể</option>
                                        <option value="specific_products">Sản phẩm cụ thể</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Giới hạn sử dụng</label>
                                    <input
                                        type="number"
                                        name="usageLimit"
                                        value={formData.usageLimit}
                                        onChange={handleInputChange}
                                        min="1"
                                        required
                                    />
                                </div>
                            </div>

                            {formData.applicableProducts === 'specific_categories' && (
                                <div className={styles.formGroup}>
                                    <label>Danh mục áp dụng</label>
                                    <div className={styles.categoryCheckboxes}>
                                        {['fresh_flowers', 'cakes', 'fruits', 'juices'].map(category => (
                                            <label key={category} className={styles.checkboxLabel}>
                                                <input
                                                    type="checkbox"
                                                    checked={formData.productCategories.includes(category)}
                                                    onChange={() => handleCategoryChange(category)}
                                                />
                                                <span>
                                                    {category === 'fresh_flowers' ? 'Hoa tươi' :
                                                        category === 'cakes' ? 'Bánh ngọt' :
                                                            category === 'fruits' ? 'Trái cây' : 'Nước ép'}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Ngày bắt đầu *</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Ngày kết thúc *</label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={formData.endDate}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Giới hạn mỗi người dùng</label>
                                    <input
                                        type="number"
                                        name="perUserLimit"
                                        value={formData.perUserLimit}
                                        onChange={handleInputChange}
                                        min="1"
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            name="isPublic"
                                            checked={formData.isPublic}
                                            onChange={handleInputChange}
                                        />
                                        <span>Voucher công khai</span>
                                    </label>
                                </div>
                            </div>

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (editingVoucher ? 'Cập nhật' : 'Thêm mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Voucher List */}
                <div className={styles.voucherSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách voucher</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm voucher
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : vouchers.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-ticket-alt"></i>
                            <p>Chưa có voucher nào</p>
                        </div>
                    ) : (
                        <div className={styles.voucherList}>
                            {vouchers.map(voucher => (
                                <div key={voucher._id} className={styles.voucherItem}>
                                    <div className={styles.voucherHeader}>
                                        <div className={styles.voucherCode}>
                                            <h4>{voucher.code}</h4>
                                            <span className={`${styles.status} ${styles[voucher.status]}`}>
                                                {voucher.status === 'active' ? 'Hoạt động' :
                                                    voucher.status === 'inactive' ? 'Không hoạt động' : 'Hết hạn'}
                                            </span>
                                        </div>
                                        <div className={styles.voucherActions}>
                                            <button
                                                className={styles.editBtn}
                                                onClick={() => handleEdit(voucher)}
                                            >
                                                <i className="fas fa-edit"></i>
                                                Sửa
                                            </button>
                                            <button
                                                className={styles.deleteBtn}
                                                onClick={() => handleDelete(voucher._id)}
                                            >
                                                <i className="fas fa-trash"></i>
                                                Xóa
                                            </button>
                                        </div>
                                    </div>

                                    <div className={styles.voucherInfo}>
                                        <p><strong>Tên:</strong> {voucher.name}</p>
                                        <p><strong>Mô tả:</strong> {voucher.description || 'Không có mô tả'}</p>
                                        <p><strong>Giảm giá:</strong>
                                            {voucher.discountType === 'percentage'
                                                ? `${voucher.discountValue}%`
                                                : `${voucher.discountValue?.toLocaleString('vi-VN')} VNĐ`}
                                        </p>
                                        <p><strong>Điều kiện:</strong>
                                            {voucher.minimumOrderAmount > 0
                                                ? `Đơn hàng tối thiểu ${voucher.minimumOrderAmount?.toLocaleString('vi-VN')} VNĐ`
                                                : 'Không có điều kiện'}
                                        </p>
                                        <p><strong>Thời gian:</strong>
                                            {new Date(voucher.startDate).toLocaleDateString('vi-VN')} - {new Date(voucher.endDate).toLocaleDateString('vi-VN')}
                                        </p>
                                        <p><strong>Sử dụng:</strong> {voucher.usedCount || 0}/{voucher.usageLimit}</p>
                                        <p><strong>Áp dụng:</strong>
                                            {voucher.applicableProducts === 'all' ? 'Tất cả sản phẩm' :
                                                voucher.applicableProducts === 'specific_categories' ? 'Danh mục cụ thể' : 'Sản phẩm cụ thể'}
                                        </p>
                                    </div>

                                    <div className={styles.voucherStatus}>
                                        <label>Trạng thái:</label>
                                        <select
                                            value={voucher.status}
                                            onChange={(e) => handleStatusChange(voucher._id, e.target.value)}
                                            className={styles.statusSelect}
                                        >
                                            <option value="active">Hoạt động</option>
                                            <option value="inactive">Không hoạt động</option>
                                            <option value="expired">Hết hạn</option>
                                        </select>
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

export default AdminVoucherModal;
