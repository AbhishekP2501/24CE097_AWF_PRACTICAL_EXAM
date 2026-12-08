import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function NavBar() {
  const { user, role, token, logout } = useAuth()

  return (
    <header className="site-header">
      <nav className="nav-bar" aria-label="Main navigation">
        <Link className="brand" to="/">MediSlot</Link>
        <div className="nav-links">
          {!token && (
            <>
              <Link to="/">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
          {token && role === 'patient' && (
            <>
              <Link to="/book">Book appointment</Link>
              <Link to="/my-appointments">My appointments</Link>
            </>
          )}
          {token && role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
          {token && role === 'admin' && <Link to="/admin">Admin dashboard</Link>}
          {token && (
            <>
              <span className="nav-user">{user?.name}</span>
              <button className="button button-quiet" type="button" onClick={logout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default NavBar
