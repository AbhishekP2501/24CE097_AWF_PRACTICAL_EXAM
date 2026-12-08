const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

const getStats = asyncHandler(async (req, res) => {
  const [totalAppointments, totalDoctors, availableDoctors, totalPatients, statusCounts] = await Promise.all([
    Appointment.countDocuments(),
    Doctor.countDocuments(),
    Doctor.countDocuments({ isAvailable: true }),
    User.countDocuments({ role: 'patient' }),
    Promise.all(statuses.map((status) => Appointment.countDocuments({ status })))
  ]);

  const byStatus = Object.fromEntries(statuses.map((status, index) => [status, statusCounts[index]]));

  return res.json({
    success: true,
    stats: { totalAppointments, byStatus, totalDoctors, availableDoctors, totalPatients }
  });
});

module.exports = { getStats };
