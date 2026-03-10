/* ===================================
   DOCTORS DIRECTORY
   Doctor Search, Filtering & Profiles
   =================================== */

// Sample doctors data
const doctorsDatabase = [
    {
        id: 'sarah-johnson',
        name: 'Dr. Sarah Johnson',
        specialty: 'cardiology',
        specialtyLabel: 'Cardiology',
        experience: 12,
        rating: 4.8,
        reviews: 245,
        availability: 'Mon-Thu, 9 AM - 5 PM',
        inPersonFee: 150,
        videoFee: 100,
        qualifications: 'MD, Board Certified',
        bio: 'Experienced cardiologist specializing in preventive cardiac care and advanced coronary interventions.',
        bio_email: 'sarah.johnson@healthcarepro.com',
        phone: '+1-555-0101'
    },
    {
        id: 'michael-chen',
        name: 'Dr. Michael Chen',
        specialty: 'dermatology',
        specialtyLabel: 'Dermatology',
        experience: 8,
        rating: 4.9,
        reviews: 312,
        availability: 'Tue-Fri, 10 AM - 6 PM',
        inPersonFee: 120,
        videoFee: 80,
        qualifications: 'MD, Board Certified',
        bio: 'Dermatology specialist with expertise in cosmetic and medical dermatology.',
        bio_email: 'michael.chen@healthcarepro.com',
        phone: '+1-555-0102'
    },
    {
        id: 'emily-rodriguez',
        name: 'Dr. Emily Rodriguez',
        specialty: 'orthopedics',
        specialtyLabel: 'Orthopedic Surgery',
        experience: 15,
        rating: 4.7,
        reviews: 189,
        availability: 'Mon-Wed-Fri, 8 AM - 4 PM',
        inPersonFee: 180,
        videoFee: 120,
        qualifications: 'MD, Board Certified',
        bio: 'Orthopedic surgeon specializing in joint replacement and sports medicine.',
        bio_email: 'emily.rodriguez@healthcarepro.com',
        phone: '+1-555-0103'
    },
    {
        id: 'james-wilson',
        name: 'Dr. James Wilson',
        specialty: 'pediatrics',
        specialtyLabel: 'Pediatrics',
        experience: 10,
        rating: 4.9,
        reviews: 267,
        availability: 'Daily, 9 AM - 5 PM',
        inPersonFee: 100,
        videoFee: 70,
        qualifications: 'MD, Board Certified',
        bio: 'Pediatrician dedicated to providing comprehensive care for children of all ages.',
        bio_email: 'james.wilson@healthcarepro.com',
        phone: '+1-555-0104'
    }
];

/**
 * Setup Doctor Search and Filter
 */
function setupDoctorSearch() {
    const searchInput = document.getElementById('doctorSearch');
    const specialtyFilter = document.getElementById('specialtyFilter');

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            filterDoctors();
        });
    }

    if (specialtyFilter) {
        specialtyFilter.addEventListener('change', () => {
            filterDoctors();
        });
    }
}

/**
 * Filter Doctors Based on Search and Specialty
 */
function filterDoctors() {
    const searchInput = document.getElementById('doctorSearch');
    const specialtyFilter = document.getElementById('specialtyFilter');

    const searchTerm = searchInput.value.toLowerCase();
    const selectedSpecialty = specialtyFilter.value.toLowerCase();

    const filtered = doctorsDatabase.filter(doctor => {
        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm) ||
                            doctor.specialtyLabel.toLowerCase().includes(searchTerm);
        const matchesSpecialty = !selectedSpecialty || doctor.specialty === selectedSpecialty;

        return matchesSearch && matchesSpecialty;
    });

    displayFilteredDoctors(filtered);
}

/**
 * Display Filtered Doctors
 */
