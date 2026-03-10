/* ===================================
   ROUTE — /api/doctors
   Thin dispatcher — HTTP verbs → controller methods.
   All business logic lives in DoctorController / use cases.
   =================================== */

const express = require('express');
const router  = express.Router();
const { DoctorController } = require('../controllers/DoctorController');

router.get('/',     DoctorController.getAll);
router.get('/:id',  DoctorController.getById);

module.exports = router;
