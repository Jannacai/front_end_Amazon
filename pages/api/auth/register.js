import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, body } = req;

        if (method !== 'POST') {
            return res.status(405).json({ message: 'Method not allowed' });
        }

        // Gọi API backend để đăng ký
        const response = await axios({
            method: 'POST',
            url: `${BACKEND_URL}/api/auth/register`,
            headers: {
                'Content-Type': 'application/json'
            },
            data: body
        });

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('Auth Register API proxy error:', error);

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
