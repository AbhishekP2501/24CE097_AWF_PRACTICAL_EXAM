require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seedDoctors = [
  { name: 'Dr. Maya Rao', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Arjun Mehta', specialization: 'Dermatology', consultationFee: 600, isAvailable: true },
  { name: 'Dr. Sara Khan', specialization: 'Pediatrics', consultationFee: 500, isAvailable: false }
];

const seedUsers = [
  { name: 'Dr. Maya Rao', email: 'doctor@medislot.test', role: 'doctor' },
  { name: 'Demo Patient', email: 'patient@medislot.test', role: 'patient', phone: '9876543210' },
  { name: 'Demo Admin', email: 'admin@medislot.test', role: 'admin' }
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in the environment');
  }

  await connectDB();
  const password = await bcrypt.hash('MediSlot123!', 10);
  const users = {};

  for (const seedUser of seedUsers) {
    users[seedUser.role] = await User.findOneAndUpdate(
      { email: seedUser.email },
      { $set: { ...seedUser, password } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  const doctors = [];
  for (const seedDoctor of seedDoctors) {
    const doctor = await Doctor.findOneAndUpdate(
      { name: seedDoctor.name },
      { $set: seedDoctor },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    doctors.push(doctor);

    if (seedDoctor.name !== 'Dr. Maya Rao') {
      await Doctor.updateOne({ _id: doctor._id }, { $unset: { userId: 1 } });
    }
  }

  // Keep the other seeded doctors unlinked and restore Maya's link without deleting appointments.
  await Doctor.findOneAndUpdate(
    { name: 'Dr. Maya Rao' },
    { $set: { userId: users.doctor._id } },
    { new: true, runValidators: true }
  );

  console.log('Seed complete. Doctors:');
  doctors.forEach((doctor) => {
    console.log(`${doctor.name}: ${doctor._id} (available: ${doctor.isAvailable})`);
  });
  console.log('Login credentials (same password for each account):');
  console.log('doctor@medislot.test / MediSlot123!');
  console.log('patient@medislot.test / MediSlot123!');
  console.log('admin@medislot.test / MediSlot123!');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
