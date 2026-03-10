/* ===================================
   DOMAIN CONSTANT — Appointment Status
   All valid states for an appointment
   =================================== */

const AppointmentStatus = Object.freeze({
    SCHEDULED:   'scheduled',
    COMPLETED:   'completed',
    CANCELLED:   'cancelled',
    RESCHEDULED: 'rescheduled'
});

module.exports = { AppointmentStatus };
