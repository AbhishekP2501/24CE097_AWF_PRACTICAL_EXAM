import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import statusColors from '../components/statusColors.js'
import { useAuth } from '../context/useAuth.js'

const apiUrl = import.meta.env.VITE_API_URL
const statuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
const statStatuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']

function formatDate(value) {
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return 'Invalid date'
  const [year, month, day] = parsedDate.toISOString().slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

function AdminDashboard() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState({ stats: null, doctors: [], appointments: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const responses = await Promise.all([
          fetch(`${apiUrl}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${apiUrl}/doctors`),
          fetch(`${apiUrl}/appointments/all`, { headers: { Authorization: `Bearer ${token}` } }),
        ])

        if (responses.some((response) => response.status === 401)) {
          logout()
          navigate('/', { replace: true })
          return
        }

        const [statsResult, doctorsResult, appointmentsResult] = await Promise.all(
          responses.map((response) => response.json()),
        )
        const failedResult = [statsResult, doctorsResult, appointmentsResult].find(
          (result) => !result.success,
        )
        if (failedResult) throw new Error(failedResult.message || 'Unable to load admin dashboard')

        setData({
          stats: statsResult.stats,
          doctors: doctorsResult.doctors,
          appointments: appointmentsResult.appointments,
        })
      } catch (requestError) {
        setError(requestError.message || 'Unable to load admin dashboard')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [token, logout, navigate])

  const filteredAppointments = useMemo(
    () => data.appointments.filter(
      (appointment) => statusFilter === 'All' || appointment.status === statusFilter,
    ),
    [data.appointments, statusFilter],
  )

  if (loading) return <p className="loading-message">Loading admin dashboard…</p>

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Clinic overview</p>
          <h1>Admin dashboard</h1>
        </div>
      </div>

      {error && <p className="error-message page-error" role="alert">{error}</p>}

      {data.stats && (
        <div className="admin-stats">
          <article className="stat-card"><span>Total appointments</span><strong>{data.stats.totalAppointments}</strong></article>
          {statStatuses.map((status) => (
            <article className="stat-card" key={status}>
              <span>{status}</span>
              <strong>{data.stats.byStatus[status]}</strong>
            </article>
          ))}
          <article className="stat-card"><span>Total doctors</span><strong>{data.stats.totalDoctors}</strong></article>
          <article className="stat-card"><span>Available doctors</span><strong>{data.stats.availableDoctors}</strong></article>
          <article className="stat-card"><span>Total patients</span><strong>{data.stats.totalPatients}</strong></article>
        </div>
      )}

      <section className="admin-section">
        <h2>Doctors</h2>
        <div className="table-scroll panel">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Specialization</th><th>Fee</th><th>Availability</th></tr>
            </thead>
            <tbody>
              {data.doctors.map((doctor) => (
                <tr key={doctor._id}>
                  <td>{doctor.name}</td>
                  <td>{doctor.specialization}</td>
                  <td>₹{doctor.consultationFee}</td>
                  <td>
                    <span className={`availability-pill ${doctor.isAvailable ? 'availability-on' : 'availability-off'}`}>
                      {doctor.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                </tr>
              ))}
              {data.doctors.length === 0 && <tr><td colSpan="4">No doctors found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-table-heading">
          <h2>All appointments</h2>
          <label className="doctor-status-filter">
            Filter by status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
        </div>
        <div className="table-scroll panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Appointment</th><th>Patient</th><th>Phone</th><th>Doctor</th>
                <th>Date</th><th>Time</th><th>Visit</th><th>Fee</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment) => (
                <tr key={appointment._id}>
                  <td>{appointment.appointmentNo}</td>
                  <td>{appointment.patientId?.name || 'Patient'}</td>
                  <td>{appointment.patientId?.phone || 'Not provided'}</td>
                  <td>{appointment.doctorId?.name || 'Doctor'}</td>
                  <td>{formatDate(appointment.date)}</td>
                  <td>{appointment.timeSlot}</td>
                  <td>{appointment.visitType}</td>
                  <td>₹{appointment.fee}</td>
                  <td>
                    <span className={`status-pill ${statusColors[appointment.status] || 'status-grey'}`}>
                      {appointment.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredAppointments.length === 0 && (
                <tr><td colSpan="9">No appointments match this status.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default AdminDashboard
