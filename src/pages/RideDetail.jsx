import { useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import './RideDetail.css'

const rideData = {
  id: 1,
  owner: 'Rajesh Kumar',
  avatar: 'RK',
  rating: 4.8,
  reviews: 127,
  verified: true,
  bio: 'Experienced driver. Love road trips and good conversations!',
  memberSince: 'Jan 2024',
  ridesCompleted: 342,
  departure: '8:00 AM',
  arrival: '1:30 PM',
  duration: '5h 30m',
  distance: '280 km',
  date: '25 Mar 2026',
  car: 'Swift Dzire',
  color: 'White',
  plate: 'DL 4C AB 1234',
  ac: true,
  pet: false,
  luggage: true,
  seatsTotal: 4,
  seatsLeft: 3,
  pricePerSeat: 500,
  platformFee: 75,
  from: { city: 'Delhi', address: 'Kashmere Gate Metro Station', time: '8:00 AM' },
  to: { city: 'Jaipur', address: 'MI Road, Near Panch Batti', time: '1:30 PM' },
  stops: [
    { city: 'Gurugram', address: 'IFFCO Chowk', time: '8:45 AM' },
    { city: 'Manesar', address: 'Toll Plaza', time: '9:10 AM' },
  ],
  rules: ['No smoking', 'Music OK', 'Quiet ride option'],
  reviews_list: [
    { name: 'Anita S.', rating: 5, text: 'Punctual and safe driver. Very comfortable ride!', date: 'Mar 15' },
    { name: 'Vikram R.', rating: 4, text: 'Good experience. Car was clean. Slightly late at pickup.', date: 'Mar 10' },
  ],
}

function RideDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [seats, setSeats] = useState(1)
  const ride = rideData
  const totalPrice = (ride.pricePerSeat + ride.platformFee) * seats

  return (
    <div className="detail-page">
      {/* Header */}
      <header className="detail-header">
        <button className="back-nav-btn" onClick={() => navigate(-1)} id="detail-back-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 className="detail-title">Ride Details</h2>
        <button className="share-btn" id="detail-share-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>
          </svg>
        </button>
      </header>

      {/* Route Map Placeholder */}
      <div className="detail-map-placeholder">
        <div className="map-route-visual">
          <div className="map-city map-city-from">
            <div className="map-dot-green" />
            <span>Delhi</span>
          </div>
          <div className="map-route-line">
            <div className="map-stop-dot" />
            <div className="map-stop-dot" />
          </div>
          <div className="map-city map-city-to">
            <div className="map-dot-red" />
            <span>Jaipur</span>
          </div>
        </div>
        <div className="map-stats">
          <span>🕐 {ride.duration}</span>
          <span>📏 {ride.distance}</span>
          <span>📅 {ride.date}</span>
        </div>
      </div>

      {/* Route Timeline */}
      <section className="detail-section animate-fadeInUp">
        <h3 className="detail-section-title">Route</h3>
        <div className="detail-timeline">
          <div className="tl-item tl-start">
            <div className="tl-time">{ride.from.time}</div>
            <div className="tl-marker">
              <div className="tl-dot tl-dot-green" />
              <div className="tl-line" />
            </div>
            <div className="tl-content">
              <div className="tl-city">{ride.from.city}</div>
              <div className="tl-address">{ride.from.address}</div>
            </div>
          </div>

          {ride.stops.map((stop, i) => (
            <div key={i} className="tl-item tl-stop">
              <div className="tl-time">{stop.time}</div>
              <div className="tl-marker">
                <div className="tl-dot tl-dot-yellow" />
                <div className="tl-line" />
              </div>
              <div className="tl-content">
                <div className="tl-city">{stop.city}</div>
                <div className="tl-address">{stop.address}</div>
              </div>
            </div>
          ))}

          <div className="tl-item tl-end">
            <div className="tl-time">{ride.to.time}</div>
            <div className="tl-marker">
              <div className="tl-dot tl-dot-red" />
            </div>
            <div className="tl-content">
              <div className="tl-city">{ride.to.city}</div>
              <div className="tl-address">{ride.to.address}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Owner Profile */}
      <section className="detail-section animate-fadeInUp delay-1">
        <h3 className="detail-section-title">Your driver</h3>
        <div className="owner-card glass-card-static">
          <div className="owner-top">
            <div className="avatar avatar-lg">
              <span>{ride.avatar}</span>
            </div>
            <div className="owner-info">
              <div className="owner-name">
                {ride.owner}
                {ride.verified && <span className="verified-badge">✓</span>}
              </div>
              <div className="owner-stats">
                <span className="star filled">★</span>
                <span>{ride.rating}</span>
                <span className="text-muted">· {ride.reviews} reviews</span>
              </div>
              <div className="owner-meta">
                <span>🚗 {ride.ridesCompleted} rides</span>
                <span>📅 Since {ride.memberSince}</span>
              </div>
            </div>
          </div>
          <p className="owner-bio">"{ride.bio}"</p>
        </div>
      </section>

      {/* Car Details */}
      <section className="detail-section animate-fadeInUp delay-2">
        <h3 className="detail-section-title">Vehicle</h3>
        <div className="car-card glass-card-static">
          <div className="car-info-row">
            <span className="car-icon">🚗</span>
            <div>
              <div className="car-model">{ride.car} · {ride.color}</div>
              <div className="car-plate">{ride.plate}</div>
            </div>
          </div>
          <div className="car-features">
            {ride.ac && <span className="feature-tag tag-blue">❄️ AC</span>}
            {ride.pet && <span className="feature-tag tag-green">🐾 Pet OK</span>}
            {ride.luggage && <span className="feature-tag tag-purple">🧳 Luggage OK</span>}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="detail-section animate-fadeInUp delay-3">
        <h3 className="detail-section-title">Reviews</h3>
        <div className="reviews-list">
          {ride.reviews_list.map((rev, i) => (
            <div key={i} className="review-card glass-card-static">
              <div className="review-top">
                <span className="review-author">{rev.name}</span>
                <div className="review-rating">
                  {[...Array(5)].map((_, j) => (
                    <span key={j} className={`star ${j < rev.rating ? 'filled' : ''}`}>★</span>
                  ))}
                </div>
              </div>
              <p className="review-text">{rev.text}</p>
              <span className="review-date">{rev.date}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Cancellation Policy */}
      <section className="detail-section animate-fadeInUp delay-3">
        <h3 className="detail-section-title">Cancellation Policy</h3>
        <div className="policy-card glass-card-static">
          <div className="policy-row">
            <span className="policy-time">24h+ before</span>
            <span className="policy-fee policy-free">Free</span>
          </div>
          <div className="policy-row">
            <span className="policy-time">12–24h before</span>
            <span className="policy-fee">10% fee</span>
          </div>
          <div className="policy-row">
            <span className="policy-time">6–12h before</span>
            <span className="policy-fee">25% fee</span>
          </div>
          <div className="policy-row">
            <span className="policy-time">2–6h before</span>
            <span className="policy-fee policy-warning">50% fee</span>
          </div>
          <div className="policy-row">
            <span className="policy-time">{"< 2h before"}</span>
            <span className="policy-fee policy-danger">75% fee</span>
          </div>
        </div>
      </section>

      {/* Sticky Booking Bar */}
      <div className="booking-bar">
        <div className="booking-bar-inner">
          <div className="booking-price-info">
            <div className="booking-price-breakdown">
              <span className="booking-seat-price">₹{ride.pricePerSeat}/seat</span>
              <span className="booking-platform-fee">+ ₹{ride.platformFee} fee</span>
            </div>
            <div className="booking-seats-select">
              <button className="seat-btn" onClick={() => setSeats(Math.max(1, seats - 1))}>−</button>
              <span className="seat-count">{seats} seat{seats > 1 ? 's' : ''}</span>
              <button className="seat-btn" onClick={() => setSeats(Math.min(ride.seatsLeft, seats + 1))}>+</button>
            </div>
          </div>
          <button
            className="btn btn-primary booking-confirm-btn"
            onClick={() => navigate(`/booking/${ride.id}?seats=${seats}`)}
            id="book-ride-btn"
          >
            Book · ₹{totalPrice}
          </button>
        </div>
      </div>
    </div>
  )
}

export default RideDetail
