import { useNavigate, useSearchParams } from 'react-router-dom'
import './SearchResults.css'

const mockResults = [
  {
    id: 1,
    owner: 'Rajesh Kumar',
    avatar: 'RK',
    rating: 4.8,
    reviews: 127,
    verified: true,
    departure: '8:00 AM',
    arrival: '1:30 PM',
    duration: '5h 30m',
    car: 'Swift Dzire',
    color: 'White',
    ac: true,
    pet: false,
    luggage: true,
    seatsLeft: 3,
    pricePerSeat: 500,
    from: 'Kashmere Gate, Delhi',
    to: 'MI Road, Jaipur',
  },
  {
    id: 2,
    owner: 'Priya Malhotra',
    avatar: 'PM',
    rating: 4.9,
    reviews: 89,
    verified: true,
    departure: '9:30 AM',
    arrival: '3:00 PM',
    duration: '5h 30m',
    car: 'Honda City',
    color: 'Silver',
    ac: true,
    pet: true,
    luggage: true,
    seatsLeft: 2,
    pricePerSeat: 450,
    from: 'Rajouri Garden, Delhi',
    to: 'C-Scheme, Jaipur',
  },
  {
    id: 3,
    owner: 'Amit Sharma',
    avatar: 'AS',
    rating: 4.6,
    reviews: 54,
    verified: false,
    departure: '11:00 AM',
    arrival: '4:45 PM',
    duration: '5h 45m',
    car: 'Toyota Innova',
    color: 'Grey',
    ac: true,
    pet: false,
    luggage: true,
    seatsLeft: 5,
    pricePerSeat: 550,
    from: 'Dwarka, Delhi',
    to: 'Vaishali Nagar, Jaipur',
  },
  {
    id: 4,
    owner: 'Sneha Gupta',
    avatar: 'SG',
    rating: 4.7,
    reviews: 42,
    verified: true,
    departure: '2:00 PM',
    arrival: '7:15 PM',
    duration: '5h 15m',
    car: 'Hyundai Creta',
    color: 'Blue',
    ac: true,
    pet: false,
    luggage: true,
    seatsLeft: 3,
    pricePerSeat: 480,
    from: 'Saket, Delhi',
    to: 'Malviya Nagar, Jaipur',
  },
]

const filters = ['Cheapest', 'Earliest', 'Top Rated', 'AC Only', 'Pet OK']

function SearchResults() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const from = searchParams.get('from') || 'Delhi'
  const to = searchParams.get('to') || 'Jaipur'
  const date = searchParams.get('date') || 'Today'
  const seats = searchParams.get('seats') || '1'

  return (
    <div className="search-page">
      {/* Header */}
      <header className="search-header">
        <button className="back-nav-btn" onClick={() => navigate(-1)} id="search-back-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <div className="search-header-info">
          <div className="search-route-display">
            <span>{from}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
            <span>{to}</span>
          </div>
          <p className="search-meta-display">{date} · {seats} seat{seats > 1 ? 's' : ''}</p>
        </div>
        <button className="filter-icon-btn" id="filter-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>
          </svg>
        </button>
      </header>

      {/* Filters */}
      <div className="filter-chips">
        {filters.map((f, i) => (
          <button key={f} className={`btn-chip ${i === 0 ? 'active' : ''}`} id={`filter-${f.toLowerCase().replace(' ', '-')}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Results count */}
      <div className="results-count">
        <span className="results-number">{mockResults.length} rides</span> found
      </div>

      {/* Results List */}
      <div className="results-list">
        {mockResults.map((ride, index) => (
          <button
            key={ride.id}
            className="ride-card glass-card animate-fadeInUp"
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => navigate(`/ride/${ride.id}`)}
            id={`ride-card-${ride.id}`}
          >
            <div className="ride-card-top">
              <div className="ride-owner-info">
                <div className="avatar avatar-sm">
                  <span>{ride.avatar}</span>
                </div>
                <div>
                  <div className="ride-owner-name">
                    {ride.owner}
                    {ride.verified && <span className="verified-badge" title="Verified">✓</span>}
                  </div>
                  <div className="ride-owner-rating">
                    <span className="star filled">★</span>
                    <span>{ride.rating}</span>
                    <span className="text-muted">({ride.reviews})</span>
                  </div>
                </div>
              </div>
              <div className="ride-price">
                <span className="price-amount">₹{ride.pricePerSeat}</span>
                <span className="price-label">/seat</span>
              </div>
            </div>

            <div className="ride-card-timeline">
              <div className="timeline-point">
                <div className="timeline-time">{ride.departure}</div>
                <div className="timeline-dot-green" />
                <div className="timeline-address">{ride.from}</div>
              </div>
              <div className="timeline-connector">
                <div className="timeline-line" />
                <span className="timeline-duration">{ride.duration}</span>
              </div>
              <div className="timeline-point">
                <div className="timeline-time">{ride.arrival}</div>
                <div className="timeline-dot-red" />
                <div className="timeline-address">{ride.to}</div>
              </div>
            </div>

            <div className="ride-card-bottom">
              <div className="ride-features">
                <span className="ride-car">🚗 {ride.car} · {ride.color}</span>
                <div className="feature-tags">
                  {ride.ac && <span className="feature-tag tag-blue">❄️ AC</span>}
                  {ride.pet && <span className="feature-tag tag-green">🐾 Pet OK</span>}
                  {ride.luggage && <span className="feature-tag tag-purple">🧳 Luggage</span>}
                </div>
              </div>
              <div className="ride-seats-badge">
                <span className={`seats-count ${ride.seatsLeft <= 2 ? 'low' : ''}`}>
                  {ride.seatsLeft} seat{ride.seatsLeft > 1 ? 's' : ''} left
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default SearchResults