function displayFilteredDoctors(doctors) {
    const grid = document.querySelector('.doctors-grid');

    if (doctors.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <p>No doctors found matching your criteria.</p>
                <p style="font-size: 0.875rem; color: var(--lighter-text);">Try adjusting your search or selecting a different specialty.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = doctors.map(doctor => createDoctorCard(doctor)).join('');

    // Re-attach event listeners to booking buttons
    attachDoctorCardListeners();
}

/**
 * Create Doctor Card HTML
 */
function createDoctorCard(doctor) {
    return `
        <div class="doctor-card">
            <div class="doctor-image" aria-label="${doctor.name}'s profile">👨‍⚕️</div>
            <h3>${doctor.name}</h3>
            <p class="doctor-specialty">${doctor.specialtyLabel}</p>
            <div class="doctor-info">
                <p><strong>Experience:</strong> ${doctor.experience} years</p>
                <p><strong>Qualifications:</strong> ${doctor.qualifications}</p>
                <p><strong>Rating:</strong> ⭐ ${doctor.rating}/5 (${doctor.reviews} reviews)</p>
                <p><strong>Availability:</strong> ${doctor.availability}</p>
            </div>
            <div class="price-info">
                <p><strong>Consultation Fee:</strong>
                    <span class="price">$${doctor.inPersonFee}</span> (In-person) | 
                    <span class="price">$${doctor.videoFee}</span> (Video)
                </p>
            </div>
            <button class="btn btn-primary btn-full" onclick="bookDoctorAppointment('${doctor.id}')" aria-label="Book appointment with ${doctor.name}">Book Appointment</button>
        </div>
    `;
}

/**
 * Book Appointment with Doctor
 */
function bookDoctorAppointment(doctorId) {
    const doctor = doctorsDatabase.find(d => d.id === doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return;
    }

    const modal = document.getElementById('bookingModal');
    const titleElement = document.querySelector('#bookingTitle');

    titleElement.textContent = `Book Appointment with ${doctor.name}`;

    document.getElementById('selectDoctor').value = doctorId;

    openModal(modal);

    announceToScreenReader(`Opening booking form for ${doctor.name}`);
}

/**
 * View Doctor Profile
 */
function viewDoctorProfile(doctorId) {
    const doctor = doctorsDatabase.find(d => d.id === doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return;
    }

    const profile = `
${doctor.name}
${doctor.specialtyLabel}
━━━━━━━━━━━━━━━━━━━━━━━━━━━

About:
${doctor.bio}

Experience: ${doctor.experience} years
Rating: ⭐ ${doctor.rating}/5 (${doctor.reviews} reviews)
Qualifications: ${doctor.qualifications}

Contact:
Email: ${doctor.bio_email}
Phone: ${doctor.phone}

Fees:
In-person: $${doctor.inPersonFee}
Video Consultation: $${doctor.videoFee}

Availability:
${doctor.availability}
    `;

    alert(profile);
}

/**
 * Get Doctor Details
 */
function getDoctorDetails(doctorId) {
    return doctorsDatabase.find(d => d.id === doctorId);
}

/**
 * Check Doctor Availability
 */
async function checkDoctorAvailability(doctorId) {
    const doctor = getDoctorDetails(doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return null;
    }

    try {
        showLoadingSpinner(true);

        // Simulate API call
        const availability = {
            doctorId,
            name: doctor.name,
            slots: generateAvailableSlots(doctor.availability)
        };

        showToast(`✅ Availability for ${doctor.name} loaded`, 'success');
        return availability;

    } catch (error) {
        showToast('❌ Failed to check availability', 'error');
        return null;
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Generate Available Time Slots
 */
function generateAvailableSlots(availability) {
    const slots = [];
    const startDate = new Date();

    for (let i = 1; i <= 30; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);

        // Skip weekends
        if (date.getDay() !== 0 && date.getDay() !== 6) {
            slots.push({
                date: date.toISOString().split('T')[0],
                times: ['09:00', '10:30', '14:00', '15:30']
            });
        }

        if (slots.length >= 7) break;
    }

    return slots;
}

/**
 * Get Doctor Reviews
 */
async function getDoctorReviews(doctorId) {
    const doctor = getDoctorDetails(doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return [];
    }

    try {
        // Simulate fetching reviews
        const reviews = [
            {
                id: 'rev_1',
                patientName: 'John Smith',
                rating: 5,
                comment: 'Excellent doctor! Very professional and patient.',
                date: '2026-02-15'
            },
            {
                id: 'rev_2',
                patientName: 'Sarah Williams',
                rating: 5,
                comment: 'Highly recommended. Great bedside manner.',
                date: '2026-02-10'
            },
            {
                id: 'rev_3',
                patientName: 'Michael Brown',
                rating: 4,
                comment: 'Good doctor, a bit rushed during appointment.',
                date: '2026-02-05'
            }
        ];

        return reviews;
    } catch (error) {
        console.error('Failed to fetch reviews:', error);
        return [];
    }
}

/**
 * Filter Doctors by Insurance
 */
function filterDoctorsByInsurance(insuranceProvider) {
    // In a real app, this would call an API with insurance provider
    const filtered = doctorsDatabase.filter(doctor => {
        // Simulated check - in reality this would come from backend
        return true;
    });

    return filtered;
}

/**
 * Get Nearest Available Appointment
 */
function getNearestAvailableAppointment(specialty) {
    const doctorsInSpecialty = doctorsDatabase.filter(d => 
        d.specialty === specialty.toLowerCase()
    );

    if (doctorsInSpecialty.length === 0) {
        return null;
    }

    // Return the first doctor with highest rating
    return doctorsInSpecialty.sort((a, b) => b.rating - a.rating)[0];
}

/**
 * Attach Event Listeners to Doctor Cards
 */
function attachDoctorCardListeners() {
    const bookButtons = document.querySelectorAll('.doctor-card button');

    bookButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Button onclick already handled
        });
    });
}

