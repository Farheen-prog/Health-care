/* ===================================
   DOMAIN ENTITY — Notification
   Pure business object, no framework dependencies
   =================================== */

class Notification {
    constructor({
        userId,
        type,
        title,
        message,
        relatedAppointmentId
    } = {}) {
        this.id                   = 'notif_' + Date.now();
        this.userId               = userId;
        this.type                 = type  || 'appointment_confirmation';
        this.title                = title;
        this.message              = message;
        this.read                 = false;
        this.relatedAppointmentId = relatedAppointmentId || null;
        this.createdAt            = new Date().toISOString();
    }

    markAsRead() {
        this.read   = true;
        this.readAt = new Date().toISOString();
        return this;
    }

    toJSON() {
        return Object.assign({}, this);
    }
}

module.exports = { Notification };
