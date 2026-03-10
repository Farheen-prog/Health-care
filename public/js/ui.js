/* ===================================
   USER INTERFACE & UTILITIES
   UI Interactions, File Handling, etc.
   =================================== */

/**
 * Setup File Upload for Medical Records
 */
function setupFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');

    if (!uploadArea) return;

    // Click to upload
    uploadBtn.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });
}

/**
 * Handle File Uploads
 */
async function handleFiles(files) {
    if (files.length === 0) return;

    try {
        showLoadingSpinner(true);

        const uploadedFiles = document.getElementById('uploadedFiles');
        let filesHtml = '';

        for (let file of files) {
            // Validate file
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                showToast(`❌ File ${file.name} is too large (max 10MB)`, 'error');
                continue;
            }

            // Add file to display
            filesHtml += `
                <div class="file-item" data-filename="${file.name}">
                    <span>📄</span>
                    <p>${file.name}</p>
                    <small>${(file.size / 1024).toFixed(2)} KB</small>
                    <button type="button" class="btn btn-small btn-danger" onclick="removeFile('${file.name}')">Remove</button>
                </div>
            `;

            // Simulate file upload
            await uploadFileToCloud(file);
        }

        if (filesHtml) {
            uploadedFiles.innerHTML += filesHtml;
            showToast(`✅ ${files.length} file(s) uploaded successfully`, 'success');
        }

    } catch (error) {
        showToast('❌ Failed to upload files', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Remove Uploaded File
 */
function removeFile(filename) {
    const fileItem = document.querySelector(`[data-filename="${filename}"]`);
    if (fileItem) {
        fileItem.remove();
        showToast(`✅ ${filename} removed`, 'success');
    }
}

/**
 * Simulate Cloud Upload (AWS S3)
 */
async function uploadFileToCloud(file) {
    return new Promise((resolve, reject) => {
        // Simulate upload delay
        setTimeout(() => {
            console.log(`Uploaded: ${file.name} to cloud storage`);
            resolve({
                filename: file.name,
                size: file.size,
                uploadedAt: new Date(),
                url: `https://s3.amazonaws.com/healthcare-scheduler/${file.name}`
            });
        }, 1500);
    });
}

/**
 * Setup Payment Processing
 */
function setupPaymentMethods() {
    const addPaymentBtn = document.getElementById('addPaymentBtn');

    if (addPaymentBtn) {
        addPaymentBtn.addEventListener('click', () => {
            addPaymentMethod();
        });
    }
}

/**
 * Add New Payment Method
 */
function addPaymentMethod() {
    const cardNumber = prompt('Enter card number (16 digits):');

    if (!cardNumber || cardNumber.length !== 16 || isNaN(cardNumber)) {
        showToast('❌ Invalid card number', 'error');
        return;
    }

    const expiryMonth = prompt('Expiry Month (MM):');
    const expiryYear = prompt('Expiry Year (YY):');

    if (!expiryMonth || !expiryYear) {
        return;
    }

    const cvv = prompt('CVV (3 digits):');

    if (!cvv || cvv.length !== 3 || isNaN(cvv)) {
        showToast('❌ Invalid CVV', 'error');
        return;
    }

    try {
        showLoadingSpinner(true);

        // Simulate payment processing via Stripe
        const lastFourDigits = cardNumber.slice(-4);
        const cardType = getCardType(cardNumber[0]);

        const paymentMethod = {
            id: 'pm_' + Date.now(),
            type: cardType,
            lastFour: lastFourDigits,
            expiry: `${expiryMonth}/${expiryYear}`,
            isDefault: false
        };

        // Add to user's payment methods
        if (!appState.user.paymentMethods) {
            appState.user.paymentMethods = [];
        }

        appState.user.paymentMethods.push(paymentMethod);

        showToast(`✅ ${cardType} card ending in ${lastFourDigits} added successfully`, 'success');

    } catch (error) {
        showToast('❌ Failed to add payment method', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Detect Card Type
 */
function getCardType(firstDigit) {
    const cardTypes = {
        '4': '💳 VISA',
        '5': '💳 Mastercard',
        '3': '💳 American Express',
        '6': '💳 Discover'
    };
    return cardTypes[firstDigit] || '💳 Card';
}

/**
 * Process Payment for Appointment
 */
async function processPayment(appointmentId, amount) {
    try {
        showLoadingSpinner(true);

        // Simulate Stripe payment processing
        const paymentResult = {
            appointmentId,
            amount,
            currency: 'USD',
            status: 'succeeded',
            transactionId: 'txn_' + Date.now(),
            timestamp: new Date()
        };

        console.log('Payment processed:', paymentResult);

        showToast(`✅ Payment of $${amount} processed successfully`, 'success');

        return paymentResult;

    } catch (error) {
        showToast('❌ Payment failed', 'error');
        throw error;
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Setup Health Metrics Display
 */
function setupHealthMetrics() {
    const healthMetrics = {
        bloodPressure: '120/80',
        heartRate: '72 bpm',
        temperature: '98.6°F',
        oxygenLevel: '98%',
        weight: '165 lbs',
        bmi: '22.5 (Normal)'
    };

    return healthMetrics;
}

/**
 * Log Health Metrics
 */
function logHealthMetric(metricType, value) {
    if (!appState.user.healthMetrics) {
        appState.user.healthMetrics = [];
    }

    const metric = {
        id: 'metric_' + Date.now(),
        type: metricType,
        value,
        timestamp: new Date(),
        unit: getMetricUnit(metricType)
    };

    appState.user.healthMetrics.push(metric);
    showToast(`✅ ${metricType} recorded: ${value}`, 'success');

    return metric;
}

/**
 * Get Metric Unit
 */
function getMetricUnit(metricType) {
    const units = {
        'bloodPressure': 'mmHg',
        'heartRate': 'bpm',
        'temperature': '°F',
        'oxygenLevel': '%',
        'weight': 'lbs',
        'glucose': 'mg/dL'
    };
    return units[metricType] || '';
}

/**
 * Export Health Data as PDF
 */
function exportHealthDataAsPDF() {
    try {
        showLoadingSpinner(true);

        const healthData = `
PATIENT HEALTH RECORD
════════════════════════════════════════

Patient: ${appState.user.name}
Email: ${appState.user.email}
DOB: ${appState.user.dob || 'Not specified'}

╔════════════════════════════════════════╗
║        CURRENT HEALTH METRICS          ║
╚════════════════════════════════════════╝

Blood Pressure: 120/80 mmHg
Heart Rate: 72 bpm
Temperature: 98.6°F
Oxygen Level: 98%
Weight: 165 lbs
BMI: 22.5 (Normal)

╔════════════════════════════════════════╗
║        ACTIVE PRESCRIPTIONS            ║
╚════════════════════════════════════════╝

1. Atorvastatin 20mg - Once daily
2. Lisinopril 10mg - Once daily

╔════════════════════════════════════════╗
║        ALLERGIES & CONDITIONS          ║
╚════════════════════════════════════════╝

Allergies: Penicillin (Severe), Shellfish (Moderate)
Chronic Conditions: Hypertension, High Cholesterol

════════════════════════════════════════
Document generated on ${new Date().toLocaleString()}
        `;

        // Create and download
        const blob = new Blob([healthData], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `health-record-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        showToast('✅ Health data exported successfully', 'success');

    } catch (error) {
        showToast('❌ Failed to export health data', 'error');
    } finally {
        showLoadingSpinner(false);
    }
}

/**
 * Setup Prescription Management
 */
function setupPrescriptionManagement() {
    // Add event listeners to prescription buttons
    const prescriptionButtons = document.querySelectorAll('[data-action="prescription"]');

    prescriptionButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const medicationId = e.target.dataset.medicationId;
            managePrescription(medicationId);
        });
    });
}

/**
 * Manage Prescription
 */
function managePrescription(medicationId) {
    const actions = `
Prescription Management:
1. Request Refill
2. Request Extension
3. Contact Pharmacy
4. View Details

Select action:
    `;

    const action = prompt(actions);

    switch (action) {
        case '1':
            requestPrescriptionRefill(medicationId);
            break;
        case '2':
            requestPrescriptionExtension(medicationId);
            break;
        case '3':
            contactPharmacy();
            break;
        case '4':
            viewPrescriptionDetails(medicationId);
            break;
    }
}

/**
 * Request Prescription Refill
 */
function requestPrescriptionRefill(medicationId) {
    try {
        const refillRequest = {
            id: 'refill_' + Date.now(),
            medicationId,
            status: 'pending',
            requestedAt: new Date()
        };

        if (!appState.user.prescriptionRequests) {
            appState.user.prescriptionRequests = [];
        }

        appState.user.prescriptionRequests.push(refillRequest);

        showToast('✅ Prescription refill requested. Your pharmacy will be notified.', 'success');
    } catch (error) {
        showToast('❌ Failed to request refill', 'error');
    }
}

/**
 * Contact Pharmacy
 */
function contactPharmacy() {
    const pharmacyInfo = `
Contact Your Pharmacy:
━━━━━━━━━━━━━━━━━━━━━━━━━━━

Name: City Pharmacy
Address: 123 Main St, City, State 12345
Phone: +1-555-9999
Website: www.citypharmacy.com

Hours:
Mon-Fri: 9 AM - 8 PM
Sat: 9 AM - 5 PM
Sun: 10 AM - 4 PM
    `;

    alert(pharmacyInfo);
}

/**
 * View Prescription Details
 */
function viewPrescriptionDetails(medicationId) {
    const details = `
Prescription Details
━━━━━━━━━━━━━━━━━━━━━━━━━━━

Medication ID: ${medicationId}
Status: Active
Refills Remaining: 3

This is a sample prescription detail view.
In production, this would pull from the database.
    `;

    alert(details);
}

/**
 * Share Health Records with Doctor
 */
function shareHealthRecords(doctorId) {
    try {
        const doctor = getDoctorDetails(doctorId);

        if (!doctor) {
            showToast('❌ Doctor not found', 'error');
            return;
        }

        const sharing = {
            id: 'share_' + Date.now(),
            doctorId,
            dataShared: ['medical_history', 'labs', 'medications', 'allergies'],
            sharedAt: new Date(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
        };

        if (!appState.user.dataSharing) {
            appState.user.dataSharing = [];
        }

        appState.user.dataSharing.push(sharing);

        showToast(`✅ Health records shared with ${doctor.name} for 30 days`, 'success');

    } catch (error) {
        showToast('❌ Failed to share records', 'error');
    }
}

/**
 * Emergency Contact Setup
 */
function setupEmergencyContact() {
    const name = prompt('Emergency Contact Name:');
    if (!name) return;

    const phone = prompt('Emergency Contact Phone:');
    if (!phone) return;

    const relationship = prompt('Relationship to Patient:');
    if (!relationship) return;

    appState.user.emergencyContact = {
        name,
        phone,
        relationship
    };

    showToast('✅ Emergency contact saved successfully', 'success');
}

/**
 * Initialize UI Components
 */
document.addEventListener('DOMContentLoaded', () => {
    setupFileUpload();
    setupPaymentMethods();
    setupPrescriptionManagement();
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleFiles,
        processPayment,
        logHealthMetric
    };
}
