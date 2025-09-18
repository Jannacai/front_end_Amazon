import { useState, useEffect, useCallback, useRef } from 'react';
import styles from './AdminMobileAdsModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const AdminMobileAdsModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const fileInputRef = useRef(null);
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingAd, setEditingAd] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [title, setTitle] = useState('');

    // Lấy danh sách ảnh quảng cáo
    const fetchAds = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            const response = await api.get('/api/mobile-ads');
            if (response.data && response.data.mobileAds) {
                setAds(response.data.mobileAds);
            } else {
                setAds([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi tải ảnh quảng cáo:', err);
            if (err.response) {
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại. Vui lòng kiểm tra backend!');
                } else if (err.response.status === 401) {
                    setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
                } else {
                    setError(`Lỗi server: ${err.response.status} - ${err.response.data.message || 'Không thể tải danh sách ảnh quảng cáo'}`);
                }
            } else if (err.request) {
                setError('Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không!');
            } else {
                setError(`Lỗi: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    }, [isOpen]);

    // Xử lý chọn ảnh
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            if (file.size > 5 * 1024 * 1024) {
                setError('File quá lớn (tối đa 5MB)');
                return;
            }
            setSelectedFile(file);
            setError('');
        } else {
            setError('Vui lòng chọn file ảnh hợp lệ');
        }
    };

    // Xử lý submit form
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Kiểm tra token
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            if (editingAd) {
                // UPDATE
                const formData = new FormData();
                if (selectedFile) {
                    formData.append('image', selectedFile);
                }
                if (title.trim()) {
                    formData.append('title', title.trim());
                }

                const response = await api.put(`/api/mobile-ads/${editingAd._id}`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.success) {
                    setSuccess('Cập nhật ảnh quảng cáo thành công');
                    setEditingAd(null);
                } else {
                    setError('Lỗi khi cập nhật ảnh quảng cáo');
                }
            } else {
                // CREATE
                if (!selectedFile) {
                    setError('Vui lòng chọn ảnh để upload');
                    return;
                }

                const formData = new FormData();
                formData.append('image', selectedFile);
                if (title.trim()) {
                    formData.append('title', title.trim());
                }

                const response = await api.post('/api/mobile-ads', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.success) {
                    setSuccess('Tạo ảnh quảng cáo thành công');
                    setSelectedFile(null);
                    setShowAddForm(false);
                } else {
                    setError('Lỗi khi tạo ảnh quảng cáo');
                }
            }

            resetForm();
            fetchAds();
        } catch (err) {
            console.error('❌ Lỗi submit form:', err);
            if (err.response) {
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
                setError('Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không!');
            } else {
                setError(`Lỗi: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    // Xóa ảnh quảng cáo
    const handleDelete = async (adId) => {
        if (!window.confirm('Bạn có chắc muốn xóa ảnh quảng cáo này?')) return;

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.delete(`/api/mobile-ads/${adId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.success) {
                setSuccess('Xóa ảnh quảng cáo thành công');
                fetchAds();
            } else {
                setError('Không thể xóa ảnh quảng cáo');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa ảnh quảng cáo');
        } finally {
            setLoading(false);
        }
    };

    // Cập nhật trạng thái
    const handleToggleActive = async (adId, currentStatus) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.patch(`/api/mobile-ads/${adId}/status`,
                { isActive: !currentStatus },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data && response.data.success) {
                setSuccess('Cập nhật trạng thái thành công');
                fetchAds();
            } else {
                setError('Lỗi khi cập nhật trạng thái');
            }
        } catch (error) {
            console.error('Lỗi:', error);
            setError('Không thể cập nhật trạng thái');
        }
    };

    // Cập nhật thứ tự
    const handleReorder = async (fromIndex, toIndex) => {
        const newAds = [...ads];
        const [movedAd] = newAds.splice(fromIndex, 1);
        newAds.splice(toIndex, 0, movedAd);

        setAds(newAds);

        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.patch('/api/mobile-ads/reorder',
                { ads: newAds.map((ad, index) => ({ id: ad._id, order: index })) },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!response.data || !response.data.success) {
                console.error('Lỗi khi cập nhật thứ tự');
            }
        } catch (error) {
            console.error('Lỗi:', error);
        }
    };

    // Edit ảnh quảng cáo
    const handleEdit = (ad) => {
        setEditingAd(ad);
        setSelectedFile(null);
        setTitle(ad.title || '');
        setShowAddForm(true);
        setError('');
        setSuccess('');
    };

    // Reset form
    const resetForm = () => {
        setEditingAd(null);
        setShowAddForm(false);
        setSelectedFile(null);
        setTitle('');
        setError('');
        setSuccess('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Load ads khi modal mở
    useEffect(() => {
        if (isOpen) {
            fetchAds();
        }
    }, [isOpen, fetchAds]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý Ảnh Quảng cáo Mobile</h2>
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
                        <h3>{editingAd ? 'Chỉnh sửa ảnh quảng cáo' : 'Thêm ảnh quảng cáo mới'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Tiêu đề ảnh</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Nhập tiêu đề cho ảnh quảng cáo"
                                    className={styles.textInput}
                                    maxLength={100}
                                />
                                <p className={styles.inputHint}>
                                    Tiêu đề sẽ hiển thị cùng với ảnh (tùy chọn)
                                </p>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Chọn ảnh *</label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className={styles.fileInput}
                                    required={!editingAd}
                                />
                                <p className={styles.fileHint}>
                                    Chọn file ảnh (JPG, PNG, WebP) - Tối đa 5MB
                                </p>
                            </div>

                            {selectedFile && (
                                <div className={styles.previewSection}>
                                    <label>Xem trước:</label>
                                    <div className={styles.imagePreview}>
                                        <img
                                            src={URL.createObjectURL(selectedFile)}
                                            alt="Preview"
                                            className={styles.previewImage}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className={styles.formActions}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? 'Đang xử lý...' : (editingAd ? 'Cập nhật' : 'Thêm mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Ads List */}
                <div className={styles.adsSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách ảnh quảng cáo</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm ảnh mới
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : ads.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-images"></i>
                            <p>Chưa có ảnh quảng cáo nào</p>
                        </div>
                    ) : (
                        <div className={styles.adsList}>
                            {ads.map((ad, index) => (
                                <div key={ad._id} className={styles.adItem}>
                                    <div className={styles.adImage}>
                                        <img
                                            src={ad.imageUrl}
                                            alt={`Quảng cáo ${index + 1}`}
                                            onError={(e) => {
                                                e.target.src = '/images/default-ad.jpg';
                                            }}
                                        />
                                        {ad.isActive && <div className={styles.activeBadge}>Đang hoạt động</div>}
                                    </div>

                                    <div className={styles.adInfo}>
                                        <div className={styles.adOrder}>
                                            <span>Thứ tự: {index + 1}</span>
                                            <div className={styles.orderControls}>
                                                {index > 0 && (
                                                    <button
                                                        className={styles.orderButton}
                                                        onClick={() => handleReorder(index, index - 1)}
                                                    >
                                                        ↑
                                                    </button>
                                                )}
                                                {index < ads.length - 1 && (
                                                    <button
                                                        className={styles.orderButton}
                                                        onClick={() => handleReorder(index, index + 1)}
                                                    >
                                                        ↓
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className={styles.adStatus}>
                                            Trạng thái: {ad.isActive ? 'Hoạt động' : 'Tạm dừng'}
                                        </div>
                                        <div className={styles.adDate}>
                                            Tạo: {new Date(ad.createdAt).toLocaleDateString('vi-VN')}
                                        </div>
                                    </div>

                                    <div className={styles.adActions}>
                                        <button
                                            className={`${styles.actionBtn} ${ad.isActive ? styles.activeBtn : styles.inactiveBtn}`}
                                            onClick={() => handleToggleActive(ad._id, ad.isActive)}
                                        >
                                            {ad.isActive ? 'Tạm dừng' : 'Kích hoạt'}
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.editBtn}`}
                                            onClick={() => handleEdit(ad)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Sửa
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                            onClick={() => handleDelete(ad._id)}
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

export default AdminMobileAdsModal;
