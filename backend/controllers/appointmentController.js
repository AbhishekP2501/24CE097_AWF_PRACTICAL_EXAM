const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const asyncHandler = require('../utils/asyncHandler');
const getDoctorProfile = require('../utils/getDoctorProfile');

const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = await Doctor.findById(doctorId);

  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor is missing or unavailable' });
  }

  const appointmentDate = new Date(date);
  appointmentDate.setUTCHours(0, 0, 0, 0);

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date: appointmentDate,
    timeSlot,
    status: { $ne: 'cancelled' }
  });

  if (existingAppointment) {
    return res.status(409).json({ success: false, message: 'This doctor slot is already booked' });
  }

  const fee = visitType === 'video'
    ? Math.round(doctor.consultationFee * 0.8)
    : doctor.consultationFee;
  const appointmentNo = `MS${Date.now()}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId: doctor._id,
    date: appointmentDate,
    timeSlot,
    visitType,
    fee
  });

  appointmentEvents.emit('appointment-booked', {
    appointmentNo,
    doctorName: doctor.name,
    date: appointmentDate,
    timeSlot
  });

  return res.status(201).json({ success: true, appointment });
});

const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');

  return res.json({ success: true, appointments });
});

const getDoctorAppointments = asyncHandler(async (req, res) => {
  const doctor = await getDoctorProfile(req, res);
  if (!doctor) return;

  const appointments = await Appointment.find({ doctorId: doctor._id })
    .sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name phone');

  return res.json({ success: true, appointments });
});

const cancelAppointment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Appointment id is invalid' });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found' });
  }

  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You do not own this appointment' });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  return res.json({ success: true, appointment });
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Appointment id is invalid' });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found' });
  }

  const doctor = await getDoctorProfile(req, res);
  if (!doctor) return;

  if (appointment.doctorId.toString() !== doctor._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only update your own appointments' });
  }

  if (appointment.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Cancelled appointments cannot be moved' });
  }

  const statusFlow = ['booked', 'checked-in', 'in-consultation', 'completed'];
  const currentIndex = statusFlow.indexOf(appointment.status);
  const requestedIndex = statusFlow.indexOf(req.body.status);

  if (currentIndex === -1 || requestedIndex !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: 'Status can only move forward by one step'
    });
  }

  appointment.status = req.body.status;
  await appointment.save();
  await appointment.populate('patientId', 'name phone');

  return res.json({ success: true, appointment });
});

const getAllAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find()
    .sort({ date: -1 })
    .populate('patientId', 'name phone')
    .populate('doctorId', 'name specialization');

  return res.json({ success: true, appointments });
});

module.exports = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
