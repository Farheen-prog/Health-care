/* ===================================
   DOCTOR MODEL
   MongoDB Schema for Healthcare Providers
   =================================== */

const doctorSchema = {
    _id: 'ObjectId',
    doctorId: 'String (unique)',
    firstName: 'String',
    lastName: 'String',
    email: 'String (unique)',
    phone: 'String',
    specialty: 'String',
    qualifications: ['String'],
    licenseNumber: 'String',
    yearsOfExperience: 'Number',
    hospitalAffiliations: ['String'],
    profilePicture: 'String',
    bio: 'String',
    rating: 'Number (0-5)',
    reviewCount: 'Number',
    availableSlots: [{
        date: 'Date',
        startTime: 'String',
        endTime: 'String',
        type: 'String (in-person|video|phone)',
        available: 'Boolean'
    }],
    consultationFees: {
        inPerson: 'Number',
        video: 'Number',
        phone: 'Number'
    },
    isVerified: 'Boolean',
    createdAt: 'Date',
    updatedAt: 'Date'
};

/**
 * Example Doctor Document:
 * {
 *   "_id": ObjectId("..."),
 *   "doctorId": "dr_001",
 *   "firstName": "Sarah",
 *   "lastName": "Johnson",
 *   "email": "sarah.johnson@hospital.com",
 *   "specialty": "Cardiology",
 *   "qualifications": ["MD", "Board Certified Cardiologist"],
 *   "yearsOfExperience": 12,
 *   "rating": 4.8,
 *   "reviewCount": 245,
 *   "consultationFees": {
 *     "inPerson": 150,
 *     "video": 100
 *   },
 *   "isVerified": true,
 *   "createdAt": ISODate("2026-01-01T00:00:00Z")
 * }
 */
