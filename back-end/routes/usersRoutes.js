const express = require('express');
const router = express.Router();
const db = require('../models');
const UserService = require('../services/userServices');
const userService = new UserService(db);
const jwt = require('jsonwebtoken');



router.get('/', async (req, res) => {
    try {
        console.log('Attempting to fetch categories...');

        const result = await userService.getAllUsers();

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: {
                    message: result.message,
                    ...(process.env.NODE_ENV === 'development' && {
                        error: result.error?.message
                    })
                }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data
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

// Add a health check endpoint
router.get('/health', (_, res) => {  
    res.sendStatus(200);  
});

// Add a welcome endpoint
router.get('/', (_, res) => {
    res.status(200).send('Welcome!');
});

module.exports = router;