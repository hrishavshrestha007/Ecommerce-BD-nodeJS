const { generateOrderNumber } = require('../utils/orderUtils'); 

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

     // Check if the product exists and has enough stock
    const productStockSql = "SELECT quantity FROM Products WHERE id = ?";
    const [productStockResult] = await this.db.query(productStockSql, [productId]);

    if (productStockResult.length === 0) {
        return {
            success: false,
            message: "Product not found",
        };
    }

    const availableStock = productStockResult[0].quantity;

    if (quantity > availableStock) {
        return {
            success: false,
            message: `Insufficient stock. Only ${availableStock} items available.`,
        };
    }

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

    async checkoutCart(userId) {
        try {
          await this.db.query('START TRANSACTION');
    
          // Get cart items
          const [cartItems] = await this.db.query(
            `SELECT CI.id, CI.quantity, P.unitPrice 
             FROM CartItems CI 
             JOIN Carts C ON C.id = CI.cartId 
             JOIN Products P ON P.id = CI.productId 
             WHERE C.userId = ?`, 
            [userId]
          );
    
          if (cartItems.length === 0) {
            await this.db.query('ROLLBACK');
            return { success: false, message: 'Cart is empty' };
          }
    
          // Calculate total
          const totalAmount = cartItems.reduce(
            (sum, item) => sum + (item.quantity * item.unitPrice), 
            0
          );
    
          // Generate unique order number
          let orderNumber;
          let isUnique = false;
          let attempts = 0;
          
          // Ensure uniqueness with retry logic
          while (!isUnique && attempts < 5) {
            orderNumber = generateOrderNumber();
            const [existing] = await this.db.query(
              'SELECT id FROM Orders WHERE orderNumber = ?',
              [orderNumber]
            );
            if (existing.length === 0) {
              isUnique = true;
            }
            attempts++;
          }
    
          if (!isUnique) {
            await this.db.query('ROLLBACK');
            return { 
              success: false, 
              message: 'Failed to generate unique order number' 
            };
          }
    
          // Create order
          const [orderResult] = await this.db.query(
            `INSERT INTO Orders 
             (userId, total, status, orderNumber, createdAt, updatedAt) 
             VALUES (?, ?, 'Ordered', ?, now(), now())`,
            [userId, totalAmount, orderNumber]
          );
          
          const orderId = orderResult.insertId;
    
          // Create order items and clear cart (existing code)
          // ... rest of your checkout logic ...
    
          await this.db.query('COMMIT');
          
          return {
            success: true,
            message: 'Checkout successful',
            orderId,
            orderNumber
          };
    
        } catch (error) {
          await this.db.query('ROLLBACK');
          console.error('Checkout Error:', error);
          return {
            success: false,
            message: 'Checkout failed',
            error: error.message
          };
        }
      }
    }

module.exports = CartService;