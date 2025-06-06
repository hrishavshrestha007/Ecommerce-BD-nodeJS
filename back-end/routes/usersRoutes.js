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

// Add a route to get user by ID
router.get('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        console.log(`Fetching user with ID: ${userId}`);

        const result = await userService.getUserById(userId);

        if (!result.success) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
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

router.put('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const userData = req.body;

        console.log(`Updating user with ID: ${userId}`, userData);

        const result = await userService.updateUser(userId, userData);

        if (!result.success) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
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

// Add a route to delete user by ID
router.delete('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        console.log(`Deleting user with ID: ${userId}`);

        const result = await userService.deleteUser(userId);

        if (!result.success) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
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
            data: { message: 'User deleted successfully' }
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