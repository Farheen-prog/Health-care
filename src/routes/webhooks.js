/*
 * ⚠️  DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 *
 * New location:  src/interfaces/http/routes/webhooks.js
 * Controller:    src/interfaces/http/controllers/WebhookController.js
 * Service:       src/infrastructure/external/webhookService.js
 *
 * This file is kept for reference only and is NOT imported by server.js.
 */

const express = require('express');
const router = express.Router();
const { fireWebhooks } = require('../services/webhookService');

// In-memory store for registered webhooks (use DB in production)
const registeredWebhooks = [];

/**
 * GET /api/webhooks
 * List all registered webhooks
 */
router.get('/', (req, res) => {
    res.json({
        webhooks: registeredWebhooks.map(w => ({
            id: w.id,
            url: w.url,
            events: w.events,
            active: w.active,
            createdAt: w.createdAt
        })),
        total: registeredWebhooks.length
    });
});

/**
 * POST /api/webhooks/register
 * Register a new webhook URL for specific events
 * Body: { url, events: ['appointment.booked', 'appointment.cancelled', ...] }
 */
router.post('/register', (req, res) => {
    try {
        const { url, events } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'Webhook URL is required' });
        }

        // Validate URL format
        try {
            new URL(url);
        } catch {
            return res.status(400).json({ error: 'Invalid webhook URL format' });
        }

        const allowedEvents = [
            'appointment.booked',
            'appointment.cancelled',
            'appointment.rescheduled',
            'payment.received'
        ];

        const selectedEvents = Array.isArray(events) && events.length > 0
            ? events.filter(e => allowedEvents.includes(e))
            : allowedEvents;

        // Check for duplicate
        const exists = registeredWebhooks.find(w => w.url === url);
        if (exists) {
            return res.status(409).json({ error: 'Webhook URL already registered', id: exists.id });
        }

        const webhook = {
            id: 'wh_' + Date.now(),
            url,
            events: selectedEvents,
            active: true,
            createdAt: new Date().toISOString()
        };

        registeredWebhooks.push(webhook);

        console.log(`✅ Webhook registered: ${url} for events: ${selectedEvents.join(', ')}`);

        res.status(201).json({
            message: 'Webhook registered successfully',
            webhook: {
                id: webhook.id,
                url: webhook.url,
                events: webhook.events,
                active: webhook.active
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to register webhook' });
    }
});

/**
 * DELETE /api/webhooks/:id
 * Remove a registered webhook
 */
router.delete('/:id', (req, res) => {
    const index = registeredWebhooks.findIndex(w => w.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Webhook not found' });
    }
    registeredWebhooks.splice(index, 1);
    res.json({ message: 'Webhook removed successfully' });
});

/**
 * POST /api/webhooks/test
 * Test your webhook URL with a sample payload
 * Body: { url }
 */
router.post('/test', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        // Temporarily set env for this test
        const originalUrl = process.env.WEBHOOK_URL;
        process.env.WEBHOOK_URL = url;

        await fireWebhooks('webhook.test', {
            message: 'This is a test event from Healthcare Scheduler',
            testAt: new Date().toISOString()
        });

        process.env.WEBHOOK_URL = originalUrl;

        res.json({ message: `Test webhook sent to ${url}` });
    } catch (error) {
        res.status(500).json({ error: 'Failed to send test webhook', details: error.message });
    }
});

/**
 * GET /api/webhooks/events
 * List all supported webhook events
 */
router.get('/events', (req, res) => {
    res.json({
        events: [
            { name: 'appointment.booked', description: 'Fired when a new appointment is booked' },
            { name: 'appointment.cancelled', description: 'Fired when an appointment is cancelled' },
            { name: 'appointment.rescheduled', description: 'Fired when an appointment is rescheduled' },
            { name: 'payment.received', description: 'Fired when payment is received for an appointment' },
            { name: 'webhook.test', description: 'Test event to verify webhook endpoint' }
        ]
    });
});

module.exports = router;
