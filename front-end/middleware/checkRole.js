const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');

app.use(cookieParser());

// Middleware to check if the user has the required role
function checkRole(requiredRole) {
    return (req, res, next) => {
        const userRole = req.cookies.userRole; // Assuming user role is stored in cookies
        if (userRole === requiredRole) {
            console.log('User Role:', req.cookies.userRole);
            next(); // User has the required role, proceed to the route
        } else {
            res.status(403).send('Access denied. Insufficient permissions.');
        }
    };
}

module.exports = { checkRole };