/* ===================================
   APPOINTMENT MANAGEMENT
   Appointment Scheduling & Management Logic
   =================================== */

/**
 * Handle Tab Switching
 */
function setupAppointmentTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-content');

    tabButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and panels
            tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabPanels.forEach(p => p.classList.remove('active'));

            // Add active class to clicked button and corresponding panel
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            tabPanels[index].classList.add('active');
        });
    });
}

/**
 * Reschedule Appointment
 */
function rescheduleAppointment(appointmentId) {
    const modal = document.getElementById('bookingModal');
    const titleElement = document.querySelector('#bookingTitle');

    // Update modal title
    titleElement.textContent = 'Reschedule Appointment';

    // Find appointment
    const appointment = appState.appointments.find(a => a.id === appointmentId);
    if (appointment) {
        document.getElementById('selectDoctor').value = appointment.doctorId;
        document.getElementById('appointmentDate').value = appointment.preferredDate;
        document.getElementById('appointmentTime').value = appointment.preferredTime;
    }

    openModal(modal);
}

/**
 * Cancel Appointment
 */
async function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
        return;
    }

    try {
        // Find and update appointment
        const appointment = appState.appointments.find(a => a.id === appointmentId);
        if (appointment) {
            appointment.status = 'cancelled';
        }

        showToast('✅ Appointment cancelled successfully', 'success');

        // Broadcast cancellation through socket
        if (window.socket) {
            window.socket.emit('appointment_cancelled', { appointmentId });
        }

        // Reload appointments
        await loadAppointments();
    } catch (error) {
        showToast('❌ Failed to cancel appointment', 'error');
    }
}

/**
 * Join Video Consultation
 */
function joinVideoConsultation(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment) {
        showToast('❌ Appointment not found', 'error');
        return;
    }

    if (appointment.appointmentType !== 'video') {
        showToast('❌ This is not a video consultation', 'error');
        return;
    }

    // Check if appointment is within 15 minutes
    const appointmentTime = new Date(appointment.preferredDate + 'T' + appointment.preferredTime);
    const now = new Date();
    const timeDiff = appointmentTime - now;
    const fifteenMinutes = 15 * 60 * 1000;

    if (timeDiff > 0 && timeDiff < fifteenMinutes) {
        // Launch video call (simulated)
        showToast('📹 Launching video consultation...', 'info');

        // In a real app, this would initialize a video conference
        // using services like Agora, Twilio, or Jitsi
        setTimeout(() => {
            alert(`📹 Video Consultation with ${appointment.doctorName}\n\nIn a production environment, this would launch a secure video conference.`);
        }, 1500);
    } else if (timeDiff <= 0) {
        showToast('⚠️ This appointment has already passed', 'warning');
    } else {
        const minutesToStart = Math.ceil(timeDiff / (60 * 1000));
        showToast(`⏳ Video consultation will be available in ${minutesToStart} minutes`, 'info');
    }
}

/**
 * View Appointment Details
 */
function viewAppointmentDetails(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment) {
        showToast('❌ Appointment not found', 'error');
        return;
    }

    const details = `
Appointment Details
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Doctor ID: ${appointment.doctorId}
Type: ${appointment.appointmentType}
Date: ${appointment.preferredDate}
Time: ${appointment.preferredTime}
Reason: ${appointment.reason}
Status: ${appointment.status}
    `;

    alert(details);
}

/**
 * Download Medical Records
 */
