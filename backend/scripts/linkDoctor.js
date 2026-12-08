require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function linkDoctors() {
  await connectDB();
  const users = await User.find({ role: 'doctor' });

  for (const user of users) {
    const namePattern = new RegExp(`^\\s*${escapeRegex(user.name.trim())}\\s*$`, 'i');
    const doctor = await Doctor.findOneAndUpdate(
      { name: namePattern },
      { $set: { userId: user._id } },
      { new: true, runValidators: true }
    );

    console.log(doctor
      ? `Linked ${user.email} to ${doctor.name} (${doctor._id})`
      : `No matching doctor profile found for ${user.email} (${user.name})`);
  }
}

linkDoctors()
  .catch((error) => {
    console.error('Doctor linking failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
