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

  // Get single order by orderNumber (user must own it)
  async getOrderByNumber(orderNumber, userId) {
    if (!orderNumber || !userId) {
      throw new Error('Invalid input: orderNumber and userId are required');
    }
  
    try {
      console.log(`Fetching order with number: ${orderNumber} for user ID: ${userId}`);
      const order = await Order.findOne({
        where: { orderNumber },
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
  
      if (order.userId !== userId) {
        throw new Error('Unauthorized access to this order');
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

}

module.exports = new OrderService();