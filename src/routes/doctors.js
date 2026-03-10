/*
 * ⚠️  DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 *
 * New location:  src/interfaces/http/routes/doctors.js
 * Controller:    src/interfaces/http/controllers/DoctorController.js
 * Use cases:     src/application/usecases/doctors/
 *
 * This file is kept for reference only and is NOT imported by server.js.
 */

const express = require('express');
const router = express.Router();

/**
 * GET /api/doctors
 * Get all doctors with optional filtering
 */
router.get('/', (req, res) => {
    try {
        const { specialty, rating, name } = req.query;

        const doctors = [
            {
                id: 'dr_001',
                name: 'Dr. Sarah Johnson',
                specialty: 'Cardiology',
                experience: 12,
                rating: 4.8,
                reviews: 245,
                inPersonFee: 150,
                videoFee: 100
            },
            {
                id: 'dr_002',
                name: 'Dr. Michael Chen',
                specialty: 'Dermatology',
                experience: 8,
                rating: 4.9,
                reviews: 312,
                inPersonFee: 120,
                videoFee: 80
            }
        ];

        // Apply filters
        let filtered = doctors;

        if (specialty) {
            filtered = filtered.filter(d => 
                d.specialty.toLowerCase().includes(specialty.toLowerCase())
            );
        }

        if (name) {
            filtered = filtered.filter(d => 
                d.name.toLowerCase().includes(name.toLowerCase())
            );
        }

        res.json({
            doctors: filtered,
            total: filtered.length
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
});

/**
 * GET /api/doctors/:id
 * Get doctor profile
 */
router.get('/:id', (req, res) => {
    try {
        const doctor = {
            id: req.params.id,
            name: 'Dr. Sarah Johnson',
            specialty: 'Cardiology',
            experience: 12,
            rating: 4.8,
            reviews: 245,
            qualifications: 'MD, Board Certified',
            bio: 'Experienced cardiologist specializing in preventive cardiac care',
            availability: 'Mon-Thu, 9 AM - 5 PM',
            inPersonFee: 150,
            videoFee: 100,
            phone: '+1-555-0101',
            email: 'sarah.johnson@healthcarepro.com'
        };

        res.json(doctor);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch doctor profile' });
    }
});

/**
 * GET /api/doctors/:id/reviews
 * Get doctor reviews
 */
router.get('/:id/reviews', (req, res) => {
    try {
        const reviews = [
            {
                id: 'rev_001',
                patientName: 'John Smith',
                rating: 5,
                comment: 'Excellent doctor! Very professional.',
                date: '2026-02-15'
            },
            {
                id: 'rev_002',
                patientName: 'Sarah Williams',
                rating: 5,
                comment: 'Highly recommended.',
                date: '2026-02-10'
            }
        ];

        res.json({
            doctorId: req.params.id,
            reviews,
            averageRating: 4.8,
            totalReviews: 245
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

/**
 * GET /api/doctors/:id/availability
 * Get doctor availability
 */
router.get('/:id/availability', (req, res) => {
    try {
        const availability = {
            doctorId: req.params.id,
            availableSlots: [
                { date: '2026-03-20', time: '10:00', type: 'video' },
                { date: '2026-03-20', time: '11:00', type: 'in-person' },
                { date: '2026-03-20', time: '14:00', type: 'video' },
                { date: '2026-03-21', time: '09:00', type: 'in-person' }
            ]
        };

        res.json(availability);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch availability' });
    }
});

/**
 * POST /api/doctors/:id/rate
 * Rate a doctor
 */
router.post('/:id/rate', (req, res) => {
    try {
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        const review = {
            id: 'rev_' + Date.now(),
            doctorId: req.params.id,
            rating,
            comment: comment || '',
            createdAt: new Date()
        };

        res.status(201).json({
            message: 'Review submitted successfully',
            review
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to submit review' });
    }
});

module.exports = router;
