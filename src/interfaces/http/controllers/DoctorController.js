/* ===================================
   INTERFACE — Doctor Controller
   Translates HTTP request/response to use-case calls.
   No business logic here — only HTTP concerns.
   =================================== */

const { GetDoctorsUseCase }     = require('../../../application/usecases/doctors/GetDoctorsUseCase');
const { GetDoctorByIdUseCase }  = require('../../../application/usecases/doctors/GetDoctorByIdUseCase');

var getDoctorsUseCase   = new GetDoctorsUseCase();
var getDoctorByIdUseCase = new GetDoctorByIdUseCase();

var DoctorController = {

    getAll: function (req, res) {
        try {
            var specialty = req.query.specialty;
            var name      = req.query.name;
            var doctors   = getDoctorsUseCase.getAll({ specialty: specialty, name: name });
            res.json({ doctors: doctors, total: doctors.length });
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch doctors' });
        }
    },

    getById: function (req, res) {
        try {
            var doctor = getDoctorByIdUseCase.execute(req.params.id);
            res.json(doctor);
        } catch (err) {
            var status = err.message.includes('not found') ? 404 : 500;
            res.status(status).json({ error: err.message });
        }
    }
};

module.exports = { DoctorController };
