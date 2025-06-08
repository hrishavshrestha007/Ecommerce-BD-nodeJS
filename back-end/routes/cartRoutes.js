const express = require('express'); // Importing express to create a router
const router = express.Router(); // Importing the necessary modules and services
const ValidationUtils = require('../utils/inputValidation'); // Importing the validation utility for input validation

const { isAuth } = require('../middleware/auth'); // Importing the authentication middleware to protect routes

const db = require('../config/db'); // Importing the database models
const CartService = require('../services/cartServices');//  Importing the cart service for business logic
const cartService = new CartService(db); // Initializing the cart service with the database models

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Get the cart for the authenticated user
 *     description: Retrieve the cart details for the currently authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved the cart.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   description: The cart details.
 *                   example:
 *                     items: 
 *                       - productId: 123
 *                         quantity: 2
 *                     totalPrice: 49.99
 *       401:
 *         description: Unauthorized access (user not authenticated).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Unauthorized: User not found in token
 *       404:
 *         description: Cart not found for the user.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 404
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Cart not found for the user
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 500
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Internal server error
 *                     error:
 *                       type: string
 *                       example: Detailed error message (only in development mode).
 */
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

/**
 * @swagger
 * /cart:
 *   post:
 *     summary: Add an item to the cart
 *     description: Add a product to the authenticated user's cart with the specified quantity.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: integer
 *                 description: The ID of the product to add to the cart.
 *                 example: 123
 *               quantity:
 *                 type: integer
 *                 description: The quantity of the product to add.
 *                 example: 2
 *     responses:
 *       200:
 *         description: Successfully added the item to the cart.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Item added to cart successfully.
 *       400:
 *         description: Invalid input (e.g., non-numeric productId or quantity).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid input: productId and quantity must be numeric
 *       401:
 *         description: Unauthorized access (user not authenticated).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Unauthorized: User not found in token
 *       500:
 *         description: Internal server error or failure to add the item.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 500
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Internal server error
 *                     error:
 *                       type: string
 *                       example: Detailed error message (only in development mode).
 */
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

/**
 * @swagger
 * /cart/checkout/now:
 *   post:
 *     summary: Checkout the user's cart
 *     description: Process the checkout for the authenticated user's cart.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully checked out the cart.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Checkout successful
 *                     order:
 *                       type: object
 *                       description: Details of the processed order.
 *                       example:
 *                         orderId: 456
 *                         totalAmount: 99.99
 *                         items:
 *                           - productId: 123
 *                             quantity: 2
 *                             price: 49.99
 *       400:
 *         description: Checkout failed due to invalid cart or other issues.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 400
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Checkout failed: Cart is empty
 *       401:
 *         description: Unauthorized access (user not authenticated).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Unauthorized: User not found in token
 *       500:
 *         description: Internal server error during checkout.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 500
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Internal server error
 *                     error:
 *                       type: string
 *                       example: Detailed error message (only in development mode).
 */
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