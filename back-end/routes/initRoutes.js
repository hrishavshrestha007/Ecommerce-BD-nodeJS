const express = require('express');
const router = express.Router();
const  initializeDatabase  = require('../utils/initializeDB');


/**
 * @swagger
 * /init:
 *   post:
 *     summary: Initialize the database
 *     description: Initializes the database. This route is disabled in production.
 *     responses:
 *       200:
 *         description: Database initialized successfully.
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
 *                     result:
 *                       type: string
 *                       example: Database initialized successfully.
 *       400:
 *         description: Initialization failed due to a bad request.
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
 *                     result:
 *                       type: string
 *                       example: Initialization failed due to invalid input.
 *       403:
 *         description: Initialization is disabled in production.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: Initialization disabled in production.
 *       500:
 *         description: Internal server error during initialization.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: Initialization failed: Invalid response from initializeDatabase.
 */

// Initialize the database
router.post('/init', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      status: 'error',
      message: 'Initialization disabled in production'
    });
  }

  const result = await initializeDatabase();
  console.log('Initialization result:', result);  

  if (!result || typeof result.success === 'undefined') {
    return res.status(500).json({
      status: 'error',
      message: 'Initialization failed: Invalid response from initializeDatabase'
    });
  }
  
  if (result.success) {
    res.json({
      status: 'success',
      statuscode: 200,
      data: { result: result.message }
    });
  } else {
    res.status(400).json({
      status: 'error',
      statuscode: 400,
      data: { result: result.message }
    });
  }
});

module.exports = router;