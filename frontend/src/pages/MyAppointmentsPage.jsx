import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import { useAuth } from '../context/useAuth.js'

const apiUrl = import.meta.env.VITE_API_URL
const appointmentStatuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
const visitTypes = ['All', 'in-person', 'video']

function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('All')
  const [type, setType] = useState('All')

  useEffect(() => {
    async function loadAppointments() {
      try {
        const response = await fetch(`${apiUrl}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Unable to load appointments')
        setAppointments(result.appointments)
      } catch {
        setError('Unable to load your appointments. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadAppointments()
  }, [token, logout, navigate])

  // Filters run on the data already loaded from the API; changing them makes no request.
  const filteredAppointments = useMemo(
    () => appointments.filter((a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)),
    [appointments, status, type],
  )

  async function cancelAppointment(appointmentNo) {
    setError('')
    const selectedAppointment = appointments.find((item) => item.appointmentNo === appointmentNo)
    if (!selectedAppointment) return

    try {
      const response = await fetch(`${apiUrl}/appointments/${selectedAppointment._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        throw new Error(result.message || 'Unable to cancel appointment')
      }

      // Replace only the cancelled item, keeping its populated doctor data available.
      setAppointments((currentAppointments) => currentAppointments.map((item) => (
        item._id === selectedAppointment._id
          ? {
              ...result.appointment,
              doctorId: result.appointment.doctorId || item.doctorId,
            }
          : item
      )))
    } catch (requestError) {
      setError(requestError.message || 'Unable to cancel appointment')
    }
  }

  if (loading) {
    return <p className="loading-message">Loading your appointments…</p>
  }

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your clinic visits</p>
          <h1>My appointments</h1>
        </div>
      </div>

      <div className="filter-bar panel">
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {appointmentStatuses.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>
          Visit type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            {visitTypes.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error-message page-error" role="alert">{error}</p>}
      {filteredAppointments.length === 0 ? (
        <div className="empty-state panel">No appointments match these filters.</div>
      ) : (
        <div className="appointment-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyAppointmentsPage
