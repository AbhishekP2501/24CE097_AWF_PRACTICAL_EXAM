const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');
const asyncHandler = require('../utils/asyncHandler');
const getDoctorProfile = require('../utils/getDoctorProfile');

const listDoctors = asyncHandler(async (req, res) => {
  const cachedDoctors = cache.get('doctors:all');

  if (cachedDoctors) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, doctors: cachedDoctors });
  }

  const doctors = await Doctor.find().sort({ name: 1 });
  cache.set('doctors:all', doctors, 60);
  res.set('X-Cache', 'MISS');
  return res.json({ success: true, doctors });
});

const toggleAvailability = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Doctor id is invalid' });
  }

  const requestedDoctor = await Doctor.findById(req.params.id);
  if (!requestedDoctor) {
    return res.status(404).json({ success: false, message: 'Doctor not found' });
  }

  const doctor = await getDoctorProfile(req, res);
  if (!doctor) return;

  if (requestedDoctor._id.toString() !== doctor._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only update your own doctor profile' });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del('doctors:all');

  return res.json({ success: true, message: 'Doctor availability updated', doctor });
});

module.exports = { listDoctors, toggleAvailability };
