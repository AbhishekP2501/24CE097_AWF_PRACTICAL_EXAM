import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useAuth } from './context/useAuth.js'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import './App.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'))

function RoleHomeRoute() {
  const { token, role } = useAuth()

  if (!token) return <LoginPage />

  const destination = role === 'doctor'
    ? '/doctor'
    : role === 'admin'
      ? '/admin'
      : '/my-appointments'
  return <Navigate to={destination} replace />
}

function RegisterRoute() {
  const { token, role } = useAuth()

  if (token) {
    const destination = role === 'doctor'
      ? '/doctor'
      : role === 'admin'
        ? '/admin'
        : '/my-appointments'
    return <Navigate to={destination} replace />
  }

  return <RegisterPage />
}

function DoctorRoute() {
  const { role } = useAuth()

  if (role !== 'doctor') {
    return <Navigate to={role === 'admin' ? '/admin' : '/my-appointments'} replace />
  }

  return (
    <Suspense fallback={<p className="loading-message">Loading doctor tools…</p>}>
      <DoctorPanel />
    </Suspense>
  )
}

function AdminRoute() {
  const { role } = useAuth()

  if (role !== 'admin') {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />
  }

  return (
    <Suspense fallback={<p className="loading-message">Loading admin tools…</p>}>
      <AdminDashboard />
    </Suspense>
  )
}

function App() {
  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<RoleHomeRoute />} />
          <Route path="/register" element={<RegisterRoute />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute>
                <MyAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute>
                <DoctorRoute />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminRoute />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App
