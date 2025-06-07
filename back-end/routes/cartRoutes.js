const express = require('express'); // Importing express to create a router
const router = express.Router(); // Importing the necessary modules and services
const ValidationUtils = require('../utils/inputValidation'); // Importing the validation utility for input validation

const { isAuth } = require('../middleware/auth'); // Importing the authentication middleware to protect routes

const db = require('../config/db'); // Importing the database models
const CartService = require('../services/cartServices');//  Importing the cart service for business logic
const cartService = new CartService(db); // Initializing the cart service with the database models

router.get('/', isAuth, async (req, res) => { // Middleware to check if the user is authenticated
    try {
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: User not found in token' });
        }

        const result = await cartService.getCartByUserId(userId);

        if (!result) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
                data: {
                    message: 'Cart not found for the user'
                }
            });
        }

        // Standardize response format
        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data || result // Handle both formats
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
// Route to add an item to the cart
router.post('/', isAuth, async (req, res) => { // Middleware to check if the user is authenticated by isAuth
    try {
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: User not found in token' });
        }

        const { productId, quantity } = req.body;

        if (!ValidationUtils.isNumeric(productId) || !ValidationUtils.isNumeric(quantity)) {
            return res.status(400).json({ error: 'Invalid input: productId and quantity must be numeric' });
        }

        const result = await cartService.addItemToCart(userId, productId, quantity);

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: {
                    message: result.message
                }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: {
                message: result.message
            }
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

// Route to update an item in the cart
router.post('/checkout/now', isAuth, async (req, res) => { // Middleware to check if the user is authenticated
    try {
        const userId = req.user; // Assuming user authentication middleware sets req.user

        // Delegate the checkout process to the cartService
        const result = await cartService.checkoutCart(userId);

        if (!result.success) {
            const statusCode = result.statuscode || 400; // Use 400 or a code returned by the service
            return res.status(statusCode).json({
                status: 'error',
                statuscode: statusCode,
                data: {
                    message: result.message
                }
            });
        }
        
        // Standardize response format
        res.status(200).json({
            status: 'success',
            statuscode: 200,
            data: {
                message: 'Checkout successful',
                order: result.order
            }
        });
    } catch (error) {
        console.error('Checkout route error:', error);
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