/**
 * Compare Doctors
 */
function compareDoctors(doctorIds) {
    const doctors = doctorIds.map(id => getDoctorDetails(id)).filter(d => d);

    if (doctors.length < 2) {
        showToast('⚠️ Please select at least 2 doctors to compare', 'warning');
        return;
    }

    let comparison = 'DOCTOR COMPARISON\n';
    comparison += '═'.repeat(50) + '\n\n';

    // Create comparison table
    comparison += `Name                          Rating    Experience\n`;
    comparison += '─'.repeat(50) + '\n';

    doctors.forEach(doc => {
        comparison += `${doc.name.padEnd(30)} ⭐${doc.rating}/5   ${doc.experience} yrs\n`;
    });

    alert(comparison);
}

/**
 * Send Message to Doctor
 */
async function sendMessageToDoctor(doctorId) {
    const doctor = getDoctorDetails(doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return;
    }

    const message = prompt(`Send message to ${doctor.name}:`, '');

    if (message && message.trim()) {
        try {
            showLoadingSpinner(true);

            // Simulate API call
            const messageData = {
                doctorId,
                message,
                timestamp: new Date(),
                from: appState.user.id
            };

            showToast(`✅ Message sent to ${doctor.name}`, 'success');
            console.log('Message sent:', messageData);

        } catch (error) {
            showToast('❌ Failed to send message', 'error');
        } finally {
            showLoadingSpinner(false);
        }
    }
}

/**
 * Add Doctor to Favorites
 */
function addToFavorites(doctorId) {
    const doctor = getDoctorDetails(doctorId);

    if (!doctor) {
        showToast('❌ Doctor not found', 'error');
        return;
    }

    if (!appState.user.favorites) {
        appState.user.favorites = [];
    }

    if (!appState.user.favorites.includes(doctorId)) {
        appState.user.favorites.push(doctorId);
        showToast(`❤️ Added ${doctor.name} to favorites`, 'success');
    } else {
        showToast('⚠️ Already in favorites', 'info');
    }
}

/**
 * Initialize Doctor Features
 */
document.addEventListener('DOMContentLoaded', () => {
    setupDoctorSearch();
    displayFilteredDoctors(doctorsDatabase);
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getDoctorDetails,
        filterDoctors,
        bookDoctorAppointment,
        collectsDoctorsDatabase: doctorsDatabase
    };
}
