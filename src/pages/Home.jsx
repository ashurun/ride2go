import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './Home.css'

const savedPlaces = [
  { id: 1, label: 'Home', icon: '🏠', address: 'Sector 62, Noida' },
  { id: 2, label: 'Work', icon: '💼', address: 'Connaught Place, Delhi' },
]

const recentSearches = [
  { id: 1, from: 'Delhi', to: 'Jaipur', date: 'Mar 22', price: '₹450–600' },
  { id: 2, from: 'Noida', to: 'Agra', date: 'Mar 20', price: '₹350–500' },
  { id: 3, from: 'Delhi', to: 'Chandigarh', date: 'Mar 18', price: '₹500–700' },
]

const popularRoutes = [
  { id: 1, from: 'Delhi', to: 'Jaipur', rides: '120+ rides/day', time: '5h', price: 'From ₹400' },
  { id: 2, from: 'Mumbai', to: 'Pune', rides: '200+ rides/day', time: '3h', price: 'From ₹300' },
  { id: 3, from: 'Bangalore', to: 'Mysore', rides: '90+ rides/day', time: '3h', price: 'From ₹250' },
  { id: 4, from: 'Delhi', to: 'Agra', rides: '80+ rides/day', time: '3.5h', price: 'From ₹350' },
]

function Home() {
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [seats, setSeats] = useState(1)
  const [activeTab, setActiveTab] = useState('find') // 'find' | 'publish'

  const handleSearch = () => {
    if (!from || !to) return
    navigate(`/search?from=${from}&to=${to}&date=${date}&seats=${seats}`)
  }

  return (
    <div className="home-page">
      {/* Header */}
      <header className="home-header">
        <div className="home-header-left">
          <div className="avatar avatar-sm">
            <span>A</span>
          </div>
          <div>
            <p className="text-caption">Good morning 👋</p>
            <p className="text-subheading">Ashwin</p>
          </div>
        </div>
        <button className="notification-btn" id="notif-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span className="notif-dot" />
        </button>
      </header>

      {/* Mode Toggle */}
      <div className="mode-toggle">
        <button
          className={`mode-btn ${activeTab === 'find' ? 'active' : ''}`}
          onClick={() => setActiveTab('find')}
          id="find-ride-tab"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          Find a Ride
        </button>
        <button
          className={`mode-btn ${activeTab === 'publish' ? 'active' : ''}`}
          onClick={() => setActiveTab('publish')}
          id="publish-ride-tab"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
          </svg>
          Publish a Ride
        </button>
      </div>

      {/* Search Card */}
      {activeTab === 'find' ? (
        <div className="search-card glass-card-static animate-fadeInUp">
          <div className="route-inputs">
            <div className="route-line">
              <div className="dot dot-green" />
              <div className="line" />
              <div className="dot dot-red" />
            </div>
            <div className="route-fields">
              <div className="input-with-icon">
                <input
                  type="text"
                  className="input-field route-input"
                  placeholder="Leaving from..."
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  id="from-input"
                />
              </div>
              <div className="route-divider" />
              <div className="input-with-icon">
                <input
                  type="text"
                  className="input-field route-input"
                  placeholder="Going to..."
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  id="to-input"
                />
              </div>
            </div>
            <button className="swap-btn" id="swap-btn" onClick={() => { setFrom(to); setTo(from); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>
              </svg>
            </button>
          </div>

          <div className="search-options">
            <div className="search-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
              </svg>
              <input
                type="date"
                className="option-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                id="date-input"
              />
            </div>
            <div className="search-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <div className="seats-control">
                <button className="seat-btn" onClick={() => setSeats(Math.max(1, seats - 1))} id="seats-minus">−</button>
                <span className="seat-count">{seats}</span>
                <button className="seat-btn" onClick={() => setSeats(Math.min(6, seats + 1))} id="seats-plus">+</button>
              </div>
              <span className="option-label">seat{seats > 1 ? 's' : ''}</span>
            </div>
          </div>

          <button
            className={`btn btn-primary w-full search-btn ${from && to ? '' : 'btn-disabled'}`}
            onClick={handleSearch}
            disabled={!from || !to}
            id="search-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            Search Rides
          </button>
        </div>
      ) : (
        <div className="search-card glass-card-static animate-fadeInUp">
          <div className="publish-promo">
            <div className="publish-icon">🚗</div>
            <h3>Share your ride, save on fuel</h3>
            <p className="text-caption">Publish your route and let passengers book seats. You set the price.</p>
            <Link to="/publish" className="btn btn-primary w-full" id="goto-publish-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
              </svg>
              Publish a Ride
            </Link>
          </div>
        </div>
      )}

      {/* Saved Places */}
      <section className="home-section animate-fadeInUp delay-1">
        <h3 className="section-title">Saved Places</h3>
        <div className="saved-places">
          {savedPlaces.map((place) => (
            <button
              key={place.id}
              className="saved-place-chip"
              onClick={() => { setFrom(place.address); setActiveTab('find'); }}
            >
              <span className="saved-icon">{place.icon}</span>
              <div>
                <span className="saved-label">{place.label}</span>
                <span className="saved-address">{place.address}</span>
              </div>
            </button>
          ))}
          <button className="saved-place-chip add-place">
            <span className="saved-icon">➕</span>
            <span className="saved-label">Add Place</span>
          </button>
        </div>
      </section>

      {/* Recent Searches */}
      <section className="home-section animate-fadeInUp delay-2">
        <h3 className="section-title">Recent Searches</h3>
        <div className="recent-list">
          {recentSearches.map((s) => (
            <button
              key={s.id}
              className="recent-item glass-card"
              onClick={() => { setFrom(s.from); setTo(s.to); }}
            >
              <div className="recent-route">
                <span className="recent-from">{s.from}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
                <span className="recent-to">{s.to}</span>
              </div>
              <div className="recent-meta">
                <span>{s.date}</span>
                <span className="recent-price">{s.price}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Routes */}
      <section className="home-section animate-fadeInUp delay-3">
        <h3 className="section-title">🔥 Popular Routes</h3>
        <div className="popular-scroll">
          {popularRoutes.map((r) => (
            <button
              key={r.id}
              className="popular-card glass-card"
              onClick={() => { setFrom(r.from); setTo(r.to); setActiveTab('find'); }}
            >
              <div className="popular-route">{r.from} → {r.to}</div>
              <div className="popular-meta">
                <span className="popular-time">🕐 {r.time}</span>
                <span className="popular-rides">{r.rides}</span>
              </div>
              <div className="popular-price">{r.price}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <Link to="/home" className="nav-item active" id="nav-home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          </svg>
          <span>Home</span>
        </Link>
        <Link to="/my-rides" className="nav-item" id="nav-rides">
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

export default Home
