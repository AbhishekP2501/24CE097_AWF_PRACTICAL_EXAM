import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const apiUrl = import.meta.env.VITE_API_URL

function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)

  useEffect(() => {
    if (!registered) return undefined

    const timer = window.setTimeout(() => {
      navigate('/')
    }, 1500)

    return () => window.clearTimeout(timer)
  }, [registered, navigate])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = {}
    const trimmedName = form.name.trim()

    if (!trimmedName) errors.name = 'Name is required.'
    if (!form.email.trim()) errors.email = 'Email is required.'
    if (!form.phone) errors.phone = 'Phone is required.'
    else if (!/^\d{10}$/.test(form.phone)) errors.phone = 'Enter a 10-digit phone number.'
    if (!form.password) errors.password = 'Password is required.'
    else if (form.password.length < 6) errors.password = 'Password must be at least 6 characters.'
    if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
    else if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.'

    setFieldErrors(errors)
    setError('')
    if (Object.keys(errors).length > 0) return

    setLoading(true)
    try {
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The API always registers public sign-ups as patients.
        body: JSON.stringify({
          name: trimmedName,
          email: form.email.trim().toLowerCase(),
          phone: form.phone,
          password: form.password,
        }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.message || 'Unable to register')
      setRegistered(true)
    } catch (requestError) {
      setError(requestError.message || 'Unable to register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel narrow-panel login-panel">
      <p className="eyebrow">MediSlot Clinic</p>
      <h1>Create patient account</h1>
      <p className="muted">Register to book and manage clinic appointments.</p>
      {registered ? (
        <p className="success-message registration-success" role="status">
          Registration successful. Redirecting to login…
        </p>
      ) : (
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <label>
            Name
            <input name="name" value={form.name} onChange={updateField} autoComplete="name" />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={form.phone}
              onChange={updateField}
              autoComplete="tel"
            />
            {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              autoComplete="new-password"
            />
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
          </label>
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={updateField}
              autoComplete="new-password"
            />
            {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Registering…' : 'Register'}
          </button>
        </form>
      )}
      <p className="auth-switch">
        Already have an account? <Link to="/">Login</Link>
      </p>
    </section>
  )
}

export default RegisterPage
