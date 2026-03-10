/* ===================================
   USE CASE — Cancel Appointment
   Application business logic for cancelling an existing appointment.
   Depends on: Infrastructure store.
   =================================== */

const store = require('../../../infrastructure/database/mockStore');

class CancelAppointmentUseCase {
    /**
     * Finds and cancels an appointment by ID.
     * @param {string} appointmentId
     * @returns {object} The cancelled appointment
     * @throws {Error} if not found
     */
    execute(appointmentId) {
        var index = store.appointments.findIndex(function (a) {
            return a.id === appointmentId;
        });

        if (index === -1) {
            throw new Error('Appointment not found');
        }

        store.appointments[index].status      = 'cancelled';
        store.appointments[index].cancelledAt = new Date().toISOString();
        store.appointments[index].updatedAt   = new Date().toISOString();

        return store.appointments[index];
    }
}

module.exports = { CancelAppointmentUseCase };
