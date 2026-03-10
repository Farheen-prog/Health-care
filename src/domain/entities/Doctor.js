/* ===================================
   DOMAIN ENTITY — Doctor
   Pure business object, no framework dependencies
   =================================== */

class Doctor {
    constructor({
        id,
        name,
        specialty,
        experience,
        rating,
        reviews,
        bio,
        availability,
        qualifications,
        inPersonFee,
        videoFee,
        phoneFee,
        isVerified
    } = {}) {
        this.id             = id;
        this.name           = name;
        this.specialty      = specialty;
        this.experience     = experience     || 0;
        this.rating         = rating         || 0;
        this.reviews        = reviews        || 0;
        this.bio            = bio            || '';
        this.availability   = availability   || '';
        this.qualifications = qualifications || '';
        this.inPersonFee    = inPersonFee    || 0;
        this.videoFee       = videoFee       || 0;
        this.phoneFee       = phoneFee       || 0;
        this.isVerified     = isVerified !== undefined ? isVerified : true;
    }

    matchesSpecialty(filter) {
        return this.specialty.toLowerCase().includes(filter.toLowerCase());
    }

    matchesName(filter) {
        return this.name.toLowerCase().includes(filter.toLowerCase());
    }

    toJSON() {
        return Object.assign({}, this);
    }
}

module.exports = { Doctor };
