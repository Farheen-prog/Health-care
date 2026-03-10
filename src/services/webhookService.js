/*
 * ⚠️  DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 *
 * New location: src/infrastructure/external/webhookService.js
 *
 * This file is kept for reference only and is NOT imported by any active code.
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

/**
 * Send a webhook POST request to a given URL
 */
async function sendWebhook(webhookUrl, payload) {
    return new Promise((resolve, reject) => {
        try {
            const url = new URL(webhookUrl);
            const data = JSON.stringify(payload);

            const options = {
                hostname: url.hostname,
                port: url.port || (url.protocol === 'https:' ? 443 : 80),
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data),
                    'X-Healthcare-Webhook': '1',
                    'X-Webhook-Timestamp': Date.now().toString()
                }
            };

            const transport = url.protocol === 'https:' ? https : http;

            const req = transport.request(options, (res) => {
                let responseData = '';
                res.on('data', chunk => responseData += chunk);
                res.on('end', () => {
                    console.log(`✅ Webhook sent to ${webhookUrl} — Status: ${res.statusCode}`);
                    resolve({ statusCode: res.statusCode, body: responseData });
                });
            });

            req.on('error', (err) => {
                console.error(`❌ Webhook failed for ${webhookUrl}:`, err.message);
                reject(err);
            });

            req.setTimeout(5000, () => {
                req.destroy();
                reject(new Error('Webhook request timed out'));
            });

            req.write(data);
            req.end();
        } catch (err) {
            console.error('❌ Invalid webhook URL:', webhookUrl, err.message);
            reject(err);
        }
    });
}

/**
 * Fire all registered webhooks for a given event
 * Reads webhook URLs from environment variables
 */
async function fireWebhooks(event, data) {
    const payload = {
        event,
        timestamp: new Date().toISOString(),
        data
    };

    console.log(`🔔 Firing webhook event: ${event}`);

    // Collect all webhook URLs from env (comma-separated or indexed)
    const webhookUrls = [];

    if (process.env.WEBHOOK_URL) {
        process.env.WEBHOOK_URL.split(',').forEach(url => {
            const trimmed = url.trim();
            if (trimmed) webhookUrls.push(trimmed);
        });
    }

    // Also support WEBHOOK_URL_1, WEBHOOK_URL_2, etc.
    for (let i = 1; i <= 10; i++) {
        const url = process.env[`WEBHOOK_URL_${i}`];
        if (url && url.trim()) webhookUrls.push(url.trim());
    }

    if (webhookUrls.length === 0) {
        console.log('ℹ️  No webhook URLs configured. Add WEBHOOK_URL to .env to enable.');
        return;
    }

    // Send all webhooks in parallel, don't fail on individual errors
    const results = await Promise.allSettled(
        webhookUrls.map(url => sendWebhook(url, payload))
    );

    results.forEach((result, i) => {
        if (result.status === 'rejected') {
            const errMsg = result.reason ? result.reason.message : 'Unknown error';
            console.error(`❌ Webhook ${i + 1} failed:`, errMsg);
        }
    });
}

// ==================== EVENT HELPERS ====================

async function webhookAppointmentBooked(appointment) {
    await fireWebhooks('appointment.booked', {
        appointmentId: appointment.id,
        patientName: appointment.patientName,
        patientEmail: appointment.patientEmail,
        patientPhone: appointment.patientPhone,
        doctorName: appointment.doctorName,
        doctorSpecialty: appointment.doctorSpecialty,
        appointmentDate: appointment.appointmentDate || appointment.date,
        appointmentTime: appointment.appointmentTime || appointment.time,
        reason: appointment.reason || '',
        price: appointment.price || 0,
        status: 'confirmed'
    });
}

async function webhookAppointmentCancelled(appointment) {
    await fireWebhooks('appointment.cancelled', {
        appointmentId: appointment.id,
        patientName: appointment.patientName,
        patientEmail: appointment.patientEmail,
        doctorName: appointment.doctorName,
        appointmentDate: appointment.appointmentDate || appointment.date,
        appointmentTime: appointment.appointmentTime || appointment.time,
        cancelledAt: new Date().toISOString()
    });
}

async function webhookAppointmentRescheduled(appointment) {
    await fireWebhooks('appointment.rescheduled', {
        appointmentId: appointment.id,
        patientName: appointment.patientName,
        patientEmail: appointment.patientEmail,
        doctorName: appointment.doctorName,
        newDate: appointment.appointmentDate,
        newTime: appointment.appointmentTime,
        rescheduledAt: new Date().toISOString()
    });
}

async function webhookPaymentReceived(payment) {
    await fireWebhooks('payment.received', {
        appointmentId: payment.appointmentId,
        patientEmail: payment.patientEmail,
        amount: payment.amount,
        currency: payment.currency || 'INR',
        paymentMethod: payment.paymentMethod || 'online',
        paidAt: new Date().toISOString()
    });
}

module.exports = {
    fireWebhooks,
    webhookAppointmentBooked,
    webhookAppointmentCancelled,
    webhookAppointmentRescheduled,
    webhookPaymentReceived
};
