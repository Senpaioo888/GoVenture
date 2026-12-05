
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import API_BASE_URL from './api'
import "./dashboard.css";

function Dashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    user = null
  }

  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [expandedTrips, setExpandedTrips] = useState({})
  const [bookings, setBookings] = useState([])
  const [bookingLoading, setBookingLoading] = useState(false)
  const [cancellingBookingId, setCancellingBookingId] = useState(null)

  useEffect(() => {
    if (!token || !user) {
      navigate('/login')
      return
    }

    const fetchTrips = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/trips`, {
  headers: { Authorization: `Bearer ${token}` }
})

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load trips')
        }

        setTrips(result.trips || [])
      } catch (err) {
        console.error('FETCH TRIPS ERROR:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTrips()

    fetch(`${API_BASE_URL}/api/bookings`, {
  headers: { Authorization: `Bearer ${token}` }
})
      .then(response => {
        if (!response.ok) throw new Error('Unable to load bookings')
        return response.json()
      })
      .then(result => setBookings(result.bookings || []))
      .catch(error => console.error('BOOKING FETCH ERROR:', error))
  }, [navigate, token])

  const toggleItinerary = (tripId) => {
    setExpandedTrips(previous => ({
      ...previous,
      [tripId]: !previous[tripId]
    }))
  }

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm('Are you sure you want to delete this trip?')) return

    try {
      setDeletingId(tripId)

      const response = await fetch(
        `${API_BASE_URL}/api/trips/${tripId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete trip')
      }

      setTrips(previous => previous.filter(trip => trip._id !== tripId))
      alert('Trip deleted successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const handleCreateBooking = async (tripId) => {
    try {
      setBookingLoading(true)

      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tripId })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to create booking')
      }

      setBookings(previous => [...previous, result.booking])
      alert('Booking request created successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setBookingLoading(false)
    }
  }

