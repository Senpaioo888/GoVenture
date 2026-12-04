
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './Destination.css'

const destinationData = {
  manali: {
    name: 'Manali',
    country: 'Himachal Pradesh, India',
    description: 'Escape to the mountains, breathe in the fresh Himalayan air, and discover the magic of Manali.',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1800&q=85',
    price: '₹8,999',
    season: 'October – June',
    attractions: ['Solang Valley', 'Hadimba Temple', 'Rohtang Pass', 'Old Manali']
  },
  bali: {
    name: 'Bali',
    country: 'Indonesia',
    description: 'Discover tropical beaches, lush rice terraces, beautiful temples and unforgettable sunsets.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1800&q=85',
    price: '₹24,999',
    season: 'April – October',
    attractions: ['Ubud', 'Uluwatu Temple', 'Nusa Penida', 'Seminyak Beach']
  },
  'swiss-alps': {
    name: 'Swiss Alps',
    country: 'Switzerland',
    description: 'Experience breathtaking alpine landscapes, peaceful villages and unforgettable mountain adventures.',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1800&q=85',
    price: '₹89,999',
    season: 'June – September',
    attractions: ['Jungfraujoch', 'Zermatt', 'Interlaken', 'Lake Geneva']
  },
  jaipur: {
    name: 'Jaipur',
    country: 'Rajasthan, India',
    description: 'Explore royal palaces, colourful markets, historic forts and the rich heritage of Rajasthan.',
    image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1800&q=85',
    price: '₹6,999',
    season: 'October – March',
    attractions: ['Hawa Mahal', 'Amber Fort', 'City Palace', 'Jantar Mantar']
  }
}

const OVERPASS_SERVERS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
]

