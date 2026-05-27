import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import './Booking.css'

const rideData = {
  id: 1,
  owner: 'Rajesh Kumar',
  avatar: 'RK',
  rating: 4.8,
  departure: '8:00 AM',
  arrival: '1:30 PM',
  duration: '5h 30m',
  date: '25 Mar 2026',
  car: 'Swift Dzire · White',
  from: 'Kashmere Gate, Delhi',
  to: 'MI Road, Jaipur',
  pricePerSeat: 500,
  platformFee: 75,
}

const paymentMethods = [
  { id: 'upi', label: 'UPI', icon: '📱', sub: 'Pay via any UPI app' },
  { id: 'card', label: 'Card', icon: '💳', sub: 'Credit / Debit card' },
  { id: 'cash', label: 'Cash', icon: '💵', sub: 'Pay driver directly' },
]

function Booking() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const seats = parseInt(searchParams.get('seats') || '1')
  const ride = rideData

  const [step, setStep] = useState(1) // 1: details, 2: payment, 3: confirm
  const [name, setName] = useState('')
  const [upiId, setUpiId] = useState('')
  const [payMethod, setPayMethod] = useState('upi')
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)

  const subtotal = ride.pricePerSeat * seats
  const fee = ride.platformFee * seats
  const total = subtotal + fee

  const handleConfirm = () => {
    setLoading(true)
    setTimeout(() => {
      navigate('/my-rides')
    }, 1600)
  }

  return (
    <div className="booking-page">
      {/* Header */}
      <header className="booking-header">
        <button className="back-nav-btn" onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)} id="booking-back-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 className="booking-header-title">
          {step === 1 ? 'Passenger Details' : step === 2 ? 'Payment' : 'Confirm Booking'}
        </h2>
        <div className="booking-step-badge">{step}/3</div>
      </header>

      {/* Progress Bar */}
      <div className="booking-progress">
        {[1, 2, 3].map(s => (
          <div key={s} className={`progress-step ${step >= s ? 'done' : ''}`}>
            <div className="progress-dot">{step > s ? '✓' : s}</div>
            <span>{s === 1 ? 'Details' : s === 2 ? 'Payment' : 'Confirm'}</span>
          </div>
        ))}
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        </div>
      </div>

      {/* Ride Summary */}
      <div className="booking-ride-summary glass-card-static">
        <div className="summary-route">
          <div className="summary-city">
            <div className="dot-green-sm" />
            <span>{ride.from}</span>
          </div>
          <div className="summary-arrow">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </div>
          <div className="summary-city">
            <div className="dot-red-sm" />
            <span>{ride.to}</span>
          </div>
        </div>
        <div className="summary-meta">
          <span>📅 {ride.date}</span>
          <span>🕐 {ride.departure} → {ride.arrival}</span>
          <span>🪑 {seats} seat{seats > 1 ? 's' : ''}</span>
        </div>
        <div className="summary-driver">
          <div className="avatar avatar-xs"><span>{ride.avatar}</span></div>
          <span>{ride.owner}</span>
          <span className="star filled">★</span>
          <span>{ride.rating}</span>
          <span className="text-muted">· {ride.car}</span>
        </div>
      </div>

      {/* Step 1 — Passenger Details */}
      {step === 1 && (
        <div className="booking-form animate-fadeInUp">
          <h3 className="form-section-title">Your Details</h3>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="input-field"
              placeholder="As on your ID"
              value={name}
              onChange={e => setName(e.target.value)}
              id="passenger-name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <div className="phone-prefix-row">
              <span className="prefix-tag">+91</span>
              <input className="input-field" placeholder="10-digit number" type="tel" id="passenger-phone" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Pickup Point</label>
            <div className="pickup-options">
              {[ride.from, 'Gurugram — IFFCO Chowk'].map((pt, i) => (
                <button key={i} className={`pickup-option ${i === 0 ? 'selected' : ''}`}>
                  <div className="pickup-radio" />
                  <span>{pt}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Special Requests (optional)</label>
            <textarea className="input-field textarea" placeholder="e.g. window seat, extra luggage…" rows={3} id="passenger-requests" />
          </div>

          <div className="booking-rules glass-card-static">
            <p className="rules-title">Ride Rules</p>
            {['No smoking', 'Music OK', 'Quiet ride option'].map(r => (
              <div key={r} className="rule-item">
                <span className="rule-dot" />
                <span>{r}</span>
              </div>
            ))}
          </div>

          <div className="booking-actions">
            <button
              className={`btn btn-primary w-full ${name ? '' : 'btn-disabled'}`}
              disabled={!name}
              onClick={() => setStep(2)}
              id="booking-next-payment"
            >
              Continue to Payment
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — Payment */}
      {step === 2 && (
        <div className="booking-form animate-fadeInUp">
          <h3 className="form-section-title">Choose Payment</h3>

          <div className="payment-methods">
            {paymentMethods.map(pm => (
              <button
                key={pm.id}
                className={`payment-method-card ${payMethod === pm.id ? 'selected' : ''}`}
                onClick={() => setPayMethod(pm.id)}
                id={`pay-${pm.id}`}
              >
                <span className="pay-icon">{pm.icon}</span>
                <div className="pay-info">
                  <span className="pay-label">{pm.label}</span>
                  <span className="pay-sub">{pm.sub}</span>
                </div>
                <div className={`pay-radio ${payMethod === pm.id ? 'active' : ''}`} />
              </button>
            ))}
          </div>

          {payMethod === 'upi' && (
            <div className="form-group mt-lg animate-fadeInUp">
              <label className="form-label">UPI ID</label>
              <input
                className="input-field"
                placeholder="name@upi"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                id="upi-id-input"
              />
            </div>
          )}

          {/* Price Breakdown */}
          <div className="price-breakdown glass-card-static">
            <p className="breakdown-title">Price Breakdown</p>
            <div className="breakdown-row">
              <span>Ride fare × {seats} seat{seats > 1 ? 's' : ''}</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="breakdown-row">
              <span>Platform fee</span>
              <span>₹{fee}</span>
            </div>
            <div className="breakdown-divider" />
            <div className="breakdown-row breakdown-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <div className="booking-actions">
            <button
              className="btn btn-primary w-full"
              onClick={() => setStep(3)}
              id="booking-next-confirm"
            >
              Review Booking
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Confirm */}
      {step === 3 && (
        <div className="booking-form animate-fadeInUp">
          <h3 className="form-section-title">Review & Confirm</h3>

          <div className="confirm-detail-card glass-card-static">
            <div className="confirm-row">
              <span className="confirm-label">Passenger</span>
              <span className="confirm-value">{name}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Seats</span>
              <span className="confirm-value">{seats}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Payment</span>
              <span className="confirm-value">{paymentMethods.find(p => p.id === payMethod)?.label}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Pickup</span>
              <span className="confirm-value">{ride.from}</span>
            </div>
            <div className="confirm-divider" />
            <div className="confirm-row confirm-row-total">
              <span className="confirm-label">Total Amount</span>
              <span className="confirm-value confirm-total-value">₹{total}</span>
            </div>
          </div>

          <div className="confirm-cancellation glass-card-static">
            <p className="cancellation-title">Free cancellation until 24h before</p>
            <p className="cancellation-sub">After that, cancellation fees apply based on policy.</p>
          </div>

          <label className="agree-row" htmlFor="agree-terms">
            <input
              id="agree-terms"
              type="checkbox"
              className="agree-checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
            />
            <span>I agree to the <span className="text-gradient">Terms & Conditions</span></span>
          </label>

          <div className="booking-actions">
            <button
              className={`btn btn-primary w-full confirm-pay-btn ${agreed ? '' : 'btn-disabled'}`}
              disabled={!agreed || loading}
              onClick={handleConfirm}
              id="confirm-pay-btn"
            >
              {loading ? (
                <span className="btn-loader" />
              ) : (
                <>Pay ₹{total} & Confirm</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Booking
