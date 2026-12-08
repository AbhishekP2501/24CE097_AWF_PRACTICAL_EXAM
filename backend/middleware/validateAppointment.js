const mongoose = require('mongoose');

const timeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];
const visitTypes = ['in-person', 'video'];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId is invalid' });
  }

  const requestedDate = new Date(date);
  if (date === undefined || date === null || Number.isNaN(requestedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'date is invalid' });
  }

  const appointmentDay = Date.UTC(
    requestedDate.getUTCFullYear(),
    requestedDate.getUTCMonth(),
    requestedDate.getUTCDate()
  );
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());

  if (appointmentDay < todayUtc) {
    return res.status(400).json({ success: false, message: 'date cannot be in the past' });
  }

  if (!timeSlots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is invalid' });
  }

  if (visitType !== undefined && !visitTypes.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType is invalid' });
  }

  return next();
}

module.exports = validateAppointment;
