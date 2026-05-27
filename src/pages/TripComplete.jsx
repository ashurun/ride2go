import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './TripComplete.css'

const rideInfo = {
  id: 1,
  driver: 'Rajesh Kumar',
  avatar: 'RK',
  from: 'Delhi',
  to: 'Jaipur',
  date: '25 Mar 2026',
  duration: '5h 28m',
  distance: '280 km',
  amount: 575,
}

const quickTags = [
  'Great driver', 'Clean car', 'On time', 'Safe driving',
  'Friendly', 'Good music', 'Smooth ride', 'Would ride again',
]

function TripComplete() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [selectedTags, setSelectedTags] = useState([])
  const [review, setReview] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const toggleTag = (tag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  const handleSubmit = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 1500)
  }

  const displayRating = hoveredRating || rating
  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!']

  if (submitted) {
    return (
      <div className="tripcomplete-page">
        <div className="complete-submitted animate-fadeInUp">
          <div className="submitted-icon">
            <div className="submitted-circle">🎉</div>
          </div>
          <h2 className="submitted-title">Thanks for the review!</h2>
          <p className="submitted-sub">Your feedback helps make Ride2Go better for everyone.</p>

          <div className="submitted-stats glass-card-static">
            <div className="stat-item">
              <div className="stat-value">{rideInfo.distance}</div>
              <div className="stat-label">Distance</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">{rideInfo.duration}</div>
              <div className="stat-label">Duration</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">₹{rideInfo.amount}</div>
              <div className="stat-label">Saved ~₹{Math.round(rideInfo.amount * 1.8)}</div>
            </div>
          </div>

          <div className="submitted-actions">
            <button className="btn btn-primary w-full" onClick={() => navigate('/home')} id="back-home-final">
              Back to Home
            </button>
            <button className="btn btn-secondary w-full" onClick={() => navigate('/search')} id="book-again-btn">
              Book Another Ride
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="tripcomplete-page">
      {/* Header */}
      <header className="complete-header">
        <button className="back-nav-btn" onClick={() => navigate('/my-rides')} id="complete-back-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 className="complete-header-title">Trip Complete</h2>
      </header>

      {/* Trip Summary Banner */}
      <div className="trip-banner">
        <div className="banner-confetti">
          {['🎊', '✨', '🚗', '⭐', '🎉'].map((e, i) => (
            <span key={i} className={`confetti-item confetti-${i}`}>{e}</span>
          ))}
        </div>
        <div className="banner-content">
          <h2 className="banner-title">You arrived!</h2>
          <div className="banner-route">
            <span>{rideInfo.from}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" opacity="0.7">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
            <span>{rideInfo.to}</span>
          </div>
          <div className="banner-meta">
            <span>🕐 {rideInfo.duration}</span>
            <span>📏 {rideInfo.distance}</span>
            <span>📅 {rideInfo.date}</span>
          </div>
        </div>
      </div>

      {/* Driver to rate */}
      <div className="rate-driver-card glass-card-static">
        <div className="rate-driver-info">
          <div className="avatar avatar-lg">
            <span>{rideInfo.avatar}</span>
          </div>
          <div>
            <p className="rate-driver-name">{rideInfo.driver}</p>
            <p className="rate-driver-sub">How was your ride with {rideInfo.driver.split(' ')[0]}?</p>
          </div>
        </div>

        {/* Stars */}
        <div className="stars-row">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              className={`star-btn ${displayRating >= star ? 'lit' : ''}`}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
              id={`star-${star}`}
            >
              ★
            </button>
          ))}
        </div>
        {displayRating > 0 && (
          <p className="rating-label-text animate-fadeInUp">{ratingLabels[displayRating]}</p>
        )}
      </div>

      {/* Quick Tags */}
      {rating > 0 && (
        <div className="quick-tags-section animate-fadeInUp">
          <h3 className="tags-title">What stood out?</h3>
          <div className="tags-grid">
            {quickTags.map(tag => (
              <button
                key={tag}
                className={`quick-tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {selectedTags.includes(tag) && <span className="tag-check">✓ </span>}
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Written Review */}
      {rating > 0 && (
        <div className="review-input-section animate-fadeInUp">
          <label className="form-label">Add a comment (optional)</label>
          <textarea
            className="input-field textarea"
            placeholder={`Tell others about your ride with ${rideInfo.driver.split(' ')[0]}…`}
            value={review}
            onChange={e => setReview(e.target.value)}
            rows={3}
            id="review-textarea"
          />
        </div>
      )}

      {/* Payment Summary */}
      <div className="payment-summary glass-card-static">
        <div className="payment-row">
          <span className="pay-summary-label">Total paid</span>
          <span className="pay-summary-value">₹{rideInfo.amount}</span>
        </div>
        <div className="payment-row payment-savings">
          <span>💚 You saved compared to solo drive</span>
          <span>~₹{Math.round(rideInfo.amount * 1.8)}</span>
        </div>
        <button className="download-receipt-btn" id="download-receipt-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
          </svg>
          Download Receipt
        </button>
      </div>

      {/* Submit */}
      <div className="complete-actions">
        <button
          className={`btn btn-primary w-full ${rating > 0 ? '' : 'btn-disabled'}`}
          disabled={rating === 0 || loading}
          onClick={handleSubmit}
          id="submit-rating-btn"
        >
          {loading ? <span className="btn-loader" /> : 'Submit Rating'}
        </button>
        <button
          className="skip-btn"
          onClick={() => navigate('/home')}
          id="skip-rating-btn"
        >
          Skip for now
        </button>
      </div>
    </div>
  )
}

export default TripComplete
