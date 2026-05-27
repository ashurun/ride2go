import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Tracking.css'

const rideInfo = {
  id: 1,
  driver: 'Rajesh Kumar',
  avatar: 'RK',
  rating: 4.8,
  car: 'Swift Dzire',
  plate: 'DL 4C AB 1234',
  color: 'White',
  phone: '+91 98765 43210',
  from: 'Kashmere Gate, Delhi',
  to: 'MI Road, Jaipur',
  eta: '1h 45m',
  progress: 62, // percent
  currentLocation: 'Gurugram Expressway',
  departedAt: '8:00 AM',
  arrivalEst: '1:30 PM',
  passengers: [
    { name: 'You', avatar: 'A', pickup: 'Kashmere Gate' },
    { name: 'Kavya R.', avatar: 'KR', pickup: 'IFFCO Chowk' },
  ],
}

const tripUpdates = [
  { time: '8:05 AM', text: 'Ride started from Kashmere Gate' },
  { time: '8:47 AM', text: 'Picked up Kavya at IFFCO Chowk' },
  { time: '9:10 AM', text: 'Passing Manesar Toll' },
]

function Tracking() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [eta, setEta] = useState(rideInfo.eta)
  const [progress, setProgress] = useState(rideInfo.progress)
  const [chatOpen, setChatOpen] = useState(false)
  const [msgInput, setMsgInput] = useState('')
  const [messages, setMessages] = useState([
    { from: 'driver', text: 'On the way! ETA ~2 hours.', time: '8:02 AM' },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => Math.min(100, p + 0.5))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const sendMessage = () => {
    if (!msgInput.trim()) return
    setMessages(prev => [...prev, { from: 'me', text: msgInput, time: 'Now' }])
    setMsgInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, { from: 'driver', text: 'Got it! See you soon 👍', time: 'Now' }])
    }, 1500)
  }

  return (
    <div className="tracking-page">
      {/* Header */}
      <header className="tracking-header">
        <button className="back-nav-btn" onClick={() => navigate('/my-rides')} id="tracking-back-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 className="tracking-title">Live Tracking</h2>
        <button className="sos-btn" id="sos-btn">SOS</button>
      </header>

      {/* Map Simulation */}
      <div className="tracking-map">
        <div className="map-bg">
          {/* Animated road lines */}
          <div className="road-line road-h1" />
          <div className="road-line road-h2" />
          <div className="road-line road-v1" />
          <div className="map-grid">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="grid-block" />
            ))}
          </div>
        </div>

        {/* Route line */}
        <svg className="route-svg" viewBox="0 0 300 200" fill="none">
          <path
            d="M 30 160 C 60 140, 80 120, 120 100 C 160 80, 200 60, 270 40"
            stroke="url(#routeGrad)"
            strokeWidth="3"
            strokeDasharray="6 3"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="routeGrad" x1="30" y1="160" x2="270" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#10B981"/>
              <stop offset="1" stopColor="#3B82F6"/>
            </linearGradient>
          </defs>
          {/* Start pin */}
          <circle cx="30" cy="160" r="6" fill="#10B981"/>
          {/* End pin */}
          <circle cx="270" cy="40" r="6" fill="#EF4444"/>
        </svg>

        {/* Car marker */}
        <div
          className="car-marker"
          style={{ left: `${20 + progress * 0.56}%`, top: `${72 - progress * 0.32}%` }}
        >
          <div className="car-pulse" />
          <div className="car-icon-wrap">🚗</div>
        </div>

        {/* ETA overlay */}
        <div className="map-eta-card">
          <div className="eta-value">{eta}</div>
          <div className="eta-label">ETA</div>
        </div>

        {/* Location tag */}
        <div className="current-location-tag">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor"/>
          </svg>
          {rideInfo.currentLocation}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="trip-progress-section">
        <div className="trip-endpoints">
          <div className="endpoint">
            <div className="ep-dot green" />
            <div>
              <div className="ep-city">{rideInfo.from.split(',')[0]}</div>
              <div className="ep-time">{rideInfo.departedAt}</div>
            </div>
          </div>
          <div className="trip-bar-wrap">
            <div className="trip-bar-track">
              <div className="trip-bar-fill" style={{ width: `${progress}%` }} />
              <div className="trip-bar-car" style={{ left: `${progress}%` }}>🚗</div>
            </div>
            <div className="trip-percent">{Math.round(progress)}%</div>
          </div>
          <div className="endpoint endpoint-right">
            <div>
              <div className="ep-city">{rideInfo.to.split(',')[0]}</div>
              <div className="ep-time">{rideInfo.arrivalEst}</div>
            </div>
            <div className="ep-dot red" />
          </div>
        </div>
      </div>

      {/* Driver Card */}
      <div className="driver-card glass-card-static">
        <div className="driver-card-left">
          <div className="avatar avatar-md">
            <span>{rideInfo.avatar}</span>
          </div>
          <div>
            <div className="driver-name">{rideInfo.driver}</div>
            <div className="driver-car">{rideInfo.car} · {rideInfo.color} · {rideInfo.plate}</div>
            <div className="driver-rating">
              <span className="star filled">★</span>
              <span>{rideInfo.rating}</span>
            </div>
          </div>
        </div>
        <div className="driver-card-actions">
          <a href={`tel:${rideInfo.phone}`} className="driver-action-btn" id="call-driver-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l1.06-.95a2 2 0 0 1 2.1-.45c.91.339 1.853.573 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
          </a>
          <button
            className="driver-action-btn"
            onClick={() => setChatOpen(v => !v)}
            id="chat-driver-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Chat Panel */}
      {chatOpen && (
        <div className="chat-panel glass-card-static animate-fadeInUp">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.from === 'me' ? 'bubble-me' : 'bubble-driver'}`}>
                <p>{msg.text}</p>
                <span className="bubble-time">{msg.time}</span>
              </div>
            ))}
          </div>
          <div className="chat-input-row">
            <input
              className="input-field chat-input"
              placeholder="Message driver…"
              value={msgInput}
              onChange={e => setMsgInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              id="chat-input"
            />
            <button className="chat-send-btn" onClick={sendMessage} id="chat-send-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Trip Updates */}
      <div className="trip-updates">
        <h3 className="updates-title">Trip Updates</h3>
        {tripUpdates.map((u, i) => (
          <div key={i} className="update-item">
            <div className="update-dot" />
            <div>
              <span className="update-time">{u.time}</span>
              <span className="update-text">{u.text}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Passengers */}
      <div className="tracking-passengers glass-card-static">
        <h3 className="passengers-title">Co-passengers</h3>
        <div className="passengers-list">
          {rideInfo.passengers.map((p, i) => (
            <div key={i} className="passenger-chip">
              <div className="avatar avatar-xs"><span>{p.avatar}</span></div>
              <div>
                <div className="pax-name">{p.name}</div>
                <div className="pax-pickup">📍 {p.pickup}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Tracking
