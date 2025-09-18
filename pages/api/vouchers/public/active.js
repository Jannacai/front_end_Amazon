import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, query } = req;

        if (method !== 'GET') {
            return res.status(405).json({ message: 'Method not allowed' });
        }

        // Gọi API backend để lấy danh sách voucher đang hoạt động
        const response = await axios({
            method: 'GET',
            url: `${BACKEND_URL}/api/vouchers/public/active`,
            headers: {
                'Content-Type': 'application/json'
            },
            params: query
        });

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('Vouchers Public Active API proxy error:', error);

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
