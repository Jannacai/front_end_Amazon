import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export default async function handler(req, res) {
    try {
        const { method, headers, body, query } = req;
        const { id } = req.query;

        // Validation method
        const allowedMethods = ['GET', 'PUT', 'DELETE', 'PATCH'];
        if (!allowedMethods.includes(method)) {
            return res.status(405).json({
                message: 'Method không được hỗ trợ',
                error: `Method ${method} not allowed`
            });
        }

        // Validation ID
        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                message: 'ID voucher không hợp lệ',
                error: 'Invalid voucher ID format'
            });
        }

        console.log('🔍 Voucher API proxy request:', {
            method,
            id,
            hasBody: !!body,
            bodyKeys: body ? Object.keys(body) : [],
            hasAuth: !!headers.authorization
        });

        // Lấy token từ Authorization header
        const authHeader = headers.authorization;

        // Xác định endpoint dựa trên method và context
        let endpoint = `${BACKEND_URL}/api/vouchers/${id}`;

        // Nếu là PATCH status
        if (method === 'PATCH' && body?.status !== undefined) {
            endpoint = `${BACKEND_URL}/api/vouchers/${id}/status`;
        }

        console.log('🔍 Backend endpoint:', endpoint);

        // Gọi API backend
        const response = await axios({
            method: method.toLowerCase(),
            url: endpoint,
            headers: {
                'Content-Type': 'application/json',
                ...(authHeader && { 'Authorization': authHeader })
            },
            // Chỉ gửi data cho POST, PUT, PATCH, không gửi cho DELETE
            data: ['POST', 'PUT', 'PATCH'].includes(method) ? body : undefined,
            params: method === 'GET' ? query : undefined
        });

        // Trả về response từ backend
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('❌ Voucher API proxy error:', error);

        if (error.response) {
            // Backend trả về lỗi
            console.error('❌ Backend error response:', {
                status: error.response.status,
                data: error.response.data
            });
            res.status(error.response.status).json(error.response.data);
        } else if (error.request) {
            // Không thể kết nối đến backend
            console.error('❌ Backend connection failed');
            res.status(503).json({
                message: 'Không thể kết nối đến server',
                error: 'Backend connection failed'
            });
        } else {
            // Lỗi khác
            console.error('❌ Other error:', error.message);
            res.status(500).json({
                message: 'Lỗi server',
                error: error.message
            });
        }
    }
}
