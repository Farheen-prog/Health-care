/* ===================================
   NOTIFICATION MODEL
   MongoDB Schema for Notifications
   =================================== */

const notificationSchema = {
    _id: 'ObjectId',
    notificationId: 'String (unique)',
    userId: 'String',
    doctorId: 'String (optional)',
    type: 'String (reminder|appointment_confirmation|message|system)',
    title: 'String',
    message: 'String',
    read: 'Boolean',
    deliveryMethod: ['String (email|sms|push|in-app)'],
    relatedAppointmentId: 'String (optional)',
    scheduledFor: 'Date',
    sentAt: 'Date',
    readAt: 'Date',
    createdAt: 'Date'
};

/**
 * Example Notification Document:
 * {
 *   "_id": ObjectId("..."),
 *   "notificationId": "notif_1234567890",
 *   "userId": "user_123",
 *   "doctorId": "dr_001",
 *   "type": "appointment_confirmation",
 *   "title": "Appointment Confirmed",
 *   "message": "Your appointment with Dr. Sarah Johnson on March 20, 2026 at 2:30 PM is confirmed.",
 *   "read": false,
 *   "deliveryMethod": ["email", "sms"],
 *   "relatedAppointmentId": "apt_1234567890",
 *   "sentAt": ISODate("2026-03-06T10:35:00Z"),
 *   "createdAt": ISODate("2026-03-06T10:30:00Z")
 * }
 */
