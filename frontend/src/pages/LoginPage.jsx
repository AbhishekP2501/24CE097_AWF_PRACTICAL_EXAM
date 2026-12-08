import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

const apiUrl = import.meta.env.VITE_API_URL

function LoginPage() {
  const { login, token } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return null
  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to sign in')
      }

      login(result)
      if (result.user.role === 'doctor') {
        navigate('/doctor')
      } else if (result.user.role === 'patient') {
        navigate('/my-appointments')
      } else {
        navigate('/admin')
      }
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel narrow-panel login-panel">
      <p className="eyebrow">MediSlot Clinic</p>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to manage your clinic appointments.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="auth-switch">
        New patient? <Link to="/register">Register here</Link>
      </p>
    </section>
  )
}

export default LoginPage
