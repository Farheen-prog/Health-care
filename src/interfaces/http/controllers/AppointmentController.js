/* ===================================
   INTERFACE — Appointment Controller
   Translates HTTP request/response to use-case calls.
   No business logic here — only HTTP concerns.
   =================================== */

const { BookAppointmentUseCase }   = require('../../../application/usecases/appointments/BookAppointmentUseCase');
const { CancelAppointmentUseCase } = require('../../../application/usecases/appointments/CancelAppointmentUseCase');
const { GetAppointmentsUseCase }   = require('../../../application/usecases/appointments/GetAppointmentsUseCase');
const { webhookAppointmentBooked, webhookAppointmentCancelled } = require('../../../infrastructure/external/webhookService');

var bookUseCase   = new BookAppointmentUseCase();
var cancelUseCase = new CancelAppointmentUseCase();
var getUseCase    = new GetAppointmentsUseCase();

var AppointmentController = {

    getAll: function (req, res) {
        try {
            var appointments = getUseCase.getAll(req.query.patientId);
            res.json({ appointments: appointments, total: appointments.length });
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch appointments' });
        }
    },

    getById: function (req, res) {
        try {
            var appointment = getUseCase.getById(req.params.id);
            res.json(appointment);
        } catch (err) {
            var status = err.message.includes('not found') ? 404 : 500;
            res.status(status).json({ error: err.message });
        }
    },

    create: function (req, res) {
        try {
            var body = req.body;
            var appointment = bookUseCase.execute({
                doctorId:        body.doctorId,
                patientId:       body.patientId       || null,
                date:            body.date,
                time:            body.time,
                type:            body.type,
                reason:          body.reason          || '',
                patientName:     body.patientName     || '',
                patientEmail:    body.patientEmail    || '',
                patientPhone:    body.patientPhone    || '',
                doctorName:      body.doctorName      || '',
                doctorSpecialty: body.doctorSpecialty || '',
                price:           body.price           || 0
            });

            webhookAppointmentBooked(appointment).catch(function (err) {
                console.error('Webhook error (booked):', err.message);
            });

            res.status(201).json({ message: 'Appointment booked successfully', appointment: appointment });
        } catch (err) {
            var status = err.message.includes('Missing') ? 400 : 500;
            res.status(status).json({ error: err.message });
        }
    },

    update: function (req, res) {
        try {
            var body = req.body;
            var updated = {
                id:        req.params.id,
                date:      body.date   || '',
                time:      body.time   || '',
                type:      body.type   || '',
                reason:    body.reason || '',
                updatedAt: new Date().toISOString()
            };
            res.json({ message: 'Appointment updated successfully', appointment: updated });
        } catch (err) {
            res.status(500).json({ error: 'Failed to update appointment' });
        }
    },

    cancel: function (req, res) {
        try {
            var cancelled = cancelUseCase.execute(req.params.id);
            webhookAppointmentCancelled(cancelled).catch(function (err) {
                console.error('Webhook error (cancelled):', err.message);
            });
            res.json({ message: 'Appointment cancelled successfully', appointmentId: req.params.id });
        } catch (err) {
            var status = err.message.includes('not found') ? 404 : 500;
            res.status(status).json({ error: err.message });
        }
    }
};

module.exports = { AppointmentController };
