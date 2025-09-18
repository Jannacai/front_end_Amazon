import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, headers } = req;

        if (method !== 'GET') {
            return res.status(405).json({ message: 'Method not allowed' });
        }

        // Kiểm tra authorization header
        if (!headers.authorization) {
            return res.status(401).json({ message: 'Không có token authorization' });
        }

        console.log('🔍 API Proxy - My Vouchers:', { 
            method, 
            authHeader: headers.authorization,
            backendUrl: `${BACKEND_URL}/api/user-vouchers/my-vouchers`
        });

        // Gọi API backend để lấy voucher của user
        const response = await axios({
            method: 'GET',
            url: `${BACKEND_URL}/api/user-vouchers/my-vouchers`,
            headers: {
                'Authorization': headers.authorization
            }
        });

        console.log('✅ Backend response:', response.data);

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('User Voucher My Vouchers API proxy error:', error);

        if (error.response) {
            // Backend trả về lỗi
            res.status(error.response.status).json(error.response.data);
        } else if (error.request) {
            // Không thể kết nối đến backend
            res.status(503).json({
                message: 'Không thể kết nối đến server',
                error: 'Backend connection failed'
            });
        } else {
            // Lỗi khác
            res.status(500).json({
                message: 'Lỗi server',
                error: error.message
            });
        }
    }
}
