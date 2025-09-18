import { useState, useEffect, useCallback, useRef } from 'react';
import styles from './AdminMobileSliderModal.module.css';
import { useAuth } from '../../contexts';
import axios from 'axios';

// Cấu hình Axios base URL
const api = axios.create({
    baseURL: 'http://localhost:5000'
});

const AdminMobileSliderModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const fileInputRef = useRef(null);
    const [sliders, setSliders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingSlider, setEditingSlider] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');

    // Lấy danh sách slider
    const fetchSliders = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            // Kiểm tra token
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.get('/api/mobile-slider', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.data && response.data.mobileSliders) {
                setSliders(response.data.mobileSliders);
            } else {
                setSliders([]);
            }
        } catch (err) {
            console.error('❌ Lỗi khi tải slider:', err);
            if (err.response) {
                if (err.response.status === 404) {
                    setError('API endpoint không tồn tại. Vui lòng kiểm tra backend!');
                } else if (err.response.status === 401) {
                    setError('Không có quyền truy cập. Vui lòng đăng nhập lại!');
                } else {
                    setError(`Lỗi server: ${err.response.status} - ${err.response.data.message || 'Không thể tải danh sách slider'}`);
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

            if (editingSlider) {
                // UPDATE
                const formData = new FormData();
                if (selectedFile) {
                    formData.append('images', selectedFile);
                }
                if (title.trim()) {
                    formData.append('title', title.trim());
                }
                if (description.trim()) {
                    formData.append('description', description.trim());
                }
                if (link.trim()) {
                    formData.append('link', link.trim());
                }

                const response = await api.put(`/api/mobile-slider/${editingSlider._id}`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.success) {
                    setSuccess('Cập nhật slider thành công');
                    setEditingSlider(null);
                } else {
                    setError('Lỗi khi cập nhật slider');
                }
            } else {
                // CREATE
                if (!selectedFile) {
                    setError('Vui lòng chọn ảnh để upload');
                    return;
                }

                const formData = new FormData();
                formData.append('images', selectedFile);
                if (title.trim()) {
                    formData.append('title', title.trim());
                }
                if (description.trim()) {
                    formData.append('description', description.trim());
                }
                if (link.trim()) {
                    formData.append('link', link.trim());
                }

                const response = await api.post('/api/mobile-slider', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.success) {
                    setSuccess('Tạo slider thành công');
                    setSelectedFile(null);
                    setShowAddForm(false);
                } else {
                    setError('Lỗi khi tạo slider');
                }
            }

            resetForm();
            fetchSliders();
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

    // Xóa slider
    const handleDelete = async (sliderId) => {
        if (!window.confirm('Bạn có chắc muốn xóa slider này?')) return;

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.delete(`/api/mobile-slider/${sliderId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.success) {
                setSuccess('Xóa slider thành công');
                fetchSliders();
            } else {
                setError('Không thể xóa slider');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể xóa slider');
        } finally {
            setLoading(false);
        }
    };

    // Cập nhật trạng thái
    const handleToggleActive = async (sliderId, currentStatus) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.patch(`/api/mobile-slider/${sliderId}/status`,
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
                fetchSliders();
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
        const newSliders = [...sliders];
        const [movedSlider] = newSliders.splice(fromIndex, 1);
        newSliders.splice(toIndex, 0, movedSlider);

        setSliders(newSliders);

        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Không có token xác thực. Vui lòng đăng nhập lại.');
            }

            const response = await api.patch('/api/mobile-slider/reorder',
                { ads: newSliders.map((slider, index) => ({ id: slider._id, order: index })) },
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

    // Edit slider
    const handleEdit = (slider) => {
        setEditingSlider(slider);
        setSelectedFile(null);
        setTitle(slider.title || '');
        setDescription(slider.description || '');
        setLink(slider.link || '');
        setShowAddForm(true);
        setError('');
        setSuccess('');
    };

    // Reset form
    const resetForm = () => {
        setEditingSlider(null);
        setShowAddForm(false);
        setSelectedFile(null);
        setTitle('');
        setDescription('');
        setLink('');
        setError('');
        setSuccess('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Load sliders khi modal mở
    useEffect(() => {
        if (isOpen) {
            fetchSliders();
        }
    }, [isOpen, fetchSliders]);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2>Quản lý Slider Mobile</h2>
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
                        <h3>{editingSlider ? 'Chỉnh sửa slider' : 'Thêm slider mới'}</h3>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Tiêu đề slider</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Nhập tiêu đề cho slider"
                                    className={styles.textInput}
                                    maxLength={100}
                                />
                                <p className={styles.inputHint}>
                                    Tiêu đề sẽ hiển thị cùng với ảnh (tùy chọn)
                                </p>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Mô tả</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Nhập mô tả cho slider"
                                    className={styles.textareaInput}
                                    maxLength={500}
                                    rows={3}
                                />
                                <p className={styles.inputHint}>
                                    Mô tả sẽ hiển thị dưới tiêu đề (tùy chọn)
                                </p>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Link</label>
                                <input
                                    type="url"
                                    value={link}
                                    onChange={(e) => setLink(e.target.value)}
                                    placeholder="https://example.com"
                                    className={styles.textInput}
                                    maxLength={500}
                                />
                                <p className={styles.inputHint}>
                                    Link sẽ mở khi người dùng click vào slider (tùy chọn)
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
                                    required={!editingSlider}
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
                                    {loading ? 'Đang xử lý...' : (editingSlider ? 'Cập nhật' : 'Thêm mới')}
                                </button>
                                <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Sliders List */}
                <div className={styles.slidersSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Danh sách slider</h3>
                        <button
                            className={styles.addButton}
                            onClick={() => setShowAddForm(true)}
                        >
                            <i className="fas fa-plus"></i>
                            Thêm slider mới
                        </button>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : sliders.length === 0 ? (
                        <div className={styles.emptyState}>
                            <i className="fas fa-images"></i>
                            <p>Chưa có slider nào</p>
                        </div>
                    ) : (
                        <div className={styles.slidersList}>
                            {sliders.map((slider, index) => (
                                <div key={slider._id} className={styles.sliderItem}>
                                    <div className={styles.sliderImage}>
                                        <img
                                            src={slider.imageUrl}
                                            alt={`Slider ${index + 1}`}
                                            onError={(e) => {
                                                e.target.src = '/images/default-slider.jpg';
                                            }}
                                        />
                                        {slider.isActive && <div className={styles.activeBadge}>Đang hoạt động</div>}
                                    </div>

                                    <div className={styles.sliderInfo}>
                                        <div className={styles.sliderOrder}>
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
                                                {index < sliders.length - 1 && (
                                                    <button
                                                        className={styles.orderButton}
                                                        onClick={() => handleReorder(index, index + 1)}
                                                    >
                                                        ↓
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className={styles.sliderStatus}>
                                            Trạng thái: {slider.isActive ? 'Hoạt động' : 'Tạm dừng'}
                                        </div>
                                        <div className={styles.sliderDate}>
                                            Tạo: {new Date(slider.createdAt).toLocaleDateString('vi-VN')}
                                        </div>
                                        {slider.title && (
                                            <div className={styles.sliderTitle}>Tiêu đề: {slider.title}</div>
                                        )}
                                        {slider.description && (
                                            <div className={styles.sliderDescription}>Mô tả: {slider.description}</div>
                                        )}
                                        {slider.link && (
                                            <div className={styles.sliderLink}>Link: {slider.link}</div>
                                        )}
                                    </div>

                                    <div className={styles.sliderActions}>
                                        <button
                                            className={`${styles.actionBtn} ${slider.isActive ? styles.activeBtn : styles.inactiveBtn}`}
                                            onClick={() => handleToggleActive(slider._id, slider.isActive)}
                                        >
                                            {slider.isActive ? 'Tạm dừng' : 'Kích hoạt'}
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.editBtn}`}
                                            onClick={() => handleEdit(slider)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Sửa
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                            onClick={() => handleDelete(slider._id)}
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

export default AdminMobileSliderModal;
