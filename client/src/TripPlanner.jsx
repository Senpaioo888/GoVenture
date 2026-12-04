
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_BASE_URL from './api'
import './TripPlanner.css'

const tripPrices = {
  manali: 8999,
  bali: 24999,
  'swiss-alps': 89999,
  jaipur: 6999
}

function TripPlanner() {
  const { name } = useParams()
  const navigate = useNavigate()

  const [travelDate, setTravelDate] = useState('')
  const [travellers, setTravellers] = useState(2)
  const [duration, setDuration] = useState(3)
  const [created, setCreated] = useState(false)
  const [saving, setSaving] = useState(false)

  const [itinerary, setItinerary] = useState([
    { day: 1, activities: [{ title: '', time: '', description: '' }] },
    { day: 2, activities: [{ title: '', time: '', description: '' }] },
    { day: 3, activities: [{ title: '', time: '', description: '' }] }
  ])

  const destination = name
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

  const price = tripPrices[name] || 8999
  const total = price * Number(travellers)

  function changeDuration(value) {
    const days = Number(value)
    setDuration(value)

    setItinerary(previous => {
      return Array.from({ length: days }, (_, index) => {
        return previous[index] || {
          day: index + 1,
          activities: [{ title: '', time: '', description: '' }]
        }
      })
    })
  }

  function updateActivity(dayIndex, activityIndex, field, value) {
    setItinerary(previous =>
      previous.map((day, index) => {
        if (index !== dayIndex) return day

        return {
          ...day,
          activities: day.activities.map((activity, aIndex) =>
            aIndex === activityIndex
              ? { ...activity, [field]: value }
              : activity
          )
        }
      })
    )
  }

  function addActivity(dayIndex) {
    setItinerary(previous =>
      previous.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              activities: [
                ...day.activities,
                { title: '', time: '', description: '' }
              ]
            }
          : day
      )
    )
  }

  function removeActivity(dayIndex, activityIndex) {
    setItinerary(previous =>
      previous.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              activities: day.activities.filter(
                (_, aIndex) => aIndex !== activityIndex
              )
            }
          : day
      )
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const token = localStorage.getItem('token')

    if (!token) {
      alert('Please log in before creating a trip.')
      navigate('/login')
      return
    }

    const incomplete = itinerary.some(day =>
      day.activities.some(activity =>
        !activity.title.trim()
      )
    )

    if (incomplete) {
      alert('Please enter a name for every activity, or remove empty activities.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          destination,
          travelDate,
          travellers: Number(travellers),
          duration: Number(duration),
          estimatedTotal: total,
          itinerary
        })
      })
      console.log('ITINERARY BEING SENT:', JSON.stringify(itinerary, null, 2))
console.log('SERVER RESPONSE:', response.status)

      const data = await response.json()
      console.log('FULL SERVER RESPONSE:', data)

      if (!response.ok) {
        throw new Error(data.message || 'Could not save trip')
      }

      setCreated(true)
    } catch (error) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="planner-page">
      <nav className="planner-nav">
        <h2 onClick={() => navigate('/')}>GoVenture.</h2>
        <button onClick={() => navigate(`/destination/${name}`)}>
          ← Back to destination
        </button>
      </nav>

      <section className="planner-heading">
        <span>YOUR JOURNEY STARTS HERE</span>
        <h1>Let's plan your escape.</h1>
        <p>Create your perfect trip to {destination}.</p>
      </section>

      <main className="planner-container">
        <form className="planner-form" onSubmit={handleSubmit}>
          <h2>Your trip details</h2>

          <label>Destination</label>
          <input value={destination} readOnly />

          <label>Travel date</label>
          <input
            type="date"
            value={travelDate}
            onChange={event => setTravelDate(event.target.value)}
            min={new Date().toISOString().split('T')[0]}
            required
          />

          <label>Number of travellers</label>
          <input
            type="number"
            min="1"
            max="20"
            value={travellers}
            onChange={event => setTravellers(event.target.value)}
            required
          />

          <label>Duration (days)</label>
          <select
            value={duration}
            onChange={event => changeDuration(event.target.value)}
          >
            <option value="2">2 days</option>
            <option value="3">3 days</option>
            <option value="5">5 days</option>
            <option value="7">7 days</option>
            <option value="10">10 days</option>
          </select>

          <button type="submit" disabled={saving}>
            {saving ? 'Saving your trip...' : 'Create my trip →'}
          </button>
        </form>

        <aside className="planner-summary">
          <span>YOUR TRIP SUMMARY</span>
          <h2>{destination}</h2>
          <p>Estimated starting price per traveller</p>
          <h1>₹{price.toLocaleString('en-IN')}</h1>

          <div className="summary-line">
            <span>Travellers</span>
            <strong>{travellers || 0}</strong>
          </div>

          <div className="summary-line">
            <span>Duration</span>
            <strong>{duration} days</strong>
          </div>

          <div className="summary-line">
            <span>Estimated total</span>
            <strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>

          <p className="planner-note">
            This is an illustrative estimate, not a confirmed booking price.
          </p>
        </aside>
      </main>

      <section className="itinerary-builder">
        <div className="itinerary-heading">
          <span>DESIGN YOUR EXPERIENCE</span>
          <h2>Your day-by-day itinerary</h2>
          <p>Add the experiences you want to enjoy during your journey.</p>
        </div>

        {itinerary.map((day, dayIndex) => (
          <div className="itinerary-day" key={day.day}>
            <div className="day-heading">
              <div>
                <span>YOUR JOURNEY</span>
                <h3>Day {day.day}</h3>
              </div>
              <span>{day.activities.length} activities</span>
            </div>

            {day.activities.map((activity, activityIndex) => (
              <div className="activity-card" key={activityIndex}>
                <div className="activity-card-heading">
                  <h4>Activity {activityIndex + 1}</h4>

                  <button
                    type="button"
                    onClick={() => removeActivity(dayIndex, activityIndex)}
                  >
                    Remove
                  </button>
                </div>

                <label>Activity name</label>
                <input
                  type="text"
                  placeholder="e.g. Visit Solang Valley"
                  value={activity.title}
                  onChange={event =>
                    updateActivity(
                      dayIndex,
                      activityIndex,
                      'title',
                      event.target.value
                    )
                  }
                />

                <label>Time</label>
                <input
                  type="time"
                  value={activity.time}
                  onChange={event =>
                    updateActivity(
                      dayIndex,
                      activityIndex,
                      'time',
                      event.target.value
                    )
                  }
                />

                <label>Description</label>
                <textarea
                  placeholder="Describe what you plan to do..."
                  value={activity.description}
                  onChange={event =>
                    updateActivity(
                      dayIndex,
                      activityIndex,
                      'description',
                      event.target.value
                    )
                  }
                  rows="3"
                />
              </div>
            ))}

            <button
              type="button"
              className="add-activity-button"
              onClick={() => addActivity(dayIndex)}
            >
              + Add another activity
            </button>
          </div>
        ))}
      </section>

      {created && (
        <div className="planner-success">
          <h2>Your trip plan is ready! ✨</h2>
          <p>
            Your {duration}-day trip to {destination} for {travellers} traveller(s)
            has been saved with your itinerary.
          </p>
          <button onClick={() => navigate('/dashboard')}>
            View my trips →
          </button>
        </div>
      )}
    </div>
  )
}

export default TripPlanner
