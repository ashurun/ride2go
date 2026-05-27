import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './PublishRide.css'

const carTypes = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Minivan']
const defaultRules = ['No smoking', 'Music OK', 'Pet OK', 'Luggage OK', 'Quiet ride']

function PublishRide() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // 1:route, 2:datetime, 3:car, 4:price, 5:done
  const [loading, setLoading] = useState(false)

  // Step 1
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [stopInput, setStopInput] = useState('')
  const [stops, setStops] = useState([])

  // Step 2
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')

  // Step 3
  const [carModel, setCarModel] = useState('')
  const [carType, setCarType] = useState('')
  const [plate, setPlate] = useState('')
  const [seats, setSeats] = useState(2)
  const [acEnabled, setAcEnabled] = useState(true)

  // Step 4
  const [price, setPrice] = useState('')
  const [rules, setRules] = useState(['No smoking'])

  const toggleRule = (rule) => {
    setRules(prev => prev.includes(rule) ? prev.filter(r => r !== rule) : [...prev, rule])
  }

  const addStop = () => {
    if (stopInput.trim()) {
      setStops(prev => [...prev, stopInput.trim()])
      setStopInput('')
    }
  }

  const handlePublish = () => {
    setLoading(true)
    setTimeout(() => {
      setStep(5)
      setLoading(false)
    }, 1800)
  }

  const steps = ['Route', 'Date & Time', 'Vehicle', 'Price & Rules']

  return (
    <div className="publish-page">
      {/* Header */}
      <header className="publish-header">
        <button
          className="back-nav-btn"
          onClick={() => step > 1 && step < 5 ? setStep(s => s - 1) : navigate('/home')}
          id="publish-back-btn"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 className="publish-header-title">Publish a Ride</h2>
        {step < 5 && <div className="publish-step-badge">{step}/4</div>}
      </header>

      {/* Success Screen */}
      {step === 5 && (
        <div className="publish-success animate-fadeInUp">
          <div className="success-icon-wrap">
            <div className="success-circle">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
          </div>
          <h2 className="success-title">Ride Published!</h2>
          <p className="success-sub">Your ride from <strong>{from}</strong> to <strong>{to}</strong> is now live.</p>

          <div className="success-summary glass-card-static">
            <div className="success-row">
              <span>📅</span>
              <span>{date} at {time}</span>
            </div>
            <div className="success-row">
              <span>🚗</span>
              <span>{carModel} · {plate}</span>
            </div>
            <div className="success-row">
              <span>🪑</span>
              <span>{seats} seats available</span>
            </div>
            <div className="success-row">
              <span>💰</span>
              <span>₹{price}/seat</span>
            </div>
          </div>

          <div className="success-actions">
            <button className="btn btn-primary w-full" onClick={() => navigate('/my-rides')} id="view-my-rides-btn">
              View My Rides
            </button>
            <button className="btn btn-secondary w-full" onClick={() => navigate('/home')} id="back-home-btn">
              Back to Home
            </button>
          </div>
        </div>
      )}

      {step < 5 && (
        <>
          {/* Progress */}
          <div className="publish-progress">
            {steps.map((s, i) => (
              <div key={s} className={`pub-step ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}>
                <div className="pub-step-dot">{step > i + 1 ? '✓' : i + 1}</div>
                <span>{s}</span>
              </div>
            ))}
            <div className="pub-progress-track">
              <div className="pub-progress-fill" style={{ width: `${((step - 1) / 3) * 100}%` }} />
            </div>
          </div>

          <div className="publish-form">

            {/* Step 1 — Route */}
            {step === 1 && (
              <div className="animate-fadeInUp">
                <h3 className="form-section-title">Where are you going?</h3>

                <div className="route-form-group">
                  <div className="route-input-row">
                    <div className="route-dot dot-green-pub" />
                    <input
                      className="input-field"
                      placeholder="Leaving from…"
                      value={from}
                      onChange={e => setFrom(e.target.value)}
                      id="pub-from"
                    />
                  </div>

                  {stops.map((s, i) => (
                    <div key={i} className="route-input-row stop-row">
                      <div className="route-dot dot-yellow-pub" />
                      <div className="stop-chip">
                        <span>{s}</span>
                        <button className="stop-remove" onClick={() => setStops(prev => prev.filter((_, j) => j !== i))}>×</button>
                      </div>
                    </div>
                  ))}

                  {stops.length < 3 && (
                    <div className="route-input-row">
                      <div className="route-dot dot-yellow-pub" />
                      <div className="stop-add-row">
                        <input
                          className="input-field"
                          placeholder="Add a stop (optional)"
                          value={stopInput}
                          onChange={e => setStopInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && addStop()}
                          id="pub-stop"
                        />
                        {stopInput && (
                          <button className="add-stop-btn" onClick={addStop}>+</button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="route-input-row">
                    <div className="route-dot dot-red-pub" />
                    <input
                      className="input-field"
                      placeholder="Going to…"
                      value={to}
                      onChange={e => setTo(e.target.value)}
                      id="pub-to"
                    />
                  </div>
                </div>

                <div className="pub-note glass-card-static">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
                  </svg>
                  <p>Adding stops lets passengers along the route book your ride too.</p>
                </div>

                <div className="pub-actions">
                  <button
                    className={`btn btn-primary w-full ${from && to ? '' : 'btn-disabled'}`}
                    disabled={!from || !to}
                    onClick={() => setStep(2)}
                    id="pub-next-1"
                  >
                    Continue
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 — Date & Time */}
            {step === 2 && (
              <div className="animate-fadeInUp">
                <h3 className="form-section-title">When are you leaving?</h3>

                <div className="form-group">
                  <label className="form-label">Departure Date</label>
                  <div className="input-icon-row">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                      <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
                    </svg>
                    <input
                      className="input-field"
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      id="pub-date"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Departure Time</label>
                  <div className="input-icon-row">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                    </svg>
                    <input
                      className="input-field"
                      type="time"
                      value={time}
                      onChange={e => setTime(e.target.value)}
                      id="pub-time"
                    />
                  </div>
                </div>

                <div className="pub-actions">
                  <button
                    className={`btn btn-primary w-full ${date && time ? '' : 'btn-disabled'}`}
                    disabled={!date || !time}
                    onClick={() => setStep(3)}
                    id="pub-next-2"
                  >
                    Continue
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 — Vehicle */}
            {step === 3 && (
              <div className="animate-fadeInUp">
                <h3 className="form-section-title">Your vehicle</h3>

                <div className="form-group">
                  <label className="form-label">Car Model</label>
                  <input
                    className="input-field"
                    placeholder="e.g. Maruti Swift Dzire"
                    value={carModel}
                    onChange={e => setCarModel(e.target.value)}
                    id="pub-car-model"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Car Type</label>
                  <div className="car-type-grid">
                    {carTypes.map(t => (
                      <button
                        key={t}
                        className={`car-type-chip ${carType === t ? 'selected' : ''}`}
                        onClick={() => setCarType(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">License Plate</label>
                  <input
                    className="input-field"
                    placeholder="e.g. DL 4C AB 1234"
                    value={plate}
                    onChange={e => setPlate(e.target.value.toUpperCase())}
                    id="pub-plate"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Seats (excl. driver)</label>
                  <div className="seats-picker">
                    <button className="seat-btn" onClick={() => setSeats(s => Math.max(1, s - 1))}>−</button>
                    <div className="seats-display">
                      <span className="seats-number">{seats}</span>
                      <span className="seats-label">seats</span>
                    </div>
                    <button className="seat-btn" onClick={() => setSeats(s => Math.min(6, s + 1))}>+</button>
                  </div>
                </div>

                <div className="form-group">
                  <div className="toggle-row">
                    <div>
                      <p className="toggle-label">Air Conditioning</p>
                      <p className="toggle-sub">Your car has AC?</p>
                    </div>
                    <button
                      className={`toggle-switch ${acEnabled ? 'on' : ''}`}
                      onClick={() => setAcEnabled(v => !v)}
                      id="pub-ac-toggle"
                    >
                      <div className="toggle-thumb" />
                    </button>
                  </div>
                </div>

                <div className="pub-actions">
                  <button
                    className={`btn btn-primary w-full ${carModel && carType && plate ? '' : 'btn-disabled'}`}
                    disabled={!carModel || !carType || !plate}
                    onClick={() => setStep(4)}
                    id="pub-next-3"
                  >
                    Continue
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Step 4 — Price & Rules */}
            {step === 4 && (
              <div className="animate-fadeInUp">
                <h3 className="form-section-title">Price & preferences</h3>

                <div className="form-group">
                  <label className="form-label">Price per Seat (₹)</label>
                  <div className="price-input-row">
                    <span className="price-prefix">₹</span>
                    <input
                      className="input-field price-input"
                      type="number"
                      placeholder="e.g. 500"
                      min="50"
                      max="5000"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      id="pub-price"
                    />
                  </div>
                  <p className="price-hint">Suggested: ₹{Math.round(350 + Math.random() * 200)} – ₹{Math.round(500 + Math.random() * 200)} based on route</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Ride Rules</label>
                  <div className="rules-grid">
                    {defaultRules.map(rule => (
                      <button
                        key={rule}
                        className={`rule-chip ${rules.includes(rule) ? 'selected' : ''}`}
                        onClick={() => toggleRule(rule)}
                      >
                        {rules.includes(rule) ? '✓ ' : ''}{rule}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary Preview */}
                <div className="publish-preview glass-card-static">
                  <p className="preview-title">Ride Preview</p>
                  <div className="preview-route">
                    <span>{from}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                    <span>{to}</span>
                  </div>
                  <div className="preview-meta">
                    <span>📅 {date} at {time}</span>
                    <span>🚗 {carModel}</span>
                    <span>🪑 {seats} seats · ₹{price || '—'}/seat</span>
                  </div>
                </div>

                <div className="pub-actions">
                  <button
                    className={`btn btn-primary w-full ${price ? '' : 'btn-disabled'}`}
                    disabled={!price || loading}
                    onClick={handlePublish}
                    id="pub-publish-btn"
                  >
                    {loading ? <span className="btn-loader" /> : (
                      <>
                        Publish Ride
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default PublishRide
