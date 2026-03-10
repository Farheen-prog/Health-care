/*
 * ⚠️  DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 *
 * New location:  src/interfaces/http/routes/appointments.js
 * Controller:    src/interfaces/http/controllers/AppointmentController.js
 * Use cases:     src/application/usecases/appointments/
 *
 * This file is kept for reference only and is NOT imported by server.js.
 *
 * DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 */

const express = require('express');
const router = express.Router();
const { webhookAppointmentBooked, webhookAppointmentCancelled, webhookAppointmentRescheduled } = require('../services/webhookService');

/**
 * GET /api/appointments
 * Get all appointments for a user
 */
router.get('/', (req, res) => {
    try {
        const appointments = [
            {
                id: 'apt_001',
                doctorId: 'dr_001',
                date: '2026-03-20',
                time: '14:30',
                status: 'scheduled',
                type: 'video'
            },
            {
                id: 'apt_002',
                doctorId: 'dr_002',
                date: '2026-03-25',
                time: '10:00',
                status: 'scheduled',
                type: 'in-person'
            }
        ];

        res.json({
            appointments,
            total: appointments.length
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

/**
 * GET /api/appointments/:id
 * Get specific appointment details
 */
router.get('/:id', (req, res) => {
    try {
        const appointment = {
            id: req.params.id,
            doctorId: 'dr_001',
            date: '2026-03-20',
            time: '14:30',
            status: 'scheduled',
            type: 'video',
            reason: 'Follow-up consultation'
        };

        res.json(appointment);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch appointment' });
    }
});

/**
 * POST /api/appointments
 * Create a new appointment
 */
router.post('/', (req, res) => {
    try {
        const { doctorId, date, time, type, reason } = req.body;

        if (!doctorId || !date || !time || !type) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const newAppointment = {
            id: 'apt_' + Date.now(),
            doctorId,
            patientName: req.body.patientName || 'Patient',
            patientEmail: req.body.patientEmail || '',
            patientPhone: req.body.patientPhone || '',
            doctorName: req.body.doctorName || '',
            doctorSpecialty: req.body.doctorSpecialty || '',
            date,
            time,
            appointmentDate: date,
            appointmentTime: time,
            type,
            reason: reason || '',
            price: req.body.price || 0,
            status: 'confirmed',
            createdAt: new Date()
        };

        // Fire webhook asynchronously (don't block response)
        webhookAppointmentBooked(newAppointment).catch(err =>
            console.error('Webhook error (booked):', err.message)
        );

        res.status(201).json({
            message: 'Appointment created successfully',
            appointment: newAppointment
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create appointment' });
    }
}); 

/**
 * PUT /api/appointments/:id
 * Update appointment
 */
router.put('/:id', (req, res) => {
    try {
        const { date, time, type, reason } = req.body;

        const updatedAppointment = {
            id: req.params.id,
            date: date || '2026-03-20',
            time: time || '14:30',
            type: type || 'video',
            reason: reason || '',
            updatedAt: new Date()
        };

        res.json({
            message: 'Appointment updated successfully',
            appointment: updatedAppointment
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update appointment' });
    }
});

/**
 * DELETE /api/appointments/:id
 * Cancel appointment
 */
router.delete('/:id', (req, res) => {
    try {
        const cancelledAppointment = {
            id: req.params.id,
            patientName: req.body.patientName || '',
            patientEmail: req.body.patientEmail || '',
            doctorName: req.body.doctorName || '',
            appointmentDate: req.body.date || '',
            appointmentTime: req.body.time || ''
        };

        // Fire webhook asynchronously
        webhookAppointmentCancelled(cancelledAppointment).catch(err =>
            console.error('Webhook error (cancelled):', err.message)
        );

        res.json({
            message: 'Appointment cancelled successfully',
            appointmentId: req.params.id,
            cancelledAt: new Date()
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to cancel appointment' });
    }
});

/**
 * POST /api/appointments/:id/reschedule
 * Reschedule appointment
 */
router.post('/:id/reschedule', (req, res) => {
    try {
        const { newDate, newTime } = req.body;

        res.json({
            message: 'Appointment rescheduled successfully',
            appointmentId: req.params.id,
            newDate,
            newTime,
            rescheduledAt: new Date()
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to reschedule appointment' });
    }
});

/**
 * GET /api/appointments/:id/availability
 * Check doctor availability
 */
router.get('/:id/availability', (req, res) => {
    try {
        const availability = {
            doctorId: req.params.id,
            availableSlots: [
                { date: '2026-03-20', time: '10:00', available: true },
                { date: '2026-03-20', time: '11:00', available: true },
                { date: '2026-03-20', time: '14:00', available: true },
                { date: '2026-03-21', time: '09:00', available: true }
            ]
        };

        res.json(availability);
    } catch (error) {
        res.status(500).json({ error: 'Failed to check availability' });
    }
});

module.exports = router;
