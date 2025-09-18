import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, headers, body, query } = req;
        const { id } = req.query;

        // Lấy token từ Authorization header
        const authHeader = headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ message: 'Không có token xác thực' });
        }

        // Xác định endpoint dựa trên method và action
        let endpoint = `${BACKEND_URL}/api/users/shipping-addresses/${id}`;

        // Nếu là PATCH và có action default
        if (method === 'PATCH' && body?.isDefault !== undefined) {
            endpoint = `${BACKEND_URL}/api/users/shipping-addresses/${id}/default`;
        }

        // Gọi API backend
        const response = await axios({
            method: method.toLowerCase(),
            url: endpoint,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authHeader
            },
            data: method !== 'GET' ? body : undefined,
            params: method === 'GET' ? query : undefined
        });

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('Shipping Address Detail API proxy error:', error);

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
