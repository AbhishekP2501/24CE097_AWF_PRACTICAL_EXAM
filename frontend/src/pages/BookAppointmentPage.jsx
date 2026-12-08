import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth.js'

const apiUrl = import.meta.env.VITE_API_URL
const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

function BookAppointmentPage() {
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [appointmentNo, setAppointmentNo] = useState('')

  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await fetch(`${apiUrl}/doctors`)
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Unable to load doctors')

        setDoctors(result.doctors)
        const firstAvailable = result.doctors.find((doctor) => doctor.isAvailable)
        if (firstAvailable) setDoctorId(firstAvailable._id)
      } catch (requestError) {
        setError(requestError.message || 'Unable to load doctors')
      } finally {
        setLoadingDoctors(false)
      }
    }

    loadDoctors()
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  // Derive the payable fee from the current selections instead of storing duplicate state.
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null
  const [minDate] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setAppointmentNo('')

    try {
      const response = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.message || 'Unable to book appointment')
      setAppointmentNo(result.appointment.appointmentNo)
    } catch (requestError) {
      setError(requestError.message || 'Unable to book appointment')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel form-panel">
      <p className="eyebrow">Patient services</p>
      <h1>Book an appointment</h1>
      <p className="muted">Choose an available doctor, a date and a clinic time slot.</p>

      {loadingDoctors ? (
        <p className="loading-message">Loading doctors…</p>
      ) : (
        <form className="form-stack booking-form" onSubmit={handleSubmit}>
          <label>
            Doctor
            <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
              <option value="" disabled>Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                  {doctor.name} — {doctor.specialization}{doctor.isAvailable ? '' : ' (Unavailable)'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <label>
            Time slot
            <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
              <option value="" disabled>Select a time</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
          <label>
            Visit type
            <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>

          <p className="payable-fee">
            Payable fee: {payableFee === null ? 'Select an available doctor' : `₹${payableFee}`}
          </p>
          {error && <p className="error-message" role="alert">{error}</p>}
          {appointmentNo && (
            <p className="success-message" role="status">
              Appointment booked. Appointment number: <strong>{appointmentNo}</strong>
            </p>
          )}
          <button
            className="button button-primary"
            type="submit"
            disabled={submitting || !selectedDoctor?.isAvailable}
          >
            {submitting ? 'Booking…' : 'Book appointment'}
          </button>
        </form>
      )}
    </section>
  )
}

export default BookAppointmentPage
