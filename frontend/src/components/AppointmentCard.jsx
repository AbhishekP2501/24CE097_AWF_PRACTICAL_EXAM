import statusColors from './statusColors.js'

function formatDate(value) {
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return 'Invalid date'

  const [year, month, day] = parsedDate.toISOString().slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-heading">
        <div>
          <p className="eyebrow">Appointment number</p>
          <h2>{appointmentNo}</h2>
        </div>
        <span className={`status-pill ${statusColors[status] || 'status-grey'}`}>
          {status}
        </span>
      </div>
      <dl className="appointment-details">
        <div><dt>Doctor</dt><dd>{doctorName}</dd></div>
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
            {visitType === 'video' ? 'Video' : 'In-person'}
          </dd>
        </div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && (
        <button
          className="button button-danger"
          type="button"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </article>
  )
}

export default AppointmentCard