const handlePayment = async (bookingId) => {
  if (!window.confirm('Proceed with this demo payment?')) return

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/bookings/${bookingId}/pay`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Payment failed')
    }

    setBookings(previous =>
      previous.map(booking =>
        booking._id === bookingId ? result.booking : booking
      )
    )

    alert('Demo payment successful!')
  } catch (error) {
    alert(error.message)
  }
}


  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return

    try {
      setCancellingBookingId(bookingId)

      const response = await fetch(
        `${API_BASE_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to cancel booking')
      }

      setBookings(previous =>
        previous.map(booking =>
          booking._id === bookingId ? result.booking : booking
        )
      )

      alert('Booking cancelled successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setCancellingBookingId(null)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (!token || !user) return null

  return (
    <div className="dashboard-page">
      
<nav className="dashboard-nav">
  <Link to="/" className="dashboard-logo">
    Go<span>Venture.</span>
  </Link>

  <div className="dashboard-nav-actions">
    {user.role === 'admin' && (
      <Link to="/admin" className="dashboard-admin-link">
        Admin Dashboard ↗
      </Link>
    )}

    <button onClick={handleLogout} className="dashboard-logout">
      Log out
    </button>
  </div>
</nav>


      <main className="dashboard-container">
        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-label">
              ✦ YOUR NEXT CHAPTER BEGINS HERE
            </span>

            <h1>
              Welcome back,<br />
              <span>{user.name?.split(' ')[0]}.</span>
            </h1>

            <p>
              The world is full of beautiful places.
              Your next unforgettable journey is waiting.
            </p>

            <Link to="/" className="welcome-button">
              Explore destinations <span>↗</span>
            </Link>
          </div>

          <div className="welcome-bottom">
            <span>DISCOVER · DREAM · EXPLORE</span>
            <span>GO BEYOND THE ORDINARY</span>
          </div>
        </section>

        <section className="dashboard-profile">
          <div className="profile-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <span className="profile-tag">YOUR PROFILE</span>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span className="traveller-badge">Traveller</span>
          </div>
        </section>

        <section className="dashboard-trips">
          <div className="trips-heading">
            <div>
              <h2>My trips & bookings</h2>
              <p>
                You have {trips.length} planned adventure
                {trips.length !== 1 ? 's' : ''}.
              </p>
            </div>
          </div>

          {loading && (
            <div className="empty-trips">
              <p>Loading your adventures...</p>
            </div>
          )}

          {!loading && error && (
            <div className="empty-trips">
              <h3>Unable to load your trips</h3>
              <p>{error}</p>
              <button
                className="explore-link"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && trips.length === 0 && (
            <div className="empty-trips">
              <div className="empty-trip-icon">✈</div>
              <h3>Your next adventure awaits.</h3>
              <p>You haven't planned any trips yet. Let's change that!</p>
              <Link to="/" className="explore-link">
                Explore destinations ↗
              </Link>
            </div>
          )}

          {!loading && !error && trips.length > 0 && (
            <div className="trips-list">
              {trips.map(trip => {
                const booking = bookings.find(item => {
                  const bookingTripId =
                    typeof item.trip === 'object'
                      ? item.trip?._id
                      : item.trip

                  return bookingTripId === trip._id &&
                    item.status !== 'cancelled'
                })

                return (
                  <article className="trip-card" key={trip._id}>
                    <div className="trip-card-top">
                      <div>
                        <span className="trip-label">YOUR ADVENTURE</span>
                        <h3>{trip.destination}</h3>
                      </div>

                      <div className="trip-actions">
                        <span className={`trip-status ${trip.status}`}>
                          {trip.status}
                        </span>

                        <button
                          className="delete-trip-btn"
                          onClick={() => handleDeleteTrip(trip._id)}
                          disabled={deletingId === trip._id}
                        >
                          {deletingId === trip._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>

                    <div className="booking-controls">
                      {booking ? (
                        <>
                          <p>
                            Booking status:{' '}
                            <strong>{booking.status}</strong>
                          </p>

                          <p>
                            Payment:{' '}
                            <strong>{booking.paymentStatus}</strong>
                          </p>{booking.paymentStatus !== 'paid' && (
  <button
    type="button"
    className="premium-booking-btn"
    onClick={() => handlePayment(booking._id)}
  >
    <span>
      Pay Now — ₹{Number(booking.amount).toLocaleString('en-IN')}
    </span>
    <span className="booking-arrow">↗</span>
  </button>
)}

                          <button
                            type="button"
                            className="cancel-booking-btn"
                            disabled={cancellingBookingId === booking._id}
                            onClick={() => handleCancelBooking(booking._id)}
                          >
                            <span>
                              {cancellingBookingId === booking._id
                                ? 'Cancelling...'
                                : 'Cancel booking'}
                            </span>
                            <span className="booking-arrow">↗</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="premium-booking-btn"
                          disabled={bookingLoading}
                          onClick={() => handleCreateBooking(trip._id)}
                        >
                          <span>
                            {bookingLoading ? 'Please wait...' : 'Book this trip'}
                          </span>
                          <span className="booking-arrow">↗</span>
                        </button>
                      )}
                    </div>

                    <div className="trip-details">
                      <div>
                        <span>TRAVEL DATE</span>
                        <p>
                          {new Date(trip.travelDate).toLocaleDateString(
                            'en-IN',
                            {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            }
                          )}
                        </p>
                      </div>

                      <div>
                        <span>TRAVELLERS</span>
                        <p>{trip.travellers} people</p>
                      </div>

                      <div>
                        <span>DURATION</span>
                        <p>{trip.duration} days</p>
                      </div>

                      <div>
                        <span>ESTIMATED TOTAL</span>
                        <p>
                          ₹{Number(trip.estimatedTotal).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="saved-itinerary">
                      <button
                        type="button"
                        className="itinerary-toggle"
                        onClick={() => toggleItinerary(trip._id)}
                      >
                        <span>
                          ✦ {expandedTrips[trip._id]
                            ? 'Hide itinerary'
                            : 'View day-wise itinerary'}
                        </span>

                        <span>
                          {expandedTrips[trip._id] ? '−' : '+'}
                        </span>
                      </button>

                      {expandedTrips[trip._id] && (
                        <div className="saved-itinerary-content">
                          {trip.itinerary?.length > 0 ? (
                            trip.itinerary.map(day => (
                              <div className="saved-day" key={day.day}>
                                <h4>Day {day.day}</h4>

                                {day.activities?.length > 0 ? (
                                  day.activities.map((activity, index) => (
                                    <div
                                      className="saved-activity"
                                      key={activity._id || index}
                                    >
                                      <div className="saved-activity-time">
                                        {activity.time || 'Time not set'}
                                      </div>

                                      <div>
                                        <h5>{activity.title}</h5>
                                        {activity.description && (
                                          <p>{activity.description}</p>
                                        )}
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <p>No activities added for this day.</p>
                                )}
                              </div>
                            ))
                          ) : (
                            <p className="no-itinerary">
                              No itinerary has been added to this trip yet.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Dashboard
