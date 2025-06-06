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