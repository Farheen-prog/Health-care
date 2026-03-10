/* ===================================
   USE CASE — Register User
   Application business logic for creating a new user account.
   Depends on: Domain entity, Infrastructure store.
   =================================== */

const bcrypt = require('bcryptjs');
const { User } = require('../../../domain/entities/User');
const store = require('../../../infrastructure/database/mockStore');

class RegisterUserUseCase {
    /**
     * Creates a new user with a hashed password and persists them.
     * @param {object} params
     * @param {string} params.email
     * @param {string} params.password  Plain-text password
     * @param {string} params.firstName
     * @param {string} params.lastName
     * @param {string} [params.phone]
     * @returns {Promise<User>}
     * @throws {Error} if email is already registered
     */
    async execute(params) {
        var email     = params.email;
        var password  = params.password;
        var firstName = params.firstName;
        var lastName  = params.lastName;
        var phone     = params.phone;

        var existing = store.users.find(function (u) {
            return u.email === email;
        });
        if (existing) throw new Error('Email already registered');

        var passwordHash = await bcrypt.hash(password, 10);
        var user = new User({ email: email, passwordHash: passwordHash, firstName: firstName, lastName: lastName, phone: phone });
        store.users.push(user);
        return user;
    }
}

module.exports = { RegisterUserUseCase };
