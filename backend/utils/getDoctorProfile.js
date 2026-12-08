const Doctor = require('../models/Doctor');
const User = require('../models/User');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getDoctorProfile(req, res) {
  let doctor = await Doctor.findOne({ userId: req.user.id });
  if (doctor) return doctor;

  const user = await User.findById(req.user.id);
  if (user) {
    const namePattern = new RegExp(`^\\s*${escapeRegex(user.name.trim())}\\s*$`, 'i');
    doctor = await Doctor.findOne({ name: namePattern });

    if (doctor) {
      doctor.userId = user._id;
      await doctor.save();
      return doctor;
    }
  }

  res.status(404).json({
    success: false,
    message: 'Doctor profile not found for this account'
  });
  return null;
}

module.exports = getDoctorProfile;
