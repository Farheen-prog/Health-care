/*
 * ⚠️  DEPRECATED — This file has been superseded by the Clean Architecture refactor.
 *
 * New location:  src/interfaces/http/routes/auth.js
 * Controller:    src/interfaces/http/controllers/AuthController.js
 * Use cases:     src/application/usecases/auth/
 *
 * This file is kept for reference only and is NOT imported by server.js.
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone } = req.body;

        // Validate input
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user object (in real app, save to database)
        const newUser = {
            email,
            passwordHash: hashedPassword,
            firstName,
            lastName,
            phone,
            role: 'patient',
            createdAt: new Date()
        };

        // Generate JWT token
        const token = jwt.sign(
            { userId: newUser.email },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                email: newUser.email,
                firstName: newUser.firstName,
                lastName: newUser.lastName
            },
            token
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

/**
 * POST /api/auth/login
 * User login
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // In a real app, query the database
        const user = {
            email,
            firstName: 'John',
            lastName: 'Doe'
        };

        // Generate token
        const token = jwt.sign(
            { userId: email },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            user,
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

/**
 * POST /api/auth/logout
 * User logout
 */
router.post('/logout', (req, res) => {
    res.json({ message: 'Logged out successfully' });
});

/**
 * POST /api/auth/refresh-token
 * Refresh JWT token
 */
router.post('/refresh-token', (req, res) => {
    try {
        const token = jwt.sign(
            { userId: 'user_id' },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '7d' }
        );

        res.json({ token });
    } catch (error) {
        res.status(500).json({ error: 'Token refresh failed' });
    }
});

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email required' });
        }

        // In a real app:
        // 1. Check if user exists
        // 2. Generate reset token
        // 3. Send email with reset link

        res.json({
            message: 'Password reset email sent',
            email
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to process request' });
    }
});

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
router.post('/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ error: 'Token and password required' });
        }

        // Verify token and update password in database

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Password reset failed' });
    }
});

module.exports = router;