async function downloadMedicalRecords(appointmentId) {
    try {
        showLoadingSpinner(true);

        const appointment = appState.appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            throw new Error('Appointment not found');
        }

        // Simulate PDF generation
        const docContent = `
MEDICAL CONSULTATION REPORT
═══════════════════════════════════════

Date: ${new Date().toLocaleDateString()}
Appointment ID: ${appointmentId}
Status: ${appointment.status}

Patient Information:
- Name: ${appState.user.name}
- Email: ${appState.user.email}
- DOB: ${appState.user.dob || 'Not specified'}

Appointment Details:
- Doctor: ${appointment.doctorId}
- Type: ${appointment.appointmentType}
- Date: ${appointment.preferredDate}
- Time: ${appointment.preferredTime}

Reason for Visit:
${appointment.reason}

═══════════════════════════════════════
Generated on ${new Date().toLocaleString()}
        `;

        // Create blob and download
        const blob = new Blob([docContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `medical-report-${appointmentId}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        showToast('✅ Medical record downloaded', 'success');
    } catch (error) {
        showToast('❌ Failed to download records', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * View Medical Records
 */
function viewMedicalRecords(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment) {
        showToast('❌ Appointment not found', 'error');
        return;
    }

    const records = `
Medical Records for: ${appointmentId}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Consultation Date: ${appointment.preferredDate}
Doctor: ${appointment.doctorId}

[Medical records would be displayed here]
    `;

    alert(records);
}

/**
 * Print Appointment
 */
function printAppointment(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment) {
        showToast('❌ Appointment not found', 'error');
        return;
    }

    const printContent = `
APPOINTMENT CONFIRMATION
═══════════════════════════════════════

Appointment ID: ${appointmentId}
Date: ${appointment.preferredDate}
Time: ${appointment.preferredTime}
Doctor: ${appointment.doctorId}
Type: ${appointment.appointmentType}
Status: ${appointment.status}

Patient: ${appState.user.name}
Email: ${appState.user.email}
Phone: ${appState.user.phone}

Reason for Visit:
${appointment.reason}

═══════════════════════════════════════
Please arrive 10 minutes early.
Bring your insurance card.
Bring a valid ID.
    `;

    window.print();
}

/**
 * Send Appointment Reminder
 */
async function sendReminderNotification(appointmentId) {
    try {
        const appointment = appState.appointments.find(a => a.id === appointmentId);

        if (!appointment) {
            throw new Error('Appointment not found');
        }

        // Simulate sending reminder
        const message = {
            type: 'reminder',
            appointmentId,
            timestamp: new Date(),
            delivery: {
                email: appState.user.email,
                sms: appState.user.phone
            }
        };

        // Send via socket if available
        if (window.socket) {
            window.socket.emit('send_reminder', message);
        }

        showToast('✅ Reminder sent to email and SMS', 'success');
    } catch (error) {
        showToast('❌ Failed to send reminder', 'error');
    }
}

/**
 * Request Prescription Extension
 */
async function requestPrescriptionExtension(medicationId) {
    try {
        const modal = document.getElementById('bookingModal');
        const titleElement = document.querySelector('#bookingTitle');

        titleElement.textContent = 'Request Prescription Extension';

        openModal(modal);

        showToast('📋 Please contact your doctor for prescription extension', 'info');
    } catch (error) {
        showToast('❌ Failed to request extension', 'error');
    }
}

/**
 * Schedule Follow-up Appointment
 */
function scheduleFollowUp(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment) {
        showToast('❌ Appointment not found', 'error');
        return;
    }

    const modal = document.getElementById('bookingModal');
    const titleElement = document.querySelector('#bookingTitle');

    titleElement.textContent = 'Schedule Follow-up Appointment';

    document.getElementById('selectDoctor').value = appointment.doctorId;

    openModal(modal);
}

/**
 * Check Appointment Availability
 */
async function checkAvailability(doctorId) {
    try {
        showLoadingSpinner(true);

        // Simulate API call to check availability
        const availability = {
            doctorId,
            availableSlots: [
                { date: '2026-03-20', time: '10:00', available: true },
                { date: '2026-03-20', time: '11:00', available: true },
                { date: '2026-03-20', time: '14:00', available: true },
                { date: '2026-03-21', time: '09:00', available: true },
                { date: '2026-03-21', time: '10:30', available: true }
            ]
        };

        let availabilityList = `Available Appointments for ${doctorId}:\n\n`;
        availability.availableSlots.forEach(slot => {
            availabilityList += `✓ ${slot.date} at ${slot.time}\n`;
        });

        alert(availabilityList);

        showToast('✅ Availability loaded', 'success');
    } catch (error) {
        showToast('❌ Failed to check availability', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Rate Doctor After Appointment
 */
function rateDoctorAppointment(appointmentId) {
    const appointment = appState.appointments.find(a => a.id === appointmentId);

    if (!appointment || appointment.status !== 'completed') {
        showToast('⚠️ Can only rate completed appointments', 'warning');
        return;
    }

    const rating = prompt('Please rate this appointment (1-5 stars):', '5');

    if (rating && (rating >= 1 && rating <= 5)) {
        try {
            appointment.rating = parseInt(rating);
            showToast(`✅ Thank you for rating this appointment ${rating}⭐`, 'success');
        } catch (error) {
            showToast('❌ Failed to submit rating', 'error');
        }
    }
}

// Initialize appointment features when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setupAppointmentTabs();
});

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        rescheduleAppointment,
        cancelAppointment,
        joinVideoConsultation
    };
}
