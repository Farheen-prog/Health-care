/* ===================================
   USE CASE — Book Appointment
   Application business logic for creating a new appointment.
   Depends on: Domain entity, Infrastructure store.
   =================================== */

const { Appointment } = require('../../../domain/entities/Appointment');
const store = require('../../../infrastructure/database/mockStore');

class BookAppointmentUseCase {
    /**
     * Creates and persists a new appointment.
     * @param {object} params
     * @returns {Appointment}
     * @throws {Error} if required fields are missing
     */
    execute(params) {
        var appointment = new Appointment(params);

        if (!appointment.isValid()) {
            throw new Error('Missing required fields: doctorId, date, time, type');
        }

        store.appointments.push(appointment);
        return appointment;
    }
}

module.exports = { BookAppointmentUseCase };
