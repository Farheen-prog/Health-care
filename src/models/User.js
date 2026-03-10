/* ===================================
   USER MODEL
   MongoDB Schema for Users/Patients
   =================================== */

const userSchema = {
    _id: 'ObjectId',
    userId: 'String (unique)',
    email: 'String (unique)',
    passwordHash: 'String',
    firstName: 'String',
    lastName: 'String',
    dateOfBirth: 'Date',
    gender: 'String',
    phone: 'String (unique)',
    address: 'String',
    city: 'String',
    state: 'String',
    zipCode: 'String',
    profilePicture: 'String',
    role: 'String (patient|doctor|admin)',
    medicalHistory: ['Object'],
    allergies: ['String'],
    medications: ['Object'],
    insurance: {
        provider: 'String',
        policyNumber: 'String',
        groupNumber: 'String',
        memberId: 'String'
    },
    emergencyContact: {
        name: 'String',
        phone: 'String',
        relationship: 'String'
    },
    preferences: {
        emailNotifications: 'Boolean',
        smsNotifications: 'Boolean',
        pushNotifications: 'Boolean'
    },
    createdAt: 'Date',
    updatedAt: 'Date',
    lastLogin: 'Date'
};

/**
 * Example User Document:
 * {
 *   "_id": ObjectId("..."),
 *   "userId": "user_123",
 *   "email": "john@example.com",
 *   "passwordHash": "$2b$10$...",
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "dateOfBirth": ISODate("1990-01-15"),
 *   "phone": "+1-234-567-8900",
 *   "role": "patient",
 *   "insurance": {
 *     "provider": "BlueCross BlueShield",
 *     "policyNumber": "BC12345678"
 *   },
 *   "createdAt": ISODate("2026-03-01T08:00:00Z")
 * }
 */
