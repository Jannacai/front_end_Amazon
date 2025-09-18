import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, body, headers } = req;

        console.log('🔍 API Proxy - Collect voucher:', { method, body, authHeader: headers.authorization });

        if (method !== 'POST') {
            return res.status(405).json({ message: 'Method not allowed' });
        }

        if (!headers.authorization) {
            return res.status(401).json({ message: 'Không có token authorization' });
        }

        // Gọi API backend để thu thập voucher
        const response = await axios({
            method: 'POST',
            url: `${BACKEND_URL}/api/user-vouchers/collect`,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': headers.authorization
            },
            data: body
        });

        console.log('✅ Backend response:', response.data);

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('❌ User Voucher Collect API proxy error:', error);
        console.error('❌ Error response:', error.response?.data);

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
