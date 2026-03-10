/* ===================================
   USE CASE — Get Doctors
   Application business logic for fetching the doctor directory.
   Depends on: Infrastructure store.
   =================================== */

const store = require('../../../infrastructure/database/mockStore');

class GetDoctorsUseCase {
    /**
     * Returns all doctors, filtered by specialty and/or name.
     * @param {object} [filters]
     * @param {string} [filters.specialty]
     * @param {string} [filters.name]
     * @returns {Array}
     */
    getAll(filters) {
        var specialty = filters && filters.specialty;
        var name      = filters && filters.name;
        var doctors   = store.doctors;

        if (specialty) {
            doctors = doctors.filter(function (d) {
                return d.specialty.toLowerCase().includes(specialty.toLowerCase());
            });
        }

        if (name) {
            doctors = doctors.filter(function (d) {
                return d.name.toLowerCase().includes(name.toLowerCase());
            });
        }

        return doctors;
    }
}

module.exports = { GetDoctorsUseCase };
