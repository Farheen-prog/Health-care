/* ===================================
   INFRASTRUCTURE — In-Memory Mock Store
   Single source of truth for demo/dev mode.
   Replace with real DB repositories in production.
   =================================== */

const store = {
    appointments: [
        {
            id: 'apt_001',
            patientId: null,
            doctorId: 'dr_001',
            date: '2026-03-20',
            time: '14:30',
            status: 'scheduled',
            type: 'video',
            reason: 'Follow-up consultation',
            patientName: 'John Doe',
            patientEmail: 'john@example.com',
            doctorName: 'Dr. Sarah Johnson',
            doctorSpecialty: 'Cardiology',
            price: 100,
            createdAt: '2026-03-01T10:00:00.000Z'
        },
        {
            id: 'apt_002',
            patientId: null,
            doctorId: 'dr_002',
            date: '2026-03-25',
            time: '10:00',
            status: 'scheduled',
            type: 'in-person',
            reason: 'Annual checkup',
            patientName: 'Jane Smith',
            patientEmail: 'jane@example.com',
            doctorName: 'Dr. Michael Chen',
            doctorSpecialty: 'Dermatology',
            price: 120,
            createdAt: '2026-03-02T09:00:00.000Z'
        }
    ],

    doctors: [
        {
            id: 'dr_001',
            name: 'Dr. Sarah Johnson',
            specialty: 'Cardiology',
            experience: 12,
            rating: 4.8,
            reviews: 245,
            inPersonFee: 150,
            videoFee: 100,
            phoneFee: 80,
            qualifications: 'MD, Board Certified Cardiologist',
            bio: 'Experienced cardiologist specializing in preventive cardiac care.',
            availability: 'Mon–Thu, 9 AM – 5 PM',
            isVerified: true
        },
        {
            id: 'dr_002',
            name: 'Dr. Michael Chen',
            specialty: 'Dermatology',
            experience: 8,
            rating: 4.9,
            reviews: 312,
            inPersonFee: 120,
            videoFee: 80,
            phoneFee: 60,
            qualifications: 'MD, Board Certified Dermatologist',
            bio: 'Specializes in medical and cosmetic dermatology.',
            availability: 'Mon–Fri, 8 AM – 4 PM',
            isVerified: true
        },
        {
            id: 'dr_003',
            name: 'Dr. Emily Rodriguez',
            specialty: 'Pediatrics',
            experience: 10,
            rating: 4.7,
            reviews: 189,
            inPersonFee: 100,
            videoFee: 75,
            phoneFee: 55,
            qualifications: 'MD, Pediatric Specialist',
            bio: 'Dedicated to providing compassionate care for children of all ages.',
            availability: 'Tue–Sat, 9 AM – 5 PM',
            isVerified: true
        },
        {
            id: 'dr_004',
            name: 'Dr. James Wilson',
            specialty: 'Orthopedics',
            experience: 15,
            rating: 4.6,
            reviews: 278,
            inPersonFee: 180,
            videoFee: 120,
            phoneFee: 90,
            qualifications: 'MD, Orthopedic Surgeon',
            bio: 'Expert in joint replacement, sports injuries, and spinal disorders.',
            availability: 'Mon–Wed, Fri, 8 AM – 6 PM',
            isVerified: true
        }
    ],

    users:         [],
    notifications: [],
    webhooks:      []
};

module.exports = store;
