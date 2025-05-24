class CartService {
    constructor(db) {
        this.db = db;
    }

    async getCartByUserId(userId) {
        const sql = "select P.name, CI.quantity, P.unitPrice from CartItems CI left join Carts C on C.id = CI.cartId left join Products P on P.id = CI.productId where C.userId = ?";

        try {
            const [results] = await this.db.query(sql, [userId]);
            return {
                success: true,
                data: results
            };
        } catch (error) {
            console.error('CartService Error:', error);
            return {
                success: false,
                message: 'Failed to fetch cart items'
            };
        }
    }

    async addItemToCart(userId, productId, quantity) {
        // check if product exists in the cart
        const checkSql = "select CI.id from CartItems CI left join Carts C on C.id = CI.cartId where C.userId = ? and CI.productId = ?";
        const [checkResult] = await this.db.query(checkSql, [userId, productId]);
        if (checkResult.length > 0) {
            // If product already exists, update the quantity
            const updateSql = "UPDATE CartItems SET quantity = quantity + ?, updatedAt = now() WHERE id = ?";
            const [updateResult] = await this.db.query(updateSql, [quantity, checkResult[0].id]);
            return {
                success: true,
                message: "Item quantity updated successfully",
            };
        }


        // If product does not exist, insert a new record
        // check if cart exists, if not create a new cart for the user
        const cartCheckSql = "SELECT id FROM Carts WHERE userId = ?";
        const [cartCheckResult] = await this.db.query(cartCheckSql, [userId]);
        console.log('Cart check result:', cartCheckResult);

        let cartId = null;
        if (cartCheckResult.length === 0) {
            // Create a new cart for the user
            const createCartSql = "INSERT INTO Carts (userId, createdAt, updatedAt) VALUES (?, now(), now())";
            const [createCartResult] = await this.db.query(createCartSql, [userId]);
            console.log('New cart created:', createCartResult);
            // Use the newly created cart ID
            cartId = createCartResult.insertId;
        } else {
            cartId = cartCheckResult[0].id;
        }

        // Insert the new item into the newly created cart
        const insertSql = "INSERT INTO CartItems (cartId, productId, quantity, createdAt, updatedAt) VALUES (?, ?, ?, now(), now())";
        try {
            const [insertResult] = await this.db.query(insertSql, [cartId, productId, quantity]);
            return {
                success: true,
                message: "Item added to cart successfully",
            };
        } catch (error) {
            console.error('CartService Error:', error);
            return {
                success: false,
                message: 'Failed to add item to cart'
            };
        }
    }
}

module.exports = CartService;