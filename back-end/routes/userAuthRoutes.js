const express = require('express');
const router = express.Router();
const db = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenStorage = require('../utils/tokenStorage');

const UserAuthService = require('../services/userAuthServices');
const userAuthService = new UserAuthService(db);

const UserService = require('../services/userServices');
const userService = new UserService(db);

const ValidationUtils = require('../utils/inputValidation');

/**
 * @swagger
 * /register:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account with the provided username, password, and email.
 *     tags:
 *       - User Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - email
 *             properties:
 *               username:
 *                 type: string
 *                 description: The username of the new user. Must be alphanumeric.
 *                 example: johndoe123
 *               password:
 *                 type: string
 *                 description: The password for the new user.
 *                 example: StrongPassword123!
 *               email:
 *                 type: string
 *                 description: The email address of the new user.
 *                 example: johndoe@example.com
 *     responses:
 *       201:
 *         description: User registered successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User registered successfully.
 *       400:
 *         description: Bad request. Validation errors or user already exists.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Username is required.
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: An error occurred during registration.
 */
// Register a new user
router.post('/register', async (req, res) => {
    const userData = req.body;

    try {
        if (!userData.username || userData.username.length < 1) {
            return res.status(400).json({ error: 'Username is required.' });
        }

        if (!ValidationUtils.isAlphanumeric(userData.username)) {
            return res.status(400).json({ error: 'Username must be alphanumeric.' });
        }

        if (!userData.password || userData.password.length < 1) {
            return res.status(400).json({ error: 'Password is required.' });
        }

        if (!userData.email || userData.email.length < 1) {
            return res.status(400).json({ error: 'Email is required.' });
        }

        // Check if user already exists
        const existingUser = await db.User.findOne({ where: { username: userData.username } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists. Please login.' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        userData.password = hashedPassword; // Use the hashed password
        userData.membershipId = 1; // Default membership ID
        userData.roleId = 2; // Registered users have role id 2
        userData.encryptedPassword = hashedPassword;
        userData.salt = await bcrypt.genSalt(10); // Generate a salt for the password

        // Create the user
        const newUser = await userAuthService.registerUser(userData);

        return res.status(201).json({
            message: 'User registered successfully.'
            // user: newUser
        });
    } catch (error) {
        console.error('Error during registration:', error);
        return res.status(500).json({ error: 'An error occurred during registration.' });
    }
});

/**
 * @swagger
 * /login:
 *   post:
 *     summary: User login
 *     description: Authenticates a user with their username or email and password, and returns a token upon successful login.
 *     tags:
 *       - User Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 description: The username or email of the user.
 *                 example: johndoe123
 *               password:
 *                 type: string
 *                 description: The password of the user.
 *                 example: StrongPassword123!
 *     responses:
 *       200:
 *         description: Login successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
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
 *                       example: You are logged in
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     email:
 *                       type: string
 *                       example: johndoe@example.com
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Bad request. Missing or invalid username/password.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Username is required.
 *       401:
 *         description: Unauthorized. Invalid credentials.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid username or password.
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: An error occurred during login.
 */
// Login endpoint
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        if (!username || username.length < 1) {
            return res.status(400).json({ error: 'Username is required.' });
        }

        const isEmail = false;
        if (username.includes('@')) {
            if (!ValidationUtils.isValidEmail(username)) {
                return res.status(400).json({ error: 'Invalid email format.' });
            }
            isEmail = true;
        }

        if (!password || password.length < 1) {
            return res.status(400).json({ error: 'Password is required.' });
        }

        let user = null;
        try {
            user = await userService.getUser(username, password, isEmail);
        } catch (error) {
            return res.status(401).json({ error: error.message });
        }

        // Generate a token
        const token = jwt.sign({ sub: user.id }, process.env.TOKEN_SECRET, {
            expiresIn: '2h', // Token expiration time
        });

        // Add to active tokens set
        tokenStorage.add(token);

        // Respond with success in the format shown in the image
        return res.status(200).json({
            result: "success",
            statuscode: 200,
            data: {
                result: "You are logged in",
                id: user.id,
                email: user.email,
                name: user.firstname + (user.lastname ? ' ' + user.lastname : '') || "New User",
                token: token
            }
        });
    } catch (error) {
        console.error('Error during login:', error);
        return res.status(500).json({ error: 'An error occurred during login.' });
    }
});

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: User logout
 *     description: Logs out a user by invalidating their token.
 *     tags:
 *       - User Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   type: string
 *                   example: Logout Successful.
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         description: Bad request. No token provided.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: No token provided.
 *       404:
 *         description: Token not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Token not found.
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: An error occurred during logout.
 */
// Logout endpoint
router.post('/logout', async (req, res) => {
    console.log('Logout request received: ', req.headers.authorization);
    console.log('Autho: ', req.headers['authorization']);

    const token = req.headers.authorization?.split(' ')[1]; // Extract token from Authorization header
    console.log('Token received for logout:', token);

    if (!token) {
        return res.status(400).json({ error: 'No token provided.' });
    }

    try {
        // Verify the token
        jwt.verify(token, process.env.TOKEN_SECRET);
        console.log('Token verified successfully.');

        // Check if the token exists in tokenStorage
        const exists = tokenStorage.has(token);
        console.log('Token exists in storage:', exists);

        if (!exists) {
            return res.status(404).json({ error: 'Token not found.' });
        }

        // Remove the token from active tokens set
        tokenStorage.remove(token);
        console.log('Token removed successfully.');

        return res.status(200).json({
            result: "Logout Successful.",
            statuscode: 200
        });
    } catch (error) {
        console.error('Error during logout:', error);
        return res.status(500).json({ error: 'An error occurred during logout.' });
    }
});

module.exports = router;