/* ===================================
   INTERFACE — Error Middleware
   Centralised 404 and 500 handlers.
   Must be the last middleware registered in server.js.
   =================================== */

/**
 * Handles requests that matched no route.
 */
function notFoundMiddleware(req, res) {
    res.status(404).json({ error: 'Route not found' });
}

/**
 * Global Express error handler.
 * Logs the full stack server-side; returns a generic message to the client.
 */
function errorMiddleware(err, req, res, next) { // eslint-disable-line no-unused-vars
    console.error('Unhandled error:', err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = { notFoundMiddleware, errorMiddleware };
