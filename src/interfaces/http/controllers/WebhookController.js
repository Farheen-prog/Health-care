/* ===================================
   INTERFACE — Webhook Controller
   Translates HTTP request/response to webhook management logic.
   Uses the in-memory store (replace with DB in production).
   =================================== */

const { fireWebhooks } = require('../../../infrastructure/external/webhookService');
const store = require('../../../infrastructure/database/mockStore');

var ALLOWED_EVENTS = [
    'appointment.booked',
    'appointment.cancelled',
    'appointment.rescheduled',
    'payment.received'
];

var WebhookController = {

    list: function (req, res) {
        res.json({
            webhooks: store.webhooks.map(function (w) {
                return { id: w.id, url: w.url, events: w.events, active: w.active, createdAt: w.createdAt };
            }),
            total: store.webhooks.length
        });
    },

    register: function (req, res) {
        try {
            var url    = req.body.url;
            var events = req.body.events;

            if (!url) {
                return res.status(400).json({ error: 'Webhook URL is required' });
            }

            try { new URL(url); } catch (e) {
                return res.status(400).json({ error: 'Invalid webhook URL format' });
            }

            var exists = store.webhooks.find(function (w) { return w.url === url; });
            if (exists) {
                return res.status(409).json({ error: 'Webhook URL already registered', id: exists.id });
            }

            var selectedEvents = Array.isArray(events) && events.length > 0
                ? events.filter(function (e) { return ALLOWED_EVENTS.includes(e); })
                : ALLOWED_EVENTS.slice();

            var webhook = {
                id:        'wh_' + Date.now(),
                url:       url,
                events:    selectedEvents,
                active:    true,
                createdAt: new Date().toISOString()
            };

            store.webhooks.push(webhook);
            console.log('✅ Webhook registered: ' + url);

            res.status(201).json({ message: 'Webhook registered successfully', webhook: webhook });
        } catch (err) {
            res.status(500).json({ error: 'Failed to register webhook' });
        }
    },

    remove: function (req, res) {
        var index = store.webhooks.findIndex(function (w) { return w.id === req.params.id; });
        if (index === -1) {
            return res.status(404).json({ error: 'Webhook not found' });
        }
        store.webhooks.splice(index, 1);
        res.json({ message: 'Webhook removed successfully' });
    },

    test: async function (req, res) {
        try {
            var url = req.body.url;
            if (!url) return res.status(400).json({ error: 'url is required' });

            var results = await fireWebhooks('webhook.test', {
                message: 'Test webhook from Healthcare Scheduler',
                sentAt:  new Date().toISOString()
            });

            res.json({ message: 'Test webhook sent', url: url, results: results });
        } catch (err) {
            res.status(500).json({ error: 'Webhook test failed: ' + err.message });
        }
    },

    events: function (req, res) {
        res.json({
            events: [
                { name: 'appointment.booked',      description: 'Fired when a new appointment is booked' },
                { name: 'appointment.cancelled',   description: 'Fired when an appointment is cancelled' },
                { name: 'appointment.rescheduled', description: 'Fired when an appointment is rescheduled' },
                { name: 'payment.received',        description: 'Fired when a payment is processed' },
                { name: 'webhook.test',            description: 'Fired when testing a webhook endpoint' }
            ]
        });
    }
};

module.exports = { WebhookController };
