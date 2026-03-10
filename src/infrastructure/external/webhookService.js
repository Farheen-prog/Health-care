/* ===================================
   INFRASTRUCTURE — Webhook Service
   Outgoing HTTP/HTTPS delivery engine.
   No framework dependencies — pure Node.js http/https.
   =================================== */

const https = require('https');
const http  = require('http');
const { URL } = require('url');

/**
 * Send a single webhook POST request to the given URL.
 * @param {string} webhookUrl
 * @param {object} payload
 * @returns {Promise<{statusCode: number, body: string}>}
 */
function sendWebhook(webhookUrl, payload) {
    return new Promise(function (resolve, reject) {
        try {
            var url  = new URL(webhookUrl);
            var data = JSON.stringify(payload);

            var options = {
                hostname: url.hostname,
                port:     url.port || (url.protocol === 'https:' ? 443 : 80),
                path:     url.pathname + url.search,
                method:   'POST',
                headers: {
                    'Content-Type':           'application/json',
                    'Content-Length':         Buffer.byteLength(data),
                    'X-Healthcare-Webhook':   '1',
                    'X-Webhook-Timestamp':    Date.now().toString()
                }
            };

            var transport = url.protocol === 'https:' ? https : http;

            var req = transport.request(options, function (res) {
                var body = '';
                res.on('data', function (chunk) { body += chunk; });
                res.on('end', function () {
                    console.log('✅ Webhook sent to ' + webhookUrl + ' — Status: ' + res.statusCode);
                    resolve({ statusCode: res.statusCode, body: body });
                });
            });

            req.on('error', function (err) {
                console.error('❌ Webhook failed for ' + webhookUrl + ':', err.message);
                reject(err);
            });

            req.setTimeout(5000, function () {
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
 * Fire all configured webhook URLs for a given event.
 * URLs are read from env vars: WEBHOOK_URL (comma-separated) and WEBHOOK_URL_1..10.
 * Uses Promise.allSettled — individual failures do not block others.
 *
 * @param {string} event   e.g. 'appointment.booked'
 * @param {object} data    Event-specific payload
 */
async function fireWebhooks(event, data) {
    var payload = {
        event:     event,
        timestamp: new Date().toISOString(),
        data:      data
    };

    console.log('🔔 Firing webhook event: ' + event);

    var webhookUrls = [];

    if (process.env.WEBHOOK_URL) {
        process.env.WEBHOOK_URL.split(',').forEach(function (url) {
            var trimmed = url.trim();
            if (trimmed) webhookUrls.push(trimmed);
        });
    }

    for (var i = 1; i <= 10; i++) {
        var envUrl = process.env['WEBHOOK_URL_' + i];
        if (envUrl && envUrl.trim()) webhookUrls.push(envUrl.trim());
    }

    if (webhookUrls.length === 0) {
        console.log('ℹ️  No webhook URLs configured. Add WEBHOOK_URL to .env to enable.');
        return [];
    }

    var results = await Promise.allSettled(
        webhookUrls.map(function (url) { return sendWebhook(url, payload); })
    );

    results.forEach(function (result, index) {
        if (result.status === 'rejected') {
            var msg = result.reason ? result.reason.message : 'Unknown error';
            console.error('❌ Webhook ' + (index + 1) + ' failed: ' + msg);
        }
    });

    return results;
}

// ── Event helper functions ─────────────────────────────────────────────────

async function webhookAppointmentBooked(appointment) {
    return fireWebhooks('appointment.booked', {
        appointmentId:   appointment.id,
        patientName:     appointment.patientName,
        patientEmail:    appointment.patientEmail,
        patientPhone:    appointment.patientPhone,
        doctorName:      appointment.doctorName,
        doctorSpecialty: appointment.doctorSpecialty,
        appointmentDate: appointment.date,
        appointmentTime: appointment.time,
        type:            appointment.type,
        reason:          appointment.reason || '',
        price:           appointment.price  || 0,
        status:          appointment.status
    });
}

async function webhookAppointmentCancelled(appointment) {
    return fireWebhooks('appointment.cancelled', {
        appointmentId:   appointment.id,
        patientName:     appointment.patientName,
        patientEmail:    appointment.patientEmail,
        doctorName:      appointment.doctorName,
        appointmentDate: appointment.date,
        appointmentTime: appointment.time,
        cancelledAt:     new Date().toISOString()
    });
}

async function webhookAppointmentRescheduled(appointment) {
    return fireWebhooks('appointment.rescheduled', {
        appointmentId:   appointment.id,
        patientName:     appointment.patientName,
        doctorName:      appointment.doctorName,
        newDate:         appointment.date,
        newTime:         appointment.time,
        rescheduledAt:   new Date().toISOString()
    });
}

async function webhookPaymentReceived(payment) {
    return fireWebhooks('payment.received', {
        appointmentId: payment.appointmentId,
        amount:        payment.amount,
        currency:      payment.currency || 'USD',
        patientName:   payment.patientName,
        receivedAt:    new Date().toISOString()
    });
}

module.exports = {
    sendWebhook,
    fireWebhooks,
    webhookAppointmentBooked,
    webhookAppointmentCancelled,
    webhookAppointmentRescheduled,
    webhookPaymentReceived
};
