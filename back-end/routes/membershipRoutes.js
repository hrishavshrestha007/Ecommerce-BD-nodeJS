const express = require('express');
const router = express.Router();

const MembershipService = require('../services/membershipServices');
const db = require('../models');

const membershipService = new MembershipService(db);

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