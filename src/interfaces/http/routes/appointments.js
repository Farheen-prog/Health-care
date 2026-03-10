/* ===================================
   ROUTE — /api/appointments
   Thin dispatcher — HTTP verbs → controller methods.
   All business logic lives in AppointmentController / use cases.
   =================================== */

const express = require('express');
const router  = express.Router();
const { AppointmentController } = require('../controllers/AppointmentController');

router.get('/',      AppointmentController.getAll);
router.get('/:id',   AppointmentController.getById);
router.post('/',     AppointmentController.create);
router.put('/:id',   AppointmentController.update);
router.delete('/:id', AppointmentController.cancel);

module.exports = router;
