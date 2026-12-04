
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE_URL from './api'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [stats, setStats] = useState({
    users: 0,
    trips: 0,
    bookings: 0,
    paidBookings: 0,
    revenue: 0
  })

  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingUserId, setUpdatingUserId] = useState(null)

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    const headers = {
      Authorization: `Bearer ${token}`
    }

    const loadAdminData = async () => {
      try {
        const [statsRes, usersRes, tripsRes, bookingsRes] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/admin/stats`, { headers }),
            fetch(`${API_BASE_URL}/api/admin/users`, { headers }),
            fetch(`${API_BASE_URL}/api/admin/trips`, { headers }),
            fetch(`${API_BASE_URL}/api/admin/bookings`, { headers })
          ])

        const responses = [statsRes, usersRes, tripsRes, bookingsRes]

        for (const response of responses) {
          if (response.status === 401 || response.status === 403) {
            throw new Error('Admin access denied. Please check your account role.')
          }

          if (!response.ok) {
            throw new Error('Unable to load admin data.')
          }
        }

        const [statsData, usersData, tripsData, bookingsData] =
          await Promise.all(responses.map(response => response.json()))

        setStats(statsData)
        setUsers(usersData)
        setTrips(tripsData)
        setBookings(bookingsData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadAdminData()
  }, [token, navigate])

const handleRoleChange = async (userId, newRole) => {
  try {
    setUpdatingUserId(userId)

    const response = await fetch(
      `${API_BASE_URL}/api/admin/users/${userId}/role`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Unable to update role')
    }

    setUsers(previous =>
      previous.map(user =>
        user._id === userId ? result.user : user
      )
    )

    alert('User role updated successfully!')
  } catch (err) {
    alert(err.message)
  } finally {
    setUpdatingUserId(null)
  }
}


  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (loading) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">GOVENTURE MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
          <p>Manage your travel platform from one place.</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={() => navigate('/')}>View Website</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {error && <div className="admin-error">{error}</div>}

      {!error && (
        <>
          <section className="admin-stats">
            <div className="admin-stat-card">
              <span>Total Users</span>
              <strong>{stats.users}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Trips</span>
              <strong>{stats.trips}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Bookings</span>
              <strong>{stats.bookings}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Paid Bookings</span>
              <strong>{stats.paidBookings}</strong>
            </div>

            <div className="admin-stat-card revenue-card">
              <span>Total Revenue</span>
              <strong>₹{Number(stats.revenue).toLocaleString('en-IN')}</strong>
            </div>
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>Registered Users</h2>
              <span>{users.length} accounts</span>
            </div>

            <div className="admin-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      
<td>
  <div className="admin-role-controls">
    <select
      value={user.role}
      disabled={updatingUserId === user._id}
      onChange={e => handleRoleChange(user._id, e.target.value)}
    >
      <option value="traveller">Traveller</option>
      <option value="admin">Admin</option>
      <option value="partner">Partner</option>
    </select>

    {updatingUserId === user._id && (
      <span className="admin-role-saving">Saving...</span>
    )}
  </div>
</td>

                      <td>
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString('en-IN')
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>All Trips</h2>
              <span>{trips.length} trips</span>
            </div>

            <div className="admin-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Destination</th>
                    <th>Traveller</th>
                    <th>Travel Date</th>
                    <th>Estimated Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map(trip => (
                    <tr key={trip._id}>
                      <td>{trip.destination}</td>
                      <td>{trip.user?.name || 'Unknown'}</td>
                      <td>
                        {trip.travelDate
                          ? new Date(trip.travelDate).toLocaleDateString('en-IN')
                          : '—'}
                      </td>
                      <td>
                        ₹{Number(trip.estimatedTotal || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>All Bookings</h2>
              <span>{bookings.length} bookings</span>
            </div>

            <div className="admin-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Traveller</th>
                    <th>Destination</th>
                    <th>Amount</th>
                    <th>Booking Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(booking => (
                    <tr key={booking._id}>
                      <td>{booking.user?.name || 'Unknown'}</td>
                      <td>{booking.destination}</td>
                      <td>
                        ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                      </td>
                      <td>{booking.status}</td>
                      <td>{booking.paymentStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
