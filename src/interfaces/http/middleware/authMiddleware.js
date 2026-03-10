/* ===================================
   INTERFACE — Auth Middleware
   Verifies JWT on protected routes.
   Usage: router.get('/protected', authMiddleware, handler)
   =================================== */

const jwt = require('jsonwebtoken');

/**
 * Extracts and verifies the Bearer token from the Authorization header.
 * Attaches the decoded payload to req.user on success.
 */
function authMiddleware(req, res, next) {
    var authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization token required' });
    }

    var token = authHeader.split(' ')[1];

    try {
        var decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

module.exports = { authMiddleware };
