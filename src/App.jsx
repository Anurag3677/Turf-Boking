import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'
import UserHomePage from './pages/user/UserHomePage'
import UserDashboardPage from './pages/user/UserDashboardPage'
import TurfListingPage from './pages/user/TurfListingPage'
import TurfDetailsPage from './pages/user/TurfDetailsPage'
import BookingPage from './pages/user/BookingPage'
import MyBookingsPage from './pages/user/MyBookingsPage'
import ManagerLayout from './pages/manager/ManagerLayout'
import ManagerDashboardPage from './pages/manager/ManagerDashboardPage'
import ManageTurfsPage from './pages/manager/ManageTurfsPage'
import BookingRequestsPage from './pages/manager/BookingRequestsPage'
import ScheduleManagementPage from './pages/manager/ScheduleManagementPage'
import ManagerReportsPage from './pages/manager/ManagerReportsPage'
import NotificationsPage from './pages/common/NotificationsPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminTurfsPage from './pages/admin/AdminTurfsPage'

function App() {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<UserHomePage />} />
          <Route path="/auth" element={<AuthPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="user">
                <UserDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/turfs" element={<TurfListingPage />} />
          <Route path="/turfs/:id" element={<TurfDetailsPage />} />
          <Route
            path="/booking/:id"
            element={
              <ProtectedRoute allowedRole="user">
                <BookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRole="user">
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRole="user">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manager"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<ManagerDashboardPage />} />
            <Route path="turfs" element={<ManageTurfsPage />} />
            <Route path="requests" element={<BookingRequestsPage />} />
            <Route path="schedule" element={<ScheduleManagementPage />} />
            <Route path="reports" element={<ManagerReportsPage />} />
            <Route
              path="notifications"
              element={<NotificationsPage />}
            />
          </Route>

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/turfs"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminTurfsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute allowedRole="admin">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
