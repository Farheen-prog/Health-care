/* ===================================
   HEALTHCARE SCHEDULER - MAIN APP
   Core Application Logic
   =================================== */

// State Management
const appState = {
    user: {
        id: 'user_123',
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1-234-567-8900',
        role: 'patient'
    },
    appointments: [],
    doctors: [],
    notifications: [],
    isLoggedIn: false
};

// API Configuration
const API_URL = process.env.API_URL || 'http://localhost:5000/api';

/**
 * Make API requests with error handling
 */
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Call Error:', error);
        showToast(`Error: ${error.message}`, 'error');
        throw error;
    }
}

/**
 * Initialize the application
 */
async function initApp() {
    console.log('🚀 Healthcare Scheduler Initializing...');

    // Set up event listeners
    setupNavigation();
    setupModals();
    setupFormHandlers();
    setupRealTimeUpdates();
    setupAccessibility();

    // Load initial data
    await loadAppointments();
    await loadDoctors();

    console.log('✅ Application initialized successfully');
}

/**
 * Setup Navigation
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));

            // Add active class to clicked link
            link.classList.add('active');

            // Scroll to section
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Profile button
    const profileBtn = document.getElementById('profileBtn');
    profileBtn.addEventListener('click', () => {
        showToast(`Welcome, ${appState.user.name}!`, 'info');
    });

    // Notification button
    const notificationBtn = document.getElementById('notificationBtn');
    notificationBtn.addEventListener('click', () => {
        viewNotifications();
    });
}

/**
 * Setup Modal Functionality
 */
function setupModals() {
    const bookingModal = document.getElementById('bookingModal');
    const closeBtn = document.querySelector('.close-btn');
    const cancelBtn = document.getElementById('cancelBooking');

    // Open modal buttons
    const bookAppointmentBtn = document.getElementById('bookAppointmentBtn');
    const newAppointmentBtn = document.getElementById('newAppointmentBtn');

    bookAppointmentBtn.addEventListener('click', () => openModal(bookingModal));
    newAppointmentBtn.addEventListener('click', () => openModal(bookingModal));

    // Close modal
    closeBtn.addEventListener('click', () => closeModal(bookingModal));
    cancelBtn.addEventListener('click', () => closeModal(bookingModal));

    // Close on background click
    window.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            closeModal(bookingModal);
        }
    });
}

/**
 * Open modal with animations
 */
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Focus on first input for accessibility
    const firstInput = modal.querySelector('input, select, textarea');
    if (firstInput) {
        firstInput.focus();
    }
}

/**
 * Close modal with animations
 */
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

/**
 * Setup Form Handlers
 */
function setupFormHandlers() {
    const bookingForm = document.getElementById('bookingForm');
    const profileForm = document.getElementById('profileForm');
    const insuranceForm = document.getElementById('insuranceForm');
    const preferencesForm = document.getElementById('preferencesForm');

    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }

    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }

    if (insuranceForm) {
        insuranceForm.addEventListener('submit', handleInsuranceUpdate);
    }

    if (preferencesForm) {
        preferencesForm.addEventListener('submit', handlePreferencesUpdate);
    }
}

/**
 * Handle Appointment Booking
 */
