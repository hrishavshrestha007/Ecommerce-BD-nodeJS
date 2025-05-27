const { Order, OrderItem, Product, User } = require('../models');
const { generateOrderNumber } = require('../utils/orderUtils');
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
  async updateOrderStatus(orderNumber, newStatus, userId) {
    // First check if order exists
    const order = await Order.findOne({ where: { orderNumber } });
    if (!order) throw new Error('Order not found');
  
    // Verify user is admin (this should be redundant if middleware works)
    const user = await User.findByPk(userId);
    if (user.role !== 'admin' && user.isAdmin !== true) {
      throw new Error('Admin access required');
    }
  
    // Update status
    await order.update({ status: newStatus });
    return order;
  } 
}

module.exports = new OrderService();