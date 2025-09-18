export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        console.log('🔍 API route /api/orders/my-orders được gọi');

        const token = req.headers.authorization?.replace('Bearer ', '');
        console.log('🔑 Token:', token ? 'Có' : 'Không có');

        if (!token) {
            console.log('❌ Không có token xác thực');
            return res.status(401).json({ message: 'Không có token xác thực' });
        }

        // Gọi API backend để lấy danh sách đơn hàng
        const backendUrl = process.env.BACKEND_API_URL || 'http://localhost:5000';
        console.log('🌐 Backend URL:', backendUrl);

        // Sử dụng axios
        const axios = require('axios');
        console.log('📡 Gọi backend API...');

        const response = await axios.get(`${backendUrl}/api/orders/my-orders`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status !== 200) {
            throw new Error(`Backend responded with status: ${response.status}`);
        }

        const data = response.data;
        console.log('✅ Backend response:', data);

        return res.status(200).json(data);
    } catch (error) {
        console.error('❌ Error fetching user orders:', error);
        console.error('❌ Error details:', {
            message: error.message,
            stack: error.stack,
            response: error.response?.data
        });

        return res.status(500).json({
            message: 'Lỗi khi lấy danh sách đơn hàng',
            error: error.message
        });
    }
}
