import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './MyRides.css'

const upcomingRides = [
  {
    id: 1,
    type: 'passenger',
    from: 'Delhi',
    to: 'Jaipur',
    date: '25 Mar 2026',
    time: '8:00 AM',
    driver: 'Rajesh Kumar',
    avatar: 'RK',
    rating: 4.8,
    car: 'Swift Dzire · White',
    seats: 1,
    price: 575,
    status: 'confirmed',
  },
  {
    id: 2,
    type: 'driver',
    from: 'Noida',
    to: 'Agra',
    date: '28 Mar 2026',
    time: '7:30 AM',
    passengers: 2,
    seatsLeft: 1,
    price: 350,
    car: 'Honda City · Silver',
    status: 'confirmed',
  },
]

const pastRides = [
  {
    id: 3,
    type: 'passenger',
    from: 'Mumbai',
    to: 'Pune',
    date: '15 Mar 2026',
    time: '9:00 AM',
    driver: 'Priya Malhotra',
    avatar: 'PM',
    rating: 4.9,
    price: 380,
    status: 'completed',
    rated: true,
    userRating: 5,
  },
  {
    id: 4,
    type: 'passenger',
    from: 'Delhi',
    to: 'Chandigarh',
    date: '10 Mar 2026',
    time: '6:00 AM',
    driver: 'Amit Sharma',
    avatar: 'AS',
    rating: 4.6,
    price: 620,
    status: 'completed',
    rated: false,
  },
  {
    id: 5,
    type: 'passenger',
    from: 'Bangalore',
    to: 'Mysore',
    date: '2 Mar 2026',
    time: '8:30 AM',
    driver: 'Sneha Gupta',
    avatar: 'SG',
    rating: 4.7,
    price: 280,
    status: 'cancelled',
    rated: false,
  },
]

function StatusBadge({ status }) {
  const map = {
    confirmed: { label: 'Confirmed', cls: 'badge-green' },
    completed: { label: 'Completed', cls: 'badge-blue' },
    cancelled: { label: 'Cancelled', cls: 'badge-red' },
  }
  const { label, cls } = map[status] || {}
  return <span className={`status-badge ${cls}`}>{label}</span>
}

function RideCard({ ride, navigate }) {
  return (
    <div className="ride-entry glass-card animate-fadeInUp" id={`ride-entry-${ride.id}`}>
      <div className="ride-entry-top">
        <div className="ride-entry-role">
          <span className={`role-tag ${ride.type === 'driver' ? 'role-driver' : 'role-passenger'}`}>
            {ride.type === 'driver' ? '🚗 Driver' : '🪑 Passenger'}
          </span>
          <StatusBadge status={ride.status} />
        </div>
        <div className="ride-entry-price">₹{ride.price}</div>
      </div>

      <div className="ride-entry-route">
        <div className="entry-stop">
          <div className="entry-dot entry-dot-green" />
          <div>
            <div className="entry-city">{ride.from}</div>
            <div className="entry-time">{ride.time}</div>
          </div>
        </div>
        <div className="entry-connector">
          <div className="entry-line" />
        </div>
        <div className="entry-stop">
          <div className="entry-dot entry-dot-red" />
          <div>
            <div className="entry-city">{ride.to}</div>
          </div>
        </div>
      </div>

      <div className="ride-entry-meta">
        <span>📅 {ride.date}</span>
        {ride.type === 'passenger' && (
          <span>
            <div className="avatar avatar-xs inline-avatar"><span>{ride.avatar}</span></div>
            {ride.driver}
          </span>
        )}
        {ride.type === 'driver' && (
          <span>🪑 {ride.passengers} booked · {ride.seatsLeft} left</span>
        )}
      </div>

      <div className="ride-entry-actions">
        {ride.status === 'confirmed' && (
          <>
            <button
              className="btn-entry btn-track"
              onClick={() => navigate(`/tracking/${ride.id}`)}
              id={`track-btn-${ride.id}`}
            >
              Live Track
            </button>
            <button className="btn-entry btn-cancel" id={`cancel-btn-${ride.id}`}>
              Cancel
            </button>
          </>
        )}
        {ride.status === 'completed' && !ride.rated && (
          <button
            className="btn-entry btn-rate"
            onClick={() => navigate(`/trip-complete/${ride.id}`)}
            id={`rate-btn-${ride.id}`}
          >
            ⭐ Rate Trip
          </button>
        )}
        {ride.status === 'completed' && ride.rated && (
          <div className="rated-row">
            <span>Your rating:</span>
            {[...Array(5)].map((_, i) => (
              <span key={i} className={`star-sm ${i < ride.userRating ? 'filled' : ''}`}>★</span>
            ))}
          </div>
        )}
        {ride.status === 'cancelled' && (
          <button
            className="btn-entry btn-rebook"
            onClick={() => navigate('/home')}
            id={`rebook-btn-${ride.id}`}
          >
            Rebook
          </button>
        )}
      </div>
    </div>
  )
}

function MyRides() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('upcoming')

  return (
    <div className="myrides-page">
      {/* Header */}
      <header className="myrides-header">
        <h2 className="myrides-title">My Rides</h2>
        <button className="notif-icon-btn" id="myrides-notif">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>
      </header>

      {/* Tabs */}
      <div className="myrides-tabs">
        <button
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
          id="tab-upcoming"
        >
          Upcoming
          {upcomingRides.length > 0 && (
            <span className="tab-count">{upcomingRides.length}</span>
          )}
        </button>
        <button
          className={`tab-btn ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
          id="tab-past"
        >
          Past
        </button>
      </div>

      {/* Upcoming */}
      {activeTab === 'upcoming' && (
        <div className="rides-list">
          {upcomingRides.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🚗</div>
              <h3>No upcoming rides</h3>
              <p className="text-secondary">Find a ride or publish yours</p>
              <Link to="/home" className="btn btn-primary mt-lg" id="find-ride-btn">Find a Ride</Link>
            </div>
          ) : (
            upcomingRides.map(ride => (
              <RideCard key={ride.id} ride={ride} navigate={navigate} />
            ))
          )}
        </div>
      )}

      {/* Past */}
      {activeTab === 'past' && (
        <div className="rides-list">
          {pastRides.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No past rides</h3>
              <p className="text-secondary">Your completed rides will appear here</p>
            </div>
          ) : (
            pastRides.map(ride => (
              <RideCard key={ride.id} ride={ride} navigate={navigate} />
            ))
          )}
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <Link to="/home" className="nav-item" id="nav-home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          </svg>
          <span>Home</span>
        </Link>
        <Link to="/my-rides" className="nav-item active" id="nav-rides">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
          </svg>
          <span>My Rides</span>
        </Link>
        <Link to="/publish" className="nav-item nav-publish" id="nav-publish">
          <div className="nav-publish-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </div>
          <span>Publish</span>
        </Link>
        <Link to="/home" className="nav-item" id="nav-chat">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>Chat</span>
        </Link>
        <Link to="/home" className="nav-item" id="nav-profile">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Profile</span>
        </Link>
      </nav>
    </div>
  )
}

export default MyRides
