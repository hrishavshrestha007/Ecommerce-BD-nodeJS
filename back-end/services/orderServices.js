class OrderService {
    constructor(db) {
        this.db = db;
    }

    async getOrdersByUserId(userId) {
        const sql = "SELECT O.id, O.totalAmount, O.status, O.createdAt, P.name AS productName, P.unitPrice, OI.quantity " +
                    "FROM Orders O " +
                    "LEFT JOIN OrderItems OI ON O.id = OI.orderId " +
                    "LEFT JOIN Products P ON OI.productId = P.id " +
                    "WHERE O.userId = ?";

        try {
            const [results] = await this.db.query(sql, [userId]);
            return {
                success: true,
                data: results
            };
        } catch (error) {
            console.error('OrderService Error:', error);
            return {
                success: false,
                message: 'Failed to fetch orders'
            };
        }
    }
}

module.exports = OrderService;