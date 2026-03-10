/* ===================================
   ROUTE — /api/webhooks
   Thin dispatcher — HTTP verbs → controller methods.
   All business logic lives in WebhookController.
   =================================== */

const express = require('express');
const router  = express.Router();
const { WebhookController } = require('../controllers/WebhookController');

router.get('/',           WebhookController.list);
router.post('/register',  WebhookController.register);
router.delete('/:id',     WebhookController.remove);
router.post('/test',      WebhookController.test);
router.get('/events',     WebhookController.events);

module.exports = router;
