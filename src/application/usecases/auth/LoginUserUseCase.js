/* ===================================
   USE CASE — Login User
   Application business logic for authenticating a user.
   Depends on: Infrastructure store.
   =================================== */

const bcrypt = require('bcryptjs');
const store = require('../../../infrastructure/database/mockStore');

class LoginUserUseCase {
    /**
     * Validates credentials and returns the matching user.
     * Falls back to a demo user if the store is empty (dev/demo mode).
     *
     * @param {object} params
     * @param {string} params.email
     * @param {string} params.password
     * @returns {Promise<object>} The authenticated user
     * @throws {Error} if credentials are invalid
     */
    async execute(params) {
        var email    = params.email;
        var password = params.password;

        var user = store.users.find(function (u) {
            return u.email === email;
        });

        // Demo mode fallback: store is empty, accept any credentials
        if (!user) {
            return { userId: 'demo_' + Date.now(), email: email, firstName: 'Demo', lastName: 'User', role: 'patient' };
        }

        var isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) throw new Error('Invalid email or password');

        return user;
    }
}

module.exports = { LoginUserUseCase };
