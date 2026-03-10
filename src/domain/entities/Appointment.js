/* ===================================
   DOMAIN ENTITY — Appointment
   Pure business object, no framework dependencies
   =================================== */

const { AppointmentStatus } = require('../constants/AppointmentStatus');

class Appointment {
    constructor({
        id,
        patientId,
        doctorId,
        date,
        time,
        type,
        reason,
        status,
        patientName,
        patientEmail,
        patientPhone,
        doctorName,
        doctorSpecialty,
        price,
        createdAt
    } = {}) {
        this.id              = id              || ('apt_' + Date.now());
        this.patientId       = patientId       || null;
        this.doctorId        = doctorId;
        this.date            = date;
        this.time            = time;
        this.type            = type;
        this.reason          = reason          || '';
        this.status          = status          || AppointmentStatus.SCHEDULED;
        this.patientName     = patientName     || '';
        this.patientEmail    = patientEmail    || '';
        this.patientPhone    = patientPhone    || '';
        this.doctorName      = doctorName      || '';
        this.doctorSpecialty = doctorSpecialty || '';
        this.price           = price           || 0;
        this.createdAt       = createdAt       || new Date().toISOString();
        this.updatedAt       = new Date().toISOString();
    }

    /** Validates that all required fields are present */
    isValid() {
        return !!(this.doctorId && this.date && this.time && this.type);
    }

    /** Transition to cancelled state */
    cancel() {
        this.status      = AppointmentStatus.CANCELLED;
        this.cancelledAt = new Date().toISOString();
        this.updatedAt   = new Date().toISOString();
        return this;
    }

    /** Transition to rescheduled state with new date/time */
    reschedule(newDate, newTime) {
        this.date      = newDate;
        this.time      = newTime;
        this.status    = AppointmentStatus.RESCHEDULED;
        this.updatedAt = new Date().toISOString();
        return this;
    }

    toJSON() {
        return Object.assign({}, this);
    }
}

module.exports = { Appointment };
