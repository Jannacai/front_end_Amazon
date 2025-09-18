

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();

        // Thời gian chuẩn bị đơn hàng (phút)
        const PREP_TIME = 30;

        // Thời gian giao hàng dự kiến (phút) - tùy theo khoảng cách
        const DELIVERY_TIME = 45;

        // Tính thời gian sớm nhất có thể giao
        const earliestDelivery = new Date(now.getTime() + (PREP_TIME + DELIVERY_TIME) * 60000);

        // Nếu thời gian sớm nhất là sau 22:00, giao ngày mai
        if (earliestDelivery.getHours() >= 22) {
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(9, 0, 0, 0); // Bắt đầu từ 9:00 sáng

            return res.json({
                success: true,
                deliveryTimes: {
                    priority: {
                        time: '10:00',
                        date: tomorrow,
                        fee: 15000,
                        label: 'Ưu tiên (Giao sớm)',
                        description: 'Giao trong vòng 1 giờ'
                    },
                    standard: {
                        time: '14:00',
                        date: tomorrow,
                        fee: 0,
                        label: 'Tiêu chuẩn',
                        description: 'Giao trong vòng 4-5 giờ'
                    },
                    economy: {
                        time: '18:00',
                        date: tomorrow,
                        fee: -10000,
                        label: 'Tiết kiệm',
                        description: 'Giao trong vòng 8-9 giờ'
                    }
                },
                isNextDay: true,
                reason: 'Thời gian hiện tại quá muộn để giao hàng hôm nay'
            });
        }

        // Nếu thời gian hiện tại trước 8:00, giao từ 9:00
        if (currentHour < 8) {
            const today = new Date(now);
            today.setHours(9, 0, 0, 0);

            return res.json({
                success: true,
                deliveryTimes: {
                    priority: {
                        time: '10:00',
                        date: today,
                        fee: 15000,
                        label: 'Ưu tiên (Giao sớm)',
                        description: 'Giao trong vòng 1 giờ'
                    },
                    standard: {
                        time: '14:00',
                        date: today,
                        fee: 0,
                        label: 'Tiêu chuẩn',
                        description: 'Giao trong vòng 4-5 giờ'
                    },
                    economy: {
                        time: '18:00',
                        date: today,
                        fee: -10000,
                        label: 'Tiết kiệm',
                        description: 'Giao trong vòng 8-9 giờ'
                    }
                },
                isNextDay: false,
                reason: 'Cửa hàng chưa mở cửa'
            });
        }

        // Nếu thời gian hiện tại sau 20:00, giao ngày mai
        if (currentHour >= 20) {
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(9, 0, 0, 0);

            return res.json({
                success: true,
                deliveryTimes: {
                    priority: {
                        time: '10:00',
                        date: tomorrow,
                        fee: 15000,
                        label: 'Ưu tiên (Giao sớm)',
                        description: 'Giao trong vòng 1 giờ'
                    },
                    standard: {
                        time: '14:00',
                        date: tomorrow,
                        fee: 0,
                        label: 'Tiêu chuẩn',
                        description: 'Giao trong vòng 4-5 giờ'
                    },
                    economy: {
                        time: '18:00',
                        date: tomorrow,
                        fee: -10000,
                        label: 'Tiết kiệm',
                        description: 'Giao trong vòng 8-9 giờ'
                    }
                },
                isNextDay: true,
                reason: 'Cửa hàng đã đóng cửa'
            });
        }

        // Tính thời gian giao hàng thực tế dựa trên thời gian hiện tại
        const calculateDeliveryTime = (hoursFromNow) => {
            const deliveryTime = new Date(now.getTime() + hoursFromNow * 60 * 60000);
            const hours = deliveryTime.getHours();
            const minutes = deliveryTime.getMinutes();
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        };

        // Giao hàng hôm nay
        return res.json({
            success: true,
            deliveryTimes: {
                priority: {
                    time: calculateDeliveryTime(2), // Giao sau 2 giờ
                    date: now,
                    fee: 15000,
                    label: 'Ưu tiên (Giao sớm)',
                    description: 'Giao trong vòng 2 giờ'
                },
                standard: {
                    time: calculateDeliveryTime(4), // Giao sau 4 giờ
                    date: now,
                    fee: 0,
                    label: 'Tiêu chuẩn',
                    description: 'Giao trong vòng 4 giờ'
                },
                economy: {
                    time: calculateDeliveryTime(6), // Giao sau 6 giờ
                    date: now,
                    fee: -10000,
                    label: 'Tiết kiệm',
                    description: 'Giao trong vòng 6 giờ'
                }
            },
            isNextDay: false,
            reason: 'Giao hàng hôm nay',
            currentTime: `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`
        });
    } catch (error) {
        console.error('Delivery Times API error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thông tin thời gian giao hàng',
            error: error.message
        });
    }
}
