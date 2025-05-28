// Middleware function to determine if the API endpoint request is from an authenticated user
const jwt = require('jsonwebtoken'); // Import token library
const tokenStorage = require('../utils/tokenStorage');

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

        // Attach the user ID (from the token payload) to the request object for further use
        req.user = decoded.sub;
        next();// Proceed to the next middleware or route handler
    });
}


const isAdmin = (req, res, next) => {
    // Check for either 'role === 'admin'' or 'isAdmin === true'
    // depending on your user model
    if (req.user.role !== 'admin' && req.user.isAdmin !== true) {
      return res.status(403).json({
        status: 'error',
        statuscode: 403,
        data: { message: 'Admin access required' }
      });
    }
    next();
  };

module.exports = { isAuth, isAdmin };// Exporting the middleware function for use in other parts of the application
