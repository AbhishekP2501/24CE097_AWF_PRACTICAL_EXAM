import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import statusColors from '../components/statusColors.js'
import { useAuth } from '../context/useAuth.js'

const apiUrl = import.meta.env.VITE_API_URL
const appointmentStatuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
const nextStatus = {
  booked: { value: 'checked-in', label: 'Check in' },
  'checked-in': { value: 'in-consultation', label: 'Start consultation' },
  'in-consultation': { value: 'completed', label: 'Complete' },
}

function formatDate(value) {
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return 'Invalid date'

  const [year, month, day] = parsedDate.toISOString().slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

function DoctorPanel() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    async function loadAppointments() {
      try {
        const response = await fetch(`${apiUrl}/appointments/doctor`, {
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
      } catch (requestError) {
        setError(requestError.message || 'Unable to load appointments')
      } finally {
        setLoading(false)
      }
    }

    loadAppointments()
  }, [token, logout, navigate])

  async function advanceStatus(appointment) {
    const transition = nextStatus[appointment.status]
    if (!transition) return

    setError('')
    setUpdatingId(appointment._id)

    try {
      const response = await fetch(`${apiUrl}/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: transition.value }),
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to update appointment status')

      // Replace just this appointment with the populated response from the API.
      setAppointments((currentAppointments) => currentAppointments.map((item) => (
        item._id === appointment._id ? result.appointment : item
      )))
    } catch (requestError) {
      setError(requestError.message || 'Unable to update appointment status')
    } finally {
      setUpdatingId('')
    }
  }

  const visibleAppointments = appointments.filter(
    (appointment) => statusFilter === 'All' || appointment.status === statusFilter,
  )

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Doctor tools</p>
          <h1>Doctor panel</h1>
        </div>
        <label className="doctor-status-filter">
          Filter by status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {appointmentStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="error-message page-error" role="alert">{error}</p>}

      {loading ? (
        <p className="loading-message">Loading doctor appointments…</p>
      ) : appointments.length === 0 ? (
        <div className="empty-state panel">No appointments yet.</div>
      ) : visibleAppointments.length === 0 ? (
        <div className="empty-state panel">No appointments match this status.</div>
      ) : (
        <div className="appointment-grid">
          {visibleAppointments.map((appointment) => {
            const transition = nextStatus[appointment.status]

            return (
              <article className="appointment-card" key={appointment._id}>
                <div className="appointment-heading">
                  <div>
                    <p className="eyebrow">Appointment number</p>
                    <h2>{appointment.appointmentNo}</h2>
                  </div>
                  <span className={`status-pill ${statusColors[appointment.status] || 'status-grey'}`}>
                    {appointment.status}
                  </span>
                </div>
                <dl className="appointment-details">
                  <div><dt>Patient</dt><dd>{appointment.patientId?.name || 'Patient'}</dd></div>
                  <div><dt>Phone</dt><dd>{appointment.patientId?.phone || 'Not provided'}</dd></div>
                  <div><dt>Date</dt><dd>{formatDate(appointment.date)}</dd></div>
                  <div><dt>Time</dt><dd>{appointment.timeSlot}</dd></div>
                  <div><dt>Visit type</dt><dd>{appointment.visitType}</dd></div>
                  <div><dt>Fee</dt><dd>₹{appointment.fee}</dd></div>
                </dl>
                {transition && (
                  <button
                    className="button button-primary"
                    type="button"
                    disabled={updatingId === appointment._id}
                    onClick={() => advanceStatus(appointment)}
                  >
                    {updatingId === appointment._id ? 'Updating…' : transition.label}
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default DoctorPanel
