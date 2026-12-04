
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './App.css'

const destinations = [
  {
    name: 'Manali',
    country: 'Himachal Pradesh, India',
    category: 'Mountains',
    price: '₹12,000',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900'
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    category: 'Beaches',
    price: '₹35,000',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900'
  },
  {
    name: 'Swiss Alps',
    country: 'Switzerland',
    category: 'Mountains',
    price: '₹85,000',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900'
  },
  {
    name: 'Jaipur',
    country: 'Rajasthan, India',
    category: 'Culture',
    price: '₹9,000',
    image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900'
  }
]

function createSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const [worldResults, setWorldResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')

  const token = localStorage.getItem('token')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    user = null
  }

  // SEARCH WORLDWIDE DESTINATIONS
  useEffect(() => {
    const query = search.trim()

    if (query.length < 2) {
      setWorldResults([])
      setLoading(false)
      setSearchError('')
      return
    }

    const controller = new AbortController()

    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        setSearchError('')

        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=15&language=en&format=json`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Unable to search destinations right now.')
        }

        const data = await response.json()

        setWorldResults(data.results || [])
      } catch (error) {
        if (error.name !== 'AbortError') {
          setSearchError('Search is temporarily unavailable. Please try again.')
          setWorldResults([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 500)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search])

  const filteredDestinations = destinations.filter((destination) => {
    const matchesCategory =
      category === 'All' || destination.category === category

    return matchesCategory
  })

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
  }

  const showWorldSearch = search.trim().length >= 2

  return (
    <div className="home-page">

      {/* NAVIGATION */}
      <nav className="navbar">
        <a className="logo" href="#home">
          Go<span>Venture.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#destinations">Destinations</a>
          <a href="#experiences">Experiences</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          {token ? (
            <>
              <Link to="/dashboard" className="login-link">
                My Trips
              </Link>

              <span className="login-link">
                Hi, {user?.name || 'Traveller'}
              </span>

              <button className="signup-btn" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Log in
              </Link>

              <Link to="/register" className="signup-btn">
                Get Started ↗
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-tag">
            ✦ YOUR NEXT CHAPTER STARTS HERE
          </p>

          <h1>
            Discover places.
            <br />
            <span>Collect moments.</span>
          </h1>

          <p className="hero-description">
            Explore extraordinary destinations and create journeys
            that stay with you forever.
          </p>

          <a href="#destinations" className="hero-btn">
            Explore destinations ↗
          </a>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="destinations-section" id="destinations">
        <div className="section-heading">
          <p className="section-tag">THE WORLD IS WAITING</p>
          <h2>Find your next escape.</h2>
          <p>Discover places across the world and plan your next adventure.</p>
        </div>

        {/* WORLDWIDE SEARCH */}
        <div className="destination-controls">
          <input
            type="search"
            placeholder="Search any city or country worldwide..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {!showWorldSearch && (
            <div className="category-filters">
              {['All', 'Mountains', 'Beaches', 'Culture'].map((item) => (
                <button
                  key={item}
                  className={category === item ? 'active-filter' : ''}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* WORLDWIDE SEARCH RESULTS */}
        {showWorldSearch ? (
          <div>
            <div className="section-heading">
              <p className="section-tag">EXPLORE THE WORLD</p>
              <h2>Search results</h2>
              <p>Places matching "{search}"</p>
            </div>

            {loading && (
              <p className="no-results">
                Searching destinations around the world...
              </p>
            )}

            {searchError && (
              <p className="no-results">{searchError}</p>
            )}

            {!loading && !searchError && worldResults.length > 0 && (
              <div className="destination-grid">
                {worldResults.map((place) => {
                  const location =
                    [place.admin1, place.country]
                      .filter(Boolean)
                      .join(', ')

                  return (
                    <Link
                      to={`/destination/${createSlug(place.name)}`}
                      className="destination-card"
                      key={`${place.id}-${place.name}`}
                    >
                      <div
                        className="destination-image"
                        style={{
                          background: 'linear-gradient(135deg, #173b35, #55796c)',
                          minHeight: '190px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <span style={{ fontSize: '55px' }}>🌍</span>

                        <span className="destination-category">
                          Worldwide
                        </span>
                      </div>

                      <div className="destination-info">
                        <div>
                          <h3>{place.name}</h3>
                          <p>{location || 'Explore this destination'}</p>
                        </div>

                        <div className="destination-price">
                          <small>Discover</small>
                          <strong>Explore ↗</strong>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}

            {!loading && !searchError && worldResults.length === 0 && (
              <p className="no-results">
                No matching places found. Try another city or country.
              </p>
            )}
          </div>
        ) : (
          <>
            {/* FEATURED DESTINATIONS */}
            <div className="destination-grid">
              {filteredDestinations.map((destination) => (
                <Link
                  to={`/destination/${createSlug(destination.name)}`}
                  className="destination-card"
                  key={destination.name}
                >
                  <div className="destination-image">
                    <img
                      src={destination.image}
                      alt={destination.name}
                    />

                    <span className="destination-category">
                      {destination.category}
                    </span>
                  </div>

                  <div className="destination-info">
                    <div>
                      <h3>{destination.name}</h3>
                      <p>{destination.country}</p>
                    </div>

                    <div className="destination-price">
                      <small>Starting from</small>
                      <strong>{destination.price}</strong>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {filteredDestinations.length === 0 && (
              <p className="no-results">
                No destinations found.
              </p>
            )}
          </>
        )}
      </section>

      {/* EXPERIENCES */}
      <section className="experience-section" id="experiences">
        <div className="experience-content">
          <p className="section-tag">TRAVEL DIFFERENTLY</p>

          <h2>
            Not just trips.
            <br />
            Stories worth telling.
          </h2>

          <p>
            Plan your journeys, discover hidden gems and keep all
            your travel plans together in one place.
          </p>

          <Link
            to={token ? '/dashboard' : '/register'}
            className="hero-btn"
          >
            Start your journey ↗
          </Link>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <p className="section-tag">ABOUT GOVENTURE</p>

        <h2>Made for the love of exploring.</h2>

        <p>
          GoVenture helps travellers discover destinations and
          organize their adventures with ease.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a className="logo" href="#home">
          Go<span>Venture.</span>
        </a>

        <p>Travel far. Feel more. Remember forever.</p>

        <small>
          © 2026 GoVenture. All rights reserved.
        </small>
      </footer>

    </div>
  )
}

export default App
