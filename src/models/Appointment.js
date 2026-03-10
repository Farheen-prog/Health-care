/* ===================================
   APPOINTMENT MODEL
   MongoDB Schema for Appointments
   =================================== */

const appointmentSchema = {
    _id: 'ObjectId',
    appointmentId: 'String (unique)',
    patientId: 'String',
    doctorId: 'String',
    appointmentType: 'String (in-person|video|phone)',
    preferredDate: 'Date',
    preferredTime: 'String',
    reason: 'String',
    status: 'String (scheduled|completed|cancelled|rescheduled)',
    notes: 'String',
    attachments: ['String'],
    consultationNotes: 'String',
    diagnosis: 'String',
    prescriptions: ['Object'],
    createdAt: 'Date',
    updatedAt: 'Date',
    cancelledAt: 'Date',
    completedAt: 'Date'
};

/**
 * Example Appointment Document:
 * {
 *   "_id": ObjectId("..."),
 *   "appointmentId": "apt_1234567890",
 *   "patientId": "user_123",
 *   "doctorId": "dr_001",
 *   "appointmentType": "video",
 *   "preferredDate": "2026-03-20",
 *   "preferredTime": "14:30",
 *   "reason": "Follow-up consultation",
 *   "status": "scheduled",
 *   "createdAt": ISODate("2026-03-06T10:30:00Z"),
 *   "updatedAt": ISODate("2026-03-06T10:30:00Z")
 * }
 */
