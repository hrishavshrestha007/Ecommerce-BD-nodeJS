const express = require('express');
const router = express.Router();
const orderService = require('../services/orderServices');
const { isAuth, isAdmin } = require('../middleware/auth');

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all orders for the authenticated user
 *     description: Retrieves a list of all orders placed by the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved the user's orders.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   userId:
 *                     type: integer
 *                     example: 123
 *                   items:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         productId:
 *                           type: integer
 *                           example: 456
 *                         quantity:
 *                           type: integer
 *                           example: 2
 *                   totalPrice:
 *                     type: number
 *                     example: 99.99
 *                   status:
 *                     type: string
 *                     example: completed
 *       400:
 *         description: Bad request due to missing user ID.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: User ID is required
 *       500:
 *         description: Internal server error while fetching orders.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Internal Server Error
 */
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


/**
* @swagger
* /orders:
*   get:
*     summary: Get all orders
*     description: Retrieve all user orders. Only accessible by admins to view and edit order statuses.
*     tags:
*       - Orders
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: query
*         name: status
*         schema:
*           type: string
*         description: Filter orders by status (e.g., pending, completed).
*     responses:
*       200:
*         description: Successfully retrieved all orders.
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
*                   type: array
*                   items:
*                     type: object
*                     properties:
*                       id:
*                         type: string
*                         example: 123
*                       userId:
*                         type: string
*                         example: 456
*                       items:
*                         type: array
*                         items:
*                           type: object
*                           properties:
*                             productId:
*                               type: string
*                               example: 789
*                             quantity:
*                               type: integer
*                               example: 2
*                       status:
*                         type: string
*                         example: pending
*                       totalPrice:
*                         type: number
*                         format: float
*                         example: 99.99
*       403:
*         description: Forbidden. Only admins can access this endpoint.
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
*                   example: 403
*                 data:
*                   type: object
*                   properties:
*                     message:
*                       type: string
*                       example: Access denied. Admins only.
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
*                       example: Internal server error.
*                     error:
*                       type: string
*                       example: Detailed error message (only in development mode).
*/

router.get('/userOrders', isAuth, isAdmin, async (req, res) => {
  try {
    const { status } = req.query; // Optional query parameter to filter by status
    const orders = await orderService.getAllOrders(status);
    res.status(200).json({
      status: 'success',
      statuscode: 200,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      statuscode: 500,
      data: {
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
    });
  }
});

module.exports = router;
/**
 * @swagger
 * /orders/{orderNumber}:
 *   get:
 *     summary: Get a specific order by order number
 *     description: Retrieves the details of a specific order for the authenticated user based on the order number.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         description: The unique order number of the order to retrieve.
 *         schema:
 *           type: string
 *           example: ORD12345
 *     responses:
 *       200:
 *         description: Successfully retrieved the order details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 orderNumber:
 *                   type: string
 *                   example: ORD12345
 *                 userId:
 *                   type: integer
 *                   example: 123
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       productId:
 *                         type: integer
 *                         example: 456
 *                       quantity:
 *                         type: integer
 *                         example: 2
 *                 totalPrice:
 *                   type: number
 *                   example: 99.99
 *                 status:
 *                   type: string
 *                   example: completed
 *       400:
 *         description: Bad request due to missing orderNumber or userId.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Missing orderNumber or userId
 *       500:
 *         description: Internal server error while fetching the order.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Internal Server Error
 */
// Get specific order by orderNumber
router.get('/:orderNumber', isAdmin, async (req, res, next) => {
  try {
    const { orderNumber } = req.params;

    if (!orderNumber) {
      return res.status(400).json({ error: 'Missing orderNumber' });
    }

    const order = await orderService.getOrderByNumber(orderNumber);
    res.status(200).json({
      status: 'success',
      data: { order }
    });
  } catch (error) {
    console.error('Error in getOrderByNumber route:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /orders/{orderNumber}/status:
 *   put:
 *     summary: Update the status of an order (admin only)
 *     description: Allows an admin to update the status of a specific order by its order number.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         description: The unique order number of the order to update.
 *         schema:
 *           type: string
 *           example: ORD12345
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 description: The new status of the order.
 *                 example: shipped
 *     responses:
 *       200:
 *         description: Successfully updated the order status.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 orderNumber:
 *                   type: string
 *                   example: ORD12345
 *                 status:
 *                   type: string
 *                   example: shipped
 *       400:
 *         description: Bad request due to invalid input.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid status value
 *       403:
 *         description: Forbidden - Only admins can access this route.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Access denied
 *       500:
 *         description: Internal server error while updating the order status.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Internal Server Error
 */
// Update order status (admin only)
router.put('/:orderNumber/status', isAdmin, async (req, res) => {
  try {

    console.log('Updating order status:', req.params.orderNumber, req.body.status);

    const order = await orderService.updateOrderStatus(
      req.params.orderNumber,
      req.body.status
    );
    res.status(200).json({
      status: 'success',
      data: { message: 'Order status updated successfully', order }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      statuscode: 500,
      data: { message: error.message }
    });
  }
});

router.delete('/:orderNumber', isAuth, isAdmin, async (req, res) => {
  try {
    const { orderNumber } = req.params;
    const userId = req.user;

    if (!orderNumber || !userId) {
      return res.status(400).json({
        status: 'error',
        statuscode: 400,
        data: { message: 'Missing orderNumber or userId' }
      });
    }

    const deletedOrder = await orderService.deleteOrder(orderNumber, userId);
    if (!deletedOrder) {
      return res.status(404).json({
        status: 'error',
        statuscode: 404,
        data: { message: 'Order not found' }
      });
    }

    res.status(200).json({
      status: 'success',
      statuscode: 200,
      data: { message: 'Order deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting order:', error.message);
    res.status(500).json({
      status: 'error',
      statuscode: 500,
      data: { message: error.message }
    });
  }
});

module.exports = router;