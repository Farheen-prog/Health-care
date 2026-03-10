/* ===================================
   USE CASE — Get Appointments
   Application business logic for fetching appointments.
   Depends on: Infrastructure store.
   =================================== */

const store = require('../../../infrastructure/database/mockStore');

class GetAppointmentsUseCase {
    /**
     * Returns all appointments, optionally filtered by patientId.
     * @param {string} [patientId]
     * @returns {Array}
     */
    getAll(patientId) {
        if (patientId) {
            return store.appointments.filter(function (a) {
                return a.patientId === patientId;
            });
        }
        return store.appointments;
    }

    /**
     * Returns a single appointment by ID.
     * @param {string} id
     * @returns {object}
     * @throws {Error} if not found
     */
    getById(id) {
        var appointment = store.appointments.find(function (a) {
            return a.id === id;
        });
        if (!appointment) throw new Error('Appointment not found');
        return appointment;
    }
}

module.exports = { GetAppointmentsUseCase };
