import { createContext, useContext } from 'react';

// Tạo AuthContext
export const AuthContext = createContext();

// Tạo CartContext
export const CartContext = createContext();

// Tạo OrderContext
export const OrderContext = createContext();

// Tạo custom hook useAuth
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthContext.Provider');
    }
    return context;
};

// Tạo custom hook useCart
export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartContext.Provider');
    }
    return context;
};

// Tạo custom hook useOrder
export const useOrder = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrder must be used within an OrderContext.Provider');
    }
    return context;
};
