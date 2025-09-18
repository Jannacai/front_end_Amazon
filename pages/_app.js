import '../styles/globals.css';
import '../styles/reset.css';
import Image from 'next/image';
import Header from '../component/header/header';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext, CartContext, OrderContext } from '../contexts';

function MyApp({ Component, pageProps }) {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Cart state
    const [cart, setCart] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);
    const [cartItemCount, setCartItemCount] = useState(0);

    // Order state
    const [orders, setOrders] = useState([]);
    const [currentOrder, setCurrentOrder] = useState(null);

    // Hàm logout
    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
        setIsAuthenticated(false);
        // Clear cart and orders when logout
        setCart(null);
        setCartItems([]);
        setCartTotal(0);
        setCartItemCount(0);
        setOrders([]);
        setCurrentOrder(null);
    };

    // Hàm cập nhật trạng thái xác thực
    const updateAuth = (newUser, newIsAuthenticated) => {
        console.log('_app - updateAuth called with:', { newUser, newIsAuthenticated });
        setUser(newUser);
        setIsAuthenticated(newIsAuthenticated);
        console.log('_app - State updated:', { user: newUser, isAuthenticated: newIsAuthenticated });
    };

    // Hàm refresh access token
    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                throw new Error('No refresh token');
            }

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await axios.post(`${apiUrl}/api/auth/refresh-token`, {
                refreshToken
            });

            localStorage.setItem('accessToken', response.data.accessToken);
            return response.data.accessToken;
        } catch (error) {
            console.error('Failed to refresh token:', error);
            logout();
            throw error;
        }
    };

    // Hàm lấy giỏ hàng
    const fetchCart = async () => {
        if (!isAuthenticated) return;

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.get(`${apiUrl}/api/cart`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.data.success) {
                const cartData = response.data.data;
                setCart(cartData);
                setCartItems(cartData.items || []);
                setCartTotal(cartData.total || 0);
                setCartItemCount(cartData.totalItems || 0);
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    // Hàm thêm sản phẩm vào giỏ hàng
    const addToCart = async (productId, productModel, quantity, flashSalePrice = null, flashSaleDiscount = null) => {
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng');
            return false;
        }

        try {
            const requestData = {
                productId,
                productModel,
                quantity
            };

            // Thêm thông tin flash sale nếu có
            if (flashSalePrice !== null) {
                requestData.flashSalePrice = flashSalePrice;
            }
            if (flashSaleDiscount !== null) {
                requestData.flashSaleDiscount = flashSaleDiscount;
            }

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.post(`${apiUrl}/api/cart/add`, requestData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchCart(); // Refresh cart
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert(error.response?.data?.message || 'Lỗi khi thêm vào giỏ hàng');
            return false;
        }
    };

    // Hàm cập nhật số lượng sản phẩm
    const updateCartItem = async (productId, productModel, quantity) => {
        try {
            console.log('🔍 UpdateCartItem - Dữ liệu gửi đi:', { productId, productModel, quantity });

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.put(`${apiUrl}/api/cart/update`, {
                productId,
                productModel,
                quantity
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error updating cart item:', error);
            console.error('Error response:', error.response?.data);
            alert(error.response?.data?.message || 'Lỗi khi cập nhật giỏ hàng');
            return false;
        }
    };

    // Hàm xóa sản phẩm khỏi giỏ hàng
    const removeFromCart = async (productId, productModel) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.delete(`${apiUrl}/api/cart/remove`, {
                data: { productId, productModel },
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error removing from cart:', error);
            alert(error.response?.data?.message || 'Lỗi khi xóa sản phẩm');
            return false;
        }
    };

    // Hàm xóa toàn bộ giỏ hàng
    const clearCart = async () => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.delete(`${apiUrl}/api/cart/clear`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error clearing cart:', error);
            alert(error.response?.data?.message || 'Lỗi khi xóa giỏ hàng');
            return false;
        }
    };

    // Hàm lấy danh sách đơn hàng
    const fetchOrders = async () => {
        if (!isAuthenticated) return;

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.get(`${apiUrl}/api/orders/my-orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.data.success) {
                setOrders(response.data.data.orders || []);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    // Hàm tạo đơn hàng
    const createOrder = async (orderData) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.post(`${apiUrl}/api/orders`, orderData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchOrders(); // Refresh orders
                await fetchCart(); // Refresh cart (should be empty after order)
                return response.data.data;
            }
            return null;
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    };

    // Hàm hủy đơn hàng
    const cancelOrder = async (orderId, reason) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const token = localStorage.getItem('accessToken');

            const response = await axios.put(`${apiUrl}/api/orders/${orderId}/cancel`, {
                reason
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                await fetchOrders();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error cancelling order:', error);
            throw error;
        }
    };

    // Kiểm tra token khi ứng dụng khởi động
    useEffect(() => {
        const checkAuth = async () => {
            const accessToken = localStorage.getItem('accessToken');
            if (!accessToken) {
                setIsLoading(false);
                return;
            }

            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                const response = await axios.get(`${apiUrl}/api/auth/me`, {
                    headers: { Authorization: `Bearer ${accessToken}` },
                });

                setUser(response.data.user);
                setIsAuthenticated(true);
            } catch (error) {
                if (error.response?.status === 403) {
                    // Token expired, try to refresh
                    try {
                        const newAccessToken = await refreshAccessToken();
                        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                        const response = await axios.get(`${apiUrl}/api/auth/me`, {
                            headers: { Authorization: `Bearer ${newAccessToken}` },
                        });

                        setUser(response.data.user);
                        setIsAuthenticated(true);
                    } catch (refreshError) {
                        console.error('Failed to refresh token:', refreshError);
                        logout();
                    }
                } else {
                    console.error('Error fetching user data:', error.response?.data?.message || error.message);
                    logout();
                }
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Fetch cart and orders when user is authenticated
    useEffect(() => {
        if (isAuthenticated) {
            fetchCart();
            fetchOrders();
        }
    }, [isAuthenticated]);

    // Axios interceptor để tự động refresh token
    useEffect(() => {
        const requestInterceptor = axios.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('accessToken');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        const responseInterceptor = axios.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                if (error.response?.status === 403 && !originalRequest._retry) {
                    originalRequest._retry = true;

                    try {
                        const newAccessToken = await refreshAccessToken();
                        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        return axios(originalRequest);
                    } catch (refreshError) {
                        logout();
                        return Promise.reject(refreshError);
                    }
                }

                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.request.eject(requestInterceptor);
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, []);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <AuthContext.Provider value={{ user, setUser, isAuthenticated, logout, updateAuth, isLoading }}>
            <CartContext.Provider value={{
                cart,
                cartItems,
                cartTotal,
                cartItemCount,
                addToCart,
                updateCartItem,
                removeFromCart,
                clearCart,
                fetchCart
            }}>
                <OrderContext.Provider value={{
                    orders,
                    currentOrder,
                    setCurrentOrder,
                    fetchOrders,
                    createOrder,
                    cancelOrder
                }}>
                    <Header />
                    <Component {...pageProps} />
                </OrderContext.Provider>
            </CartContext.Provider>
        </AuthContext.Provider>
    );
}

export default MyApp;