function Destination() {
  const { name } = useParams()
  const navigate = useNavigate()

  const [place, setPlace] = useState(destinationData[name] || null)
  const [loading, setLoading] = useState(!destinationData[name])
  const [error, setError] = useState('')
  const [imageCredit, setImageCredit] = useState(null)

  useEffect(() => {
    const existingPlace = destinationData[name]

    if (existingPlace) {
      setPlace(existingPlace)
      setLoading(false)
      setError('')
      setImageCredit(null)
      return
    }

    const controller = new AbortController()
    const searchName = (name || '').replaceAll('-', ' ')

    const findDestination = async () => {
      try {
        setLoading(true)
        setError('')
        setPlace(null)
        setImageCredit(null)

        // 1. FIND DESTINATION INFORMATION
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchName)}&count=10&language=en&format=json`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Unable to load destination information.')
        }

        const data = await response.json()
        const results = data.results || []

        const exactMatches = results.filter(
          item => item.name?.toLowerCase() === searchName.toLowerCase()
        )

        const matchedPlace = exactMatches.length
          ? [...exactMatches].sort((a, b) => {
              const capitalA = a.feature_code === 'PPLC' ? 1 : 0
              const capitalB = b.feature_code === 'PPLC' ? 1 : 0

              if (capitalA !== capitalB) return capitalB - capitalA

              return (b.population || 0) - (a.population || 0)
            })[0]
          : results[0]

        if (!matchedPlace) {
          setError('We could not find this destination. Please try another place.')
          return
        }

        const latitude = matchedPlace.latitude
        const longitude = matchedPlace.longitude

        const countryName = [
          matchedPlace.admin1,
          matchedPlace.country
        ].filter(Boolean).join(', ')

        // 2. SET INITIAL DESTINATION DETAILS
        setPlace({
          name: matchedPlace.name,
          country: countryName,
          description: `Discover ${matchedPlace.name}, explore its surroundings and create a journey filled with memorable experiences.`,
          image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1800&q=85',
          price: 'Plan your budget',
          season: 'Travel seasons vary by destination',
          attractions: []
        })

        // 3. FIND A REAL DESTINATION PHOTOGRAPH
        try {
          const params = new URLSearchParams({
            action: 'query',
            generator: 'search',
            gsrsearch: `${matchedPlace.name} ${matchedPlace.country || ''}`,
            gsrnamespace: '6',
            gsrlimit: '8',
            prop: 'imageinfo',
            iiprop: 'url|extmetadata',
            iiurlwidth: '1800',
            iiextmetadatafilter: 'Artist|LicenseShortName',
            format: 'json',
            origin: '*'
          })

          const imageResponse = await fetch(
            `https://commons.wikimedia.org/w/api.php?${params}`,
            { signal: controller.signal }
          )

          if (imageResponse.ok) {
            const imageData = await imageResponse.json()
            const pages = Object.values(imageData.query?.pages || {})

            const imagePage = pages.find(page =>
              Boolean(page.imageinfo?.[0]?.thumburl)
            )

            if (imagePage) {
              const info = imagePage.imageinfo[0]
              const metadata = info.extmetadata || {}

              const artist = metadata.Artist?.value
                ?.replace(/<[^>]*>/g, '')
                .trim()

              setPlace(previous => ({
                ...previous,
                image: info.thumburl
              }))

              setImageCredit({
                artist: artist || 'Wikimedia Commons contributor',
                license: metadata.LicenseShortName?.value || 'See source',
                source: info.descriptionurl
              })
            }
          }
        } catch (imageError) {
          if (imageError.name === 'AbortError') throw imageError
        }

        
        // 4. SEARCH FOR TOURIST ATTRACTIONS
        const overpassQuery = `
          [out:json][timeout:30];
          (
            node["tourism"~"attraction|museum|viewpoint"](around:20000,${latitude},${longitude});
            way["tourism"~"attraction|museum|viewpoint"](around:20000,${latitude},${longitude});
            relation["tourism"~"attraction|museum|viewpoint"](around:20000,${latitude},${longitude});

            node["historic"~"monument|castle|memorial|archaeological_site"](around:20000,${latitude},${longitude});
            way["historic"~"monument|castle|memorial|archaeological_site"](around:20000,${latitude},${longitude});
            relation["historic"~"monument|castle|memorial|archaeological_site"](around:20000,${latitude},${longitude});

            node["leisure"="park"]["name:en"](around:20000,${latitude},${longitude});
            way["leisure"="park"]["name:en"](around:20000,${latitude},${longitude});
          );
          out center tags;
        `

        let attractionData = null

        // Try backup servers
        for (const server of OVERPASS_SERVERS) {
          try {
            const attractionResponse = await fetch(server, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: `data=${encodeURIComponent(overpassQuery)}`,
              signal: controller.signal
            })

            if (!attractionResponse.ok) continue

            const result = await attractionResponse.json()

            if (Array.isArray(result.elements)) {
              attractionData = result
              break
            }
          } catch (attractionError) {
            if (attractionError.name === 'AbortError') throw attractionError
          }
        }

        // 5. PRIORITIZE FAMOUS ATTRACTIONS AND ENGLISH NAMES
        if (attractionData) {
          const realAttractions = (attractionData.elements || [])
            .map(item => {
              const tags = item.tags || {}

              // Prefer English names
              const englishName =
                tags['name:en'] ||
                tags['official_name:en'] ||
                tags['int_name'] ||
                (tags.name && /^[\x00-\x7F]+$/.test(tags.name)
                  ? tags.name
                  : null)

              if (!englishName) return null

              // Give higher scores to well-documented landmarks
              let score = 0

              if (tags.wikidata) score += 6
              if (tags.wikipedia) score += 5
              if (tags.heritage) score += 3
              if (tags.tourism === 'attraction') score += 4
              if (tags.tourism === 'museum') score += 3
              if (tags.tourism === 'viewpoint') score += 2
              if (tags.historic) score += 2
              if (tags.leisure === 'park') score += 1

              return {
                name: englishName.trim(),
                score,
                latitude: item.lat ?? item.center?.lat,
                longitude: item.lon ?? item.center?.lon
              }
            })
            .filter(Boolean)
            .sort((a, b) => {
              if (a.score !== b.score) {
                return b.score - a.score
              }

              const distanceA = a.latitude != null && a.longitude != null
                ? Math.hypot(a.latitude - latitude, a.longitude - longitude)
                : Infinity

              const distanceB = b.latitude != null && b.longitude != null
                ? Math.hypot(b.latitude - latitude, b.longitude - longitude)
                : Infinity

              return distanceA - distanceB
            })
            .filter((item, index, list) =>
              list.findIndex(place =>
                place.name.toLowerCase() === item.name.toLowerCase()
              ) === index
            )
            .slice(0, 8)
            .map(item => item.name)

          if (realAttractions.length > 0) {
            setPlace(previous => ({
              ...previous,
              attractions: realAttractions
            }))
          }
        }


        // 5. CLEAN AND REMOVE DUPLICATE ATTRACTIONS
        if (attractionData) {
          const realAttractions = (attractionData.elements || [])
            .filter(item => {
              const tags = item.tags || {}

              return Boolean(tags.name) && (
                tags.tourism === 'attraction' ||
                tags.tourism === 'museum' ||
                tags.tourism === 'viewpoint' ||
                tags.historic === 'monument' ||
                tags.historic === 'castle' ||
                tags.historic === 'memorial' ||
                tags.leisure === 'park'
              )
            })
            .map(item => ({
              name: item.tags.name,
              latitude: item.lat ?? item.center?.lat,
              longitude: item.lon ?? item.center?.lon
            }))
            .sort((a, b) => {
              const distanceA = a.latitude != null && a.longitude != null
                ? Math.hypot(a.latitude - latitude, a.longitude - longitude)
                : Infinity

              const distanceB = b.latitude != null && b.longitude != null
                ? Math.hypot(b.latitude - latitude, b.longitude - longitude)
                : Infinity

              return distanceA - distanceB
            })
            .filter((item, index, list) =>
              list.findIndex(place =>
                place.name.toLowerCase() === item.name.toLowerCase()
              ) === index
            )
            .slice(0, 8)
            .map(item => item.name)

          if (realAttractions.length > 0) {
            setPlace(previous => ({
              ...previous,
              attractions: realAttractions
            }))
          }
        }

      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load this destination. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    findDestination()

    return () => controller.abort()
  }, [name])

  // 6. LOADING SCREEN
  if (loading) {
    return (
      <div className="destination-not-found">
        <h1>Discovering your destination...</h1>
        <p>Finding destination information, photographs and places to explore.</p>
      </div>
    )
  }

  // 7. ERROR SCREEN
  if (!place) {
    return (
      <div className="destination-not-found">
        <h1>Destination unavailable</h1>
        <p>{error || 'We could not find this destination.'}</p>
        <button onClick={() => navigate('/')}>
          Back to GoVenture
        </button>
      </div>
    )
  }

  // 8. DESTINATION PAGE
  return (
    <div className="destination-page">
      <nav className="destination-nav">
        <h2 onClick={() => navigate('/')}>GoVenture.</h2>
        <button onClick={() => navigate('/')}>← Back to explore</button>
      </nav>

      <section
        className="destination-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(10,25,20,.75), rgba(10,25,20,.15)), url("${place.image}")`
        }}
      >
        <div className="destination-hero-content">
          <span>DISCOVER YOUR NEXT JOURNEY</span>
          <h1>{place.name}</h1>
          <p>{place.country}</p>
        </div>
      </section>

      {imageCredit && (
        <div style={{
          padding: '10px 8%',
          background: '#f5f3ee',
          color: '#52635b',
          fontSize: '12px'
        }}>
          Photo: {imageCredit.artist} · {imageCredit.license}
          {' · '}
          <a
            href={imageCredit.source}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#285d4e' }}
          >
            View image source
          </a>
        </div>
      )}

      <main className="destination-content">
        <section className="destination-intro">
          <div>
            <span className="section-eyebrow">THE EXPERIENCE</span>
            <h2>Some places stay with you forever.</h2>
            <p>{place.description}</p>
          </div>

          <div className="destination-price">
            <span>YOUR NEXT ADVENTURE</span>
            <h2>{place.price}</h2>
            <p>
              {destinationData[name]
                ? 'Indicative price per person'
                : 'Choose your dates and travellers to plan your budget'}
            </p>

            <button onClick={() => navigate(`/destination/${name}/plan`)}>
              Plan your trip →
            </button>
          </div>
        </section>

        <section className="attractions-section">
          <span className="section-eyebrow">EXPLORE THE DESTINATION</span>
          <h2>Places worth discovering.</h2>
          <p className="best-season">
            Best time to visit: {place.season}
          </p>

          {place.attractions.length > 0 ? (
            <div className="attractions-grid">
              {place.attractions.map((attraction, index) => (
                <div className="attraction-card" key={attraction}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{attraction}</h3>
                </div>
              ))}
            </div>
          ) : (
            <p>
              We couldn't retrieve verified attractions right now.
              Please try again later or start planning your journey.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}

export default Destination
