/* ===================================
   DOMAIN ENTITY — User / Patient
   Pure business object, no framework dependencies
   =================================== */

const { UserRoles } = require('../constants/UserRoles');

class User {
    constructor({
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        role
    } = {}) {
        this.userId       = 'user_' + Date.now();
        this.email        = email;
        this.passwordHash = passwordHash;
        this.firstName    = firstName;
        this.lastName     = lastName;
        this.phone        = phone || '';
        this.role         = role  || UserRoles.PATIENT;
        this.createdAt    = new Date().toISOString();
    }

    /** Returns safe public representation (no password hash) */
    toPublicJSON() {
        return {
            userId:    this.userId,
            email:     this.email,
            firstName: this.firstName,
            lastName:  this.lastName,
            role:      this.role
        };
    }
}

module.exports = { User };
