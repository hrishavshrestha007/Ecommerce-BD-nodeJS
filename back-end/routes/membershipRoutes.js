const express = require('express');
const router = express.Router();

const MembershipService = require('../services/membershipServices');
const db = require('../models');

const membershipService = new MembershipService(db);

/**
 * @swagger
 * /memberships:
 *   get:
 *     summary: Retrieve all memberships
 *     description: Fetch a list of all memberships. This route is restricted to admin users only.
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of memberships.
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
 *                         type: integer
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: Premium Membership
 *                       price:
 *                         type: number
 *                         example: 29.99
 *       400:
 *         description: Bad request due to an error in fetching memberships.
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
 *                       example: Failed to fetch memberships.
 *       500:
 *         description: Internal server error while fetching memberships.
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
 *                       example: Server error
 */
// GET /memberships - Admin only
router.get('/', async (req, res) => {
    try {
        const result = await membershipService.getAll();

        if (!result.success) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: result.message }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { message: 'Server error' }
        });
    }
});

/**
 * @swagger
 * /memberships/update/{userId}:
 *   post:
 *     summary: Update user membership
 *     description: Updates the membership of a user. This route is used by the system after order completion.
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: ID of the user whose membership is being updated.
 *         schema:
 *           type: integer
 *           example: 123
 *     responses:
 *       200:
 *         description: Successfully updated the user's membership.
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
 *                     membershipId:
 *                       type: integer
 *                       example: 456
 *                     status:
 *                       type: string
 *                       example: active
 *       400:
 *         description: Bad request due to an error in updating the membership.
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
 *                       example: Failed to update membership.
 *       500:
 *         description: Internal server error while updating the membership.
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
 *                       example: Server error
 */
// POST /memberships/update/:userId - System use (called after order completion)
router.post('/update/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const result = await membershipService.updateUserMembership(userId);

        if (!result.success) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: result.message }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { message: 'Server error' }
        });
    }
});

module.exports = router;