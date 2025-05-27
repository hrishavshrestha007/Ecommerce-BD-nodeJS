const express = require('express');
const router = express.Router();
const orderService = require('../services/orderServices');
const { isAuth, isAdmin } = require('../middleware/auth');
const cartService = require('../services/cartServices');

// Get all orders for the authenticated user
router.get('/', isAuth, async (req, res, next) => {
    try {
        const userId = req.user;
        if (!userId) {
          return res.status(400).json({ error: 'User ID is required' });
        }
        const orders = await orderService.getUserOrders(userId); 
        res.json(orders);
      } catch (error) {
        console.error('Error fetching user orders:', error);
        res.status(500).json({ error: 'Internal Server Error' });
      }
    });

// Get specific order by orderNumber
router.get('/:orderNumber', isAuth, async (req, res, next) => {
    try {
        const { orderNumber } = req.params;
        const userId = req.user;
    
        if (!orderNumber || !userId) {
          return res.status(400).json({ error: 'Missing orderNumber or userId' });
        }
    
        const order = await orderService.getOrderByNumber(orderNumber, userId);
        res.status(200).json(order);
      } catch (error) {
        console.error('Error in getOrderByNumber route:', error.message);
        res.status(500).json({ error: error.message });
      }
    });


// Update order status (admin only)
router.patch('/:orderNumber/status', isAuth, isAdmin, async (req, res) => {
    try {
      const order = await orderService.updateOrderStatus(
        req.params.orderNumber,
        req.body.status,
        req.user.id
      );
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

module.exports = router;