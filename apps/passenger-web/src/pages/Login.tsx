import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Phone, Fingerprint } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { pageTransition, staggerContainer, staggerItem } from '@/animations/variants'
import { api } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'

type LoginStep = 'phone' | 'otp'

/**
 * Login page - Phone and OTP verification
 */
export function LoginPage(): JSX.Element {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { error: showError, success: showSuccess } = useToast()

  const [step, setStep] = useState<LoginStep>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', ''])
  const [isLoading, setIsLoading] = useState(false)

  const handlePhoneSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    if (!phone.trim()) {
      showError('Please enter a valid phone number')
      return
    }

    setIsLoading(true)

    try {
      const response = await api.auth.login(phone)

      if (response.success) {
        showSuccess('OTP sent to your phone')
        setStep('otp')
      } else {
        showError(response.error?.message || 'Failed to send OTP')
      }
    } catch (error) {
      showError('An error occurred. Please try again.')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpChange = (index: number, value: string): void => {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)

    // Move to next field if value entered
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`) as HTMLInputElement
      nextInput?.focus()
    }
  }

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ): void => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement
      prevInput?.focus()
    }
  }

  const handleOtpSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    const otpCode = otp.join('')

    if (otpCode.length !== 4) {
      showError('Please enter a valid OTP')
      return
    }

    setIsLoading(true)

    try {
      const response = await api.auth.verifyOtp(phone, otpCode)

      if (response.success && response.data) {
        await login(response.data.user, response.data.tokens)
        showSuccess('Login successful!')
        navigate('/booking')
      } else {
        showError(response.error?.message || 'Invalid OTP')
      }
    } catch (error) {
      showError('An error occurred. Please try again.')
      console.error('OTP verification error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center px-6 py-8"
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        className="w-full max-w-md"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Logo Section */}
        <motion.div className="text-center mb-12" variants={staggerItem}>
          <div className="inline-block bg-white/20 backdrop-blur-md rounded-full p-4 mb-4">
            <Fingerprint className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-2">Ride2Go</h1>
          <p className="text-primary-100">Welcome back</p>
        </motion.div>

        {/* Form Section */}
        <motion.div
          className="bg-white rounded-2xl shadow-xl p-8"
          variants={staggerItem}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {step === 'phone' ? (
            <form onSubmit={handlePhoneSubmit} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                  Enter your phone number
                </h2>
                <p className="text-sm text-neutral-600">
                  We'll send you a verification code
                </p>
              </div>

              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                icon={<Phone className="w-5 h-5" />}
                disabled={isLoading}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
                disabled={!phone || isLoading}
              >
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </Button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-neutral-600">Or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                fullWidth
                icon={<Fingerprint className="w-5 h-5" />}
              >
                Biometric Login
              </Button>

              <p className="text-center text-sm text-neutral-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  className="text-primary-600 font-semibold hover:text-primary-700"
                  onClick={() => navigate('/signup')}
                >
                  Sign up
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                  Enter OTP
                </h2>
                <p className="text-sm text-neutral-600">
                  We've sent a code to {phone}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3 justify-center mb-6">
                  {otp.map((digit, index) => (
                    <motion.input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-14 h-14 text-center text-2xl font-bold border-2 border-neutral-200 rounded-lg focus:border-primary-500 focus:ring-0 transition-colors"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      disabled={isLoading}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                    />
                  ))}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                  disabled={otp.join('').length !== 4 || isLoading}
                >
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </Button>
              </div>

              <div className="flex gap-2 items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone')
                    setOtp(['', '', '', ''])
                  }}
                  className="text-primary-600 hover:text-primary-700 font-semibold"
                >
                  Change number
                </button>

                <button
                  type="button"
                  className="text-primary-600 hover:text-primary-700 font-semibold"
                  onClick={handlePhoneSubmit}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}
        </motion.div>

        {/* Footer */}
        <motion.p className="text-center text-sm text-primary-100 mt-8" variants={staggerItem}>
          By signing in, you agree to our{' '}
          <button className="underline hover:text-white">Terms of Service</button> and{' '}
          <button className="underline hover:text-white">Privacy Policy</button>
        </motion.p>
      </motion.div>
    </motion.div>
  )
}
