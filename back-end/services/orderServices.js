const { Order, OrderItem, Product, User } = require('../models');
//const { NotFoundError, ForbiddenError } = require('../errors');

class OrderService {
    constructor(db) {
        this.db = db;
    }
  // Get all orders for a user
  async getUserOrders(userId) {
    if (!userId) {
        throw new Error('Invalid userId');
      }
      return await Order.findAll({
        where: { userId },
        include: [
          {
            association: 'OrderItems',
            include: [{ model: Product, as: 'Product' }]
          },
          { association: 'Membership' }
        ],
        order: [['createdAt', 'DESC']]
      });
    }


  // get all orders (admin only)
  async getAllOrders() {
    try {
      const orders = await Order.findAll({
        include: [
          {
            association: 'OrderItems',
            include: [{ model: Product, as: 'Product' }]
          },
          { association: 'Membership' }
        ],
        order: [['createdAt', 'DESC']]
      });
      return orders;
    } catch (error) {
      console.error('Error fetching all orders:', error);
      throw new Error('An error occurred while fetching orders');
    }
  }
  
  // Get single order by orderNumber (user must own it)
  async getOrderByNumber(orderNumber) {
    if (!orderNumber) {
      throw new Error('Invalid input: orderNumber is required');
    }
  
    try {
      const order = await Order.findOne({
        where: { orderNumber },
        attributes: ['id', 'orderNumber'],
        include: [
          {
            association: 'OrderItems',
            include: [{ model: Product, as: 'Product' }]
          },
          { association: 'Membership' }
        ]
      });
  
      if (!order) {
        throw new Error(`Order with number ${orderNumber} not found`);
      }
  
      return order;
    } catch (error) {
      console.error('Error fetching order:', error.message);
      throw new Error('An error occurred while fetching the order');
    }
  }


  // Update order status (admin only)
  async updateOrderStatus(orderNumber, newStatus) {
    const validStatuses = ['In Progress', 'Ordered', 'Completed'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error('Invalid status');
    }
  
    try {
      const [updatedCount] = await Order.update(
        { status: newStatus },
        { where: { orderNumber } }
      );
  
      if (updatedCount === 0) {
        throw new Error('Order not found');
      }
  
      return await Order.findOne({
        where: { orderNumber },
        include: [
          {
            association: 'OrderItems',
            include: [{ model: Product, as: 'Product' }]
          },
          { association: 'Membership' }
        ]
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  // Delete an order by ID
async deleteOrder(orderId) {
  if (!orderId) {
      throw new Error('Invalid orderId');
  }

  // Find the order by ID
  const order = await Order.findByPk(orderId);
  if (!order) {
      throw new Error('Order not found');
  }

  try {
      // Delete the order
      await order.destroy();
      return { success: true, message: 'Order deleted successfully' };
  } catch (error) {
      throw new Error('An error occurred while deleting the order');
  }
}

}

module.exports = new OrderService();