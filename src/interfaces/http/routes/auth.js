/* ===================================
   ROUTE — /api/auth
   Thin dispatcher — HTTP verbs → controller methods.
   All business logic lives in AuthController / use cases.
   =================================== */

const express = require('express');
const router  = express.Router();
const { AuthController } = require('../controllers/AuthController');

router.post('/register', AuthController.register);
router.post('/login',    AuthController.login);

module.exports = router;
