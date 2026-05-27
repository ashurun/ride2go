import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState('phone') // 'phone' | 'otp'
  const [loading, setLoading] = useState(false)

  const handleSendOtp = () => {
    if (phone.length < 10) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep('otp')
    }, 1200)
  }

  const handleVerifyOtp = () => {
    if (otp.length < 4) return
    setLoading(true)
    setTimeout(() => {
      navigate('/home')
    }, 1000)
  }

  return (
    <div className="login-page">
      {/* Background Effects */}
      <div className="login-bg-glow login-bg-glow-1" />
      <div className="login-bg-glow login-bg-glow-2" />
      <div className="login-bg-particles">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`particle particle-${i + 1}`} />
        ))}
      </div>

      {/* Logo */}
      <div className="login-header animate-fadeInUp">
        <div className="login-logo">
          <div className="login-logo-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L4 7V17L12 22L20 17V7L12 2Z" stroke="url(#logoGrad)" strokeWidth="1.5" fill="none"/>
              <path d="M7 14.5C7 14.5 8.5 12 12 12C15.5 12 17 14.5 17 14.5" stroke="url(#logoGrad)" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="9" cy="9.5" r="1" fill="url(#logoGrad)"/>
              <circle cx="15" cy="9.5" r="1" fill="url(#logoGrad)"/>
              <defs>
                <linearGradient id="logoGrad" x1="4" y1="2" x2="20" y2="22">
                  <stop stopColor="#3B82F6"/>
                  <stop offset="1" stopColor="#8B5CF6"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 className="login-logo-text">
            Ride<span className="text-gradient">2</span>Go
          </h1>
        </div>
        <p className="login-tagline">Share rides. Save money. Travel together.</p>
      </div>

      {/* Login Card */}
      <div className="login-card glass-card-static animate-fadeInUp delay-2">
        {step === 'phone' ? (
          <>
            <h2 className="login-card-title">Welcome aboard</h2>
            <p className="login-card-subtitle">Enter your mobile number to get started</p>

            <div className="login-phone-input">
              <div className="phone-prefix">
                <span className="flag">🇮🇳</span>
                <span className="code">+91</span>
              </div>
              <input
                type="tel"
                className="phone-input"
                placeholder="Enter mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                maxLength={10}
                autoFocus
                id="phone-input"
              />
            </div>

            <button
              className={`btn btn-primary w-full login-btn ${phone.length === 10 ? '' : 'btn-disabled'}`}
              onClick={handleSendOtp}
              disabled={phone.length < 10 || loading}
              id="send-otp-btn"
            >
              {loading ? (
                <span className="btn-loader" />
              ) : (
                <>
                  Continue with OTP
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

            <div className="login-biometric">
              <div className="divider-text">
                <span>or sign in with</span>
              </div>
              <div className="biometric-options">
                <button className="biometric-btn" id="faceid-btn">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="4"/>
                    <circle cx="9" cy="10" r="1" fill="currentColor"/>
                    <circle cx="15" cy="10" r="1" fill="currentColor"/>
                    <path d="M9 15c1 1.5 5 1.5 6 0" strokeLinecap="round"/>
                  </svg>
                  <span>Face ID</span>
                </button>
                <button className="biometric-btn" id="fingerprint-btn">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 2a10 10 0 0 1 10 10"/>
                    <path d="M12 6a6 6 0 0 1 6 6"/>
                    <path d="M12 10a2 2 0 0 1 2 2v4"/>
                    <path d="M6 12a6 6 0 0 0 .34 2"/>
                    <path d="M2 12a10 10 0 0 0 2 6"/>
                    <path d="M12 22a10 10 0 0 0 4-1"/>
                    <path d="M10 14v2a4 4 0 0 0 4 4"/>
                  </svg>
                  <span>Fingerprint</span>
                </button>
                <button className="biometric-btn" id="password-btn">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="11" width="18" height="10" rx="2"/>
                    <circle cx="12" cy="16" r="1" fill="currentColor"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <span>Password</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <button className="back-btn" onClick={() => setStep('phone')} id="back-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>
            <h2 className="login-card-title">Verify OTP</h2>
            <p className="login-card-subtitle">Enter the 4-digit code sent to +91 {phone}</p>

            <div className="otp-input-group">
              {[0, 1, 2, 3].map((i) => (
                <input
                  key={i}
                  type="tel"
                  className={`otp-digit ${otp[i] ? 'filled' : ''}`}
                  value={otp[i] || ''}
                  maxLength={1}
                  autoFocus={i === 0}
                  id={`otp-digit-${i}`}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '')
                    const newOtp = otp.split('')
                    newOtp[i] = val
                    setOtp(newOtp.join(''))
                    if (val && i < 3) {
                      document.getElementById(`otp-digit-${i + 1}`)?.focus()
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[i] && i > 0) {
                      document.getElementById(`otp-digit-${i - 1}`)?.focus()
                    }
                  }}
                />
              ))}
            </div>

            <button
              className={`btn btn-primary w-full login-btn ${otp.length === 4 ? '' : 'btn-disabled'}`}
              onClick={handleVerifyOtp}
              disabled={otp.length < 4 || loading}
              id="verify-otp-btn"
            >
              {loading ? (
                <span className="btn-loader" />
              ) : (
                'Verify & Continue'
              )}
            </button>

            <button className="resend-btn" id="resend-otp-btn">
              Didn't receive? <span className="text-gradient">Resend OTP</span>
            </button>
          </>
        )}
      </div>

      {/* Footer */}
      <p className="login-footer animate-fadeInUp delay-4">
        By continuing, you agree to our <a href="#">Terms</a> & <a href="#">Privacy Policy</a>
      </p>
    </div>
  )
}

export default Login
