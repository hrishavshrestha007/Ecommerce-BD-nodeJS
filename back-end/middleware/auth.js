const jwt = require('jsonwebtoken'); // Import token library
const tokenStorage = require('../utils/tokenStorage'); // Import token storage utility
const { User, Role } = require('../models'); // Import directly from models instead of db

// Middleware function to check if the user is authenticated
function isAuth(req, res, next) {
    //Extract the token (authorization) from the request headers
    const authHeader = req.headers['authorization']
    let token;


    // If the 'Authorization' header exists, extract the token (assumes 'Bearer <token>' format)
    if (authHeader) {
        token = authHeader.split(' ')[1]
    }

    // If no token is provided, respond with a 401 Unauthorized error
    if (!token) {
        return res.status(401).jsend.fail('No token attached')
    }

    // First check if token is in our active set
    if (!tokenStorage.has(token)) {
        return res.status(401).json({ error: 'Token invalidated' });
    }

    // Verify the token using the secret key from environment variables
    jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
        const decodedToken = jwt.decode(token);
        // Handle various JWT verification errors
        if (err) {
            console.error('JWT verification error:', err);
            if (err.name === 'TokenExpiredError') {// Handle token expiration error
                return res.status(401).jsend.fail('Token has expired')
            }
            if (err.name === 'JsonWebTokenError' && err.message === 'invalid signature') {// Handle invalid signature error
                return res.status(401).jsend.fail('Invalid signature')
            }
            if (err.name === 'JsonWebTokenError' && err.message === 'jwt malformed') {// Handle malformed token error
                return res.status(401).jsend.fail('Malformed token')
            }
            console.error('JWT verification error:', err);
            return res.status(401).jsend.fail('Unauthorized')// Generic unauthorized error for other cases
        }

        // If verification is successful, attach the user ID from the token payload to the request object
        req.user = decoded.sub;
        next();// Proceed to the next middleware or route handler
    });
}

// Middleware function to check if the user is an admin
async function isAdmin(req, res, next) { 
    const authHeader = req.headers.authorization; // Extract the Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) { // Check if the Authorization header is present and starts with 'Bearer '
        return res.status(401).json({ error: 'Unauthorized: No token provided' }); // If not, respond with 401 Unauthorized
    }

    const token = authHeader.split(' ')[1]; // Extract the token

    const exists = tokenStorage.has(token); // Check if the token exists in the active tokens set
    if (!exists) { // If the token does not exist, respond with 404 Not Found
        return res.status(404).json({ error: 'Token not found.' });
    }

    try {
        // Verify the token (assuming you have a verifyToken function or similar logic)
        const decoded = jwt.verify(token, process.env.TOKEN_SECRET); // Replace with your secret key

        // Attach the user ID from the token payload to the request object
        req.user = decoded.sub;

        const userId = req.user; // Extract the user ID from the decoded token
        if (!userId) { // If no user ID is provided in the token, respond with 403 Forbidden
            return res.status(403).json({ error: 'Forbidden: No user ID provided' });
        }
        
        // Fetch the user record from the database, including the associated role
        const userRecord = await User.findByPk(userId, {
            include: {
                model: Role,
                required: true
            }
        });

        // If no user record is found, respond with 403 Forbidden
        if (!userRecord) {
            return res.status(403).json({ error: 'Forbidden: User not found' });
        }

        // Check the role name (case-sensitive)
        if (userRecord.Role.name.toLowerCase() !== 'admin') {
            return res.status(403).json({ error: 'Forbidden: User is not an admin' });
        }

        // If the user is an admin, proceed to the next middleware or route handler
        next();
    } catch (err) { // Handle errors during token verification or user fetching
        console.error('Admin check error:', err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

module.exports = { isAuth, isAdmin };// Exporting the middleware function for use in other parts of the application