async function handleBookingSubmit(e) {
    e.preventDefault();

    const bookingData = {
        doctorId: document.getElementById('selectDoctor').value,
        appointmentType: document.getElementById('appointmentType').value,
        preferredDate: document.getElementById('appointmentDate').value,
        preferredTime: document.getElementById('appointmentTime').value,
        reason: document.getElementById('appointmentReason').value,
        userId: appState.user.id
    };

    try {
        showLoadingSpinner(true);

        // Simulate API call
        const appointment = {
            id: 'apt_' + Date.now(),
            ...bookingData,
            status: 'scheduled',
            createdAt: new Date()
        };

        appState.appointments.push(appointment);
        closeModal(document.getElementById('bookingModal'));

        showToast('✅ Appointment booked successfully!', 'success');

        // Reset form
        e.target.reset();

        // Reload appointments
        await loadAppointments();

    } catch (error) {
        console.error('Booking Error:', error);
        showToast('❌ Failed to book appointment', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Handle Profile Update
 */
async function handleProfileUpdate(e) {
    e.preventDefault();

    const formData = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        dob: document.getElementById('dob').value,
        gender: document.getElementById('gender').value
    };

    try {
        // Update local state
        appState.user = { ...appState.user, ...formData };

        showToast('✅ Profile updated successfully', 'success');
    } catch (error) {
        showToast('❌ Failed to update profile', 'error');
    }
}

/**
 * Handle Insurance Update
 */
async function handleInsuranceUpdate(e) {
    e.preventDefault();

    const insuranceData = {
        provider: document.getElementById('insuranceProvider').value,
        policyNumber: document.getElementById('policyNumber').value,
        groupNumber: document.getElementById('groupNumber').value,
        memberId: document.getElementById('memberId').value
    };

    try {
        appState.user.insurance = insuranceData;
        showToast('✅ Insurance information updated', 'success');
    } catch (error) {
        showToast('❌ Failed to update insurance info', 'error');
    }
}

/**
 * Handle Preferences Update
 */
async function handlePreferencesUpdate(e) {
    e.preventDefault();

    const preferences = {
        emailNotif: document.getElementById('emailNotif').checked,
        smsNotif: document.getElementById('smsNotif').checked,
        pushNotif: document.getElementById('pushNotif').checked
    };

    try {
        appState.user.preferences = preferences;
        showToast('✅ Notification preferences saved', 'success');
    } catch (error) {
        showToast('❌ Failed to save preferences', 'error');
    }
}

/**
 * Load Appointments
 */
async function loadAppointments() {
    try {
        // Here you would fetch from API
        // const data = await apiCall('/appointments');
        // appState.appointments = data;

        console.log('📅 Appointments loaded:', appState.appointments);
    } catch (error) {
        console.error('Failed to load appointments:', error);
    }
}

/**
 * Load Doctors Directory
 */
async function loadDoctors() {
    try {
        // Here you would fetch from API
        // const data = await apiCall('/doctors');
        // appState.doctors = data;

        console.log('👨‍⚕️ Doctors loaded');
    } catch (error) {
        console.error('Failed to load doctors:', error);
    }
}

/**
 * Setup Real-time Updates with Socket.IO
 */
function setupRealTimeUpdates() {
    // Check if Socket.IO is loaded
    if (typeof io === 'undefined') {
        console.warn('Socket.IO not loaded. Real-time features disabled.');
        return;
    }

    const socket = io();

    socket.on('connect', () => {
        console.log('✅ Connected to real-time server');
        socket.emit('join_room', { room: appState.user.id });
    });

    socket.on('appointment_update', (data) => {
        console.log('📬 Appointment update:', data);
        showToast(`📬 ${data.message}`, 'info');
        appState.notifications.push(data);
        updateNotificationBadge();
    });

    socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });

    window.socket = socket;
}

/**
 * Show Toast Notifications
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');

    toast.textContent = message;
    toast.className = `toast show ${type}`;

    if (toast.timeout) clearTimeout(toast.timeout);

    toast.timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

/**
 * Show Loading Spinner
 */
function showLoadingSpinner(show) {
    const spinner = document.getElementById('loadingSpinner');
    if (show) {
        spinner.classList.add('active');
    } else {
        spinner.classList.remove('active');
    }
}

/**
 * Update Notification Badge
 */
function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    const unreadCount = appState.notifications.length;
    badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
}

/**
 * View Notifications
 */
function viewNotifications() {
    if (appState.notifications.length === 0) {
        showToast('No new notifications', 'info');
        return;
    }

    let notificationsList = 'Recent Notifications:\n\n';
    appState.notifications.slice(-5).forEach(notif => {
        notificationsList += `• ${notif.message}\n`;
    });

    alert(notificationsList);
}

/**
 * Setup Accessibility Features
 */
function setupAccessibility() {
    // Add ARIA labels and roles
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        if (!btn.getAttribute('aria-label')) {
            const text = btn.textContent || btn.getAttribute('title') || 'Button';
            btn.setAttribute('aria-label', text);
        }
    });

    // Announce dynamic content changes to screen readers
    const announcer = document.createElement('div');
    announcer.id = 'announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.style.position = 'absolute';
    announcer.style.left = '-9999px';
    document.body.appendChild(announcer);

    window.announceToScreenReader = (message) => {
        announcer.textContent = message;
    };

    // Support for keyboard navigation
    setupKeyboardNavigation();
}

/**
 * Setup Keyboard Navigation
 */
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Escape key to close modals
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal.active');
            if (activeModal) {
                closeModal(activeModal);
            }
        }

        // Alt + B to book appointment
        if (e.altKey && e.key === 'b') {
            e.preventDefault();
            openModal(document.getElementById('bookingModal'));
        }

        // Ctrl/Cmd + ? for help
        if ((e.ctrlKey || e.metaKey) && e.key === '?') {
            e.preventDefault();
            showKeyboardShortcuts();
        }
    });
}

/**
 * Show Keyboard Shortcuts
 */
function showKeyboardShortcuts() {
    const shortcuts = `
Keyboard Shortcuts:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Alt + B    : Book an appointment
Escape     : Close modal
Ctrl + ?   : Show this help
Tab        : Navigate elements
Space/Enter: Activate buttons
    `;
    alert(shortcuts);
}

/**
 * Initialize on DOM Ready
 */
document.addEventListener('DOMContentLoaded', initApp);

/**
 * Handle Page Visibility Changes
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('📴 App hidden');
    } else {
        console.log('📱 App visible - checking for updates...');
        loadAppointments();
    }
});

/**
 * Handle Offline/Online Status
 */
window.addEventListener('online', () => {
    showToast('✅ Back online', 'success');
});

window.addEventListener('offline', () => {
    showToast('⚠️ You are offline', 'warning');
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { appState, apiCall };
}
