const express = require('express');
const router = express.Router();
const db = require('../models');
const UserService = require('../services/userServices');
const userService = new UserService(db);
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const tokenStorage = require('../utils/tokenStorage');
const { isAuth } = require('../middleware/auth');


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


// Define a route for the root URL
router.post('/login', async (req, res, next) => {
    const { username, password } = req.body;

    try {
        if (username == null || username.length < 1) {
            return res.status(400).json({ error: 'Username is required.' });
        }

        if (password == null || password.length < 1) {
            return res.status(400).json({ error: 'Password is required.' });
        }

        const user = await userService.getUser(username, password);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Convert encryptedPassword from Buffer to string if necessary
        const encryptedPasswordString = user.encryptedPassword.toString();

        // Verify the password
        const isPasswordValid = await bcrypt.compare(password, encryptedPasswordString);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Generate a token
        const token = jwt.sign({ sub: user.id }, process.env.TOKEN_SECRET, {
            expiresIn: '2h', // Token expiration time
        });

        // Add to active tokens set
        tokenStorage.add(token);

        // Respond with success
        return res.status(200).json({
            message: 'Login successful.',
            token,
        });
    } catch (error) {
        console.error('Error during login:', error);
        return res.status(500).json({ error: 'An error occurred during login.' });
    }
});

// Add logout endpoint to remove tokens
router.post('/logout', isAuth, (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];
    tokenStorage.remove(token); // Remove token from active set
    return res.status(200).json({ message: 'Logged out successfully' });
});

// Add a health check endpoint
router.get('/health', (_, res) => {  // Underscore indicates unused parameter
    res.sendStatus(200);  // Just send HTTP 200 status
});

// Add a welcome endpoint
router.get('/', (_, res) => {
    res.status(200).send('Welcome!');
});

module.exports = router;