const express = require('express');
const router = express.Router();
const db = require('../models');
const OrderService = require('../services/orderServices');    
const orderService = new OrderService(db);
const { isAuth } = require('../middleware/auth');


router.get('/orders', isAuth, async (req, res) => {
    try {
        const userId = req.user.id; // Assuming `req.user` contains the authenticated user's details
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: User not found in token' });
        }

        const orders = await orderService.getOrdersByUserId(userId);

        if (!orders || orders.length === 0) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
                data: {
                    message: 'No orders found for the user'
                }
            });
        }

        // Standardize response format
        res.json({
            status: 'success',
            statuscode: 200,
            data: orders
        });

    } catch (error) {
        console.error('Route handler error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: {
                message: 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && {
                    error: error.message
                })
            }
        });
    }
});

module.exports = router;