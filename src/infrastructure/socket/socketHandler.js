/* ===================================
   INFRASTRUCTURE — Socket Handler
   Encapsulates all Socket.IO event logic.
   Keeps server.js clean.
   =================================== */

/**
 * Register all Socket.IO event handlers on the given io instance.
 * @param {import('socket.io').Server} io
 */
function registerSocketHandlers(io) {
    io.on('connection', function (socket) {
        console.log('🔌 Client connected:', socket.id);

        /** Patient joins a personal room for targeted notifications */
        socket.on('join_room', function (data) {
            socket.join(data.room);
            console.log('  ↳ Joined room:', data.room);
        });

        /** Client-triggered booking event — broadcast to room */
        socket.on('appointment_booked', function (data) {
            io.to(data.room).emit('appointment_update', {
                message: 'New appointment booked',
                data:    data
            });
        });

        /** Client-triggered cancellation event — broadcast to room */
        socket.on('appointment_cancelled', function (data) {
            io.to(data.room).emit('appointment_update', {
                message: 'Appointment cancelled',
                data:    data
            });
        });

        socket.on('disconnect', function () {
            console.log('🔌 Client disconnected:', socket.id);
        });
    });
}

module.exports = { registerSocketHandlers };
