/* ===================================
   USE CASE — Get Doctor By ID
   Application business logic for fetching a single doctor profile.
   Depends on: Infrastructure store.
   =================================== */

const store = require('../../../infrastructure/database/mockStore');

class GetDoctorByIdUseCase {
    /**
     * Returns a single doctor by ID.
     * @param {string} id
     * @returns {object}
     * @throws {Error} if not found
     */
    execute(id) {
        var doctor = store.doctors.find(function (d) {
            return d.id === id;
        });
        if (!doctor) throw new Error('Doctor not found');
        return doctor;
    }
}

module.exports = { GetDoctorByIdUseCase };
