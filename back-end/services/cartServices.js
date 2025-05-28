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
          // Get the cart ID for the user
          const cartSql = "SELECT id FROM Carts WHERE userId = ?";
          const [cartResult] = await this.db.query(cartSql, [userId]);
  
          if (cartResult.length === 0) {
              return {
                  success: false,
                  message: "No cart found for this user"
              };
          }
  
          const cartId = cartResult[0].id;
  
          // Check if there are items in the cart
          const itemsSql = `
              SELECT CI.id, CI.quantity, CI.productId, P.unitPrice 
              FROM CartItems CI 
              LEFT JOIN Products P ON P.id = CI.productId 
              WHERE CI.cartId = ?`;
          const [itemsResult] = await this.db.query(itemsSql, [cartId]);
  
          if (itemsResult.length === 0) {
              return {
                  success: false,
                  message: "Cart is empty"
              };
          }
  
          // Calculate total price
          let totalPrice = 0;
          for (const item of itemsResult) {
              totalPrice += item.quantity * item.unitPrice;
          }
  
          // Check user's previous orders for discount eligibility
          const oldOrdersSql = `
              SELECT OI.quantity 
              FROM OrderItems OI 
              LEFT JOIN Orders O ON O.id = OI.orderId 
              WHERE O.userId = ?`;
          const [oldOrdersResult] = await this.db.query(oldOrdersSql, [userId]);
          let totalOldQuantity = oldOrdersResult.reduce((sum, row) => sum + (row.quantity || 0), 0);
  
          // Add current cart items to the total old quantity
          for (const item of itemsResult) {
              totalOldQuantity += item.quantity;
          }
  
          // Get user's membership details
          const membershipSql = "SELECT membershipId FROM Users WHERE id = ?";
          const [membershipResult] = await this.db.query(membershipSql, [userId]);
          const membershipId = membershipResult.length > 0 ? membershipResult[0].membershipId : null;
  
          // Get discount percentage based on membership
          const discountPercentageSql = "SELECT discountPercent FROM Memberships WHERE id = ?";
          const [discountPercentageResult] = await this.db.query(discountPercentageSql, [membershipId]);
          const discountPercentFromMembership = discountPercentageResult.length > 0 ? discountPercentageResult[0].discountPercent : 0;
  
          // Determine discount based on total items
          let discountIdentifier = 0;
          if (totalOldQuantity < 15) {
              discountIdentifier = 0;
          } else if (totalOldQuantity < 30) {
              discountIdentifier = 15;
          } else {
              discountIdentifier = 30;
          }
  
          const discountPercentSql = "SELECT discountPercent FROM Memberships WHERE minItems = ?";
          const [discountPercentResult] = await this.db.query(discountPercentSql, [discountIdentifier]);
          const discountPercent = discountPercentResult.length > 0 ? discountPercentResult[0].discountPercent : 0;
  
          // Calculate total with discount
          const totalWithDiscount = totalPrice - (totalPrice * discountPercent / 100);
  
          // Create a new order
          const orderSql = `
              INSERT INTO Orders (orderNumber, status, total, userId, membershipId, createdAt, updatedAt) 
              VALUES (?, 'In Progress', ?, ?, ?, NOW(), NOW())`;
          const orderNumber = generateOrderNumber();
          const [orderResult] = await this.db.query(orderSql, [
              orderNumber,
              totalWithDiscount,
              userId,
              membershipId
          ]);
          const orderId = orderResult.insertId;
  
          // Insert order items
          const orderItemsSql = `
              INSERT INTO OrderItems (orderId, productId, quantity, unitPrice, createdAt, updatedAt) 
              VALUES (?, ?, ?, ?, NOW(), NOW())`;
          for (const item of itemsResult) {
              await this.db.query(orderItemsSql, [
                  orderId,
                  item.productId,
                  item.quantity,
                  item.unitPrice
              ]);
          }
  
          // Update user's membership based on total items
          const getMembershipIdSql = "SELECT id FROM Memberships WHERE minItems = ?";
          const [membershipIdResult] = await this.db.query(getMembershipIdSql, [discountIdentifier]);
          const newMembershipId = membershipIdResult.length > 0 ? membershipIdResult[0].id : null;
          if (newMembershipId !== null) {
              const updateMembershipSql = "UPDATE Users SET membershipId = ? WHERE id = ?";
              await this.db.query(updateMembershipSql, [newMembershipId, userId]);
          }
  
          // Clear the cart
          const clearCartItemsSql = "DELETE FROM CartItems WHERE cartId = ?";
          await this.db.query(clearCartItemsSql, [cartId]);
  
          const clearCartSql = "DELETE FROM Carts WHERE id = ?";
          await this.db.query(clearCartSql, [cartId]);
  
          return {
              success: true,
              message: "Checkout successful",
              totalPrice: totalWithDiscount
          };
      } catch (error) {
          console.error("Checkout Error:", error);
          return {
              success: false,
              message: "Checkout failed"
          };
      }
  }

}

module.exports = CartService;