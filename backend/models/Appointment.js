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

const activeStatuses = ['booked', 'checked-in', 'in-consultation', 'completed'];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    timeSlot: {
      type: String,
      enum: timeSlots,
      required: true
    },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person'
    },
    fee: {
      type: Number,
      min: 0
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true }
);

appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

// MongoDB partial indexes support $in; these are all statuses except cancelled.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    name: 'active_doctor_slot_unique',
    partialFilterExpression: { status: { $in: activeStatuses } }
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
