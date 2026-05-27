/**
 * OtpInput — Animated OTP entry with auto-advance and auto-submit
 * Blueprint: animated digit boxes, smooth focus transitions
 * Used in: passenger login, driver login, ride OTP verification
 */
import { useRef, type KeyboardEvent, type ClipboardEvent } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'
import { staggerContainer, staggerItem } from '../../animations/variants'

export interface OtpInputProps {
  length?: number
  value: string[]
  onChange: (value: string[]) => void
  onComplete?: (otp: string) => void
  disabled?: boolean
  hasError?: boolean
  autoFocus?: boolean
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = false,
}: OtpInputProps): JSX.Element {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const focusNext = (index: number): void => {
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const focusPrev = (index: number): void => {
    if (index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleChange = (index: number, inputValue: string): void => {
    if (!/^\d*$/.test(inputValue)) return // Digits only

    const newOtp = [...value]
    newOtp[index] = inputValue.slice(-1) // Take last char if multiple pasted
    onChange(newOtp)

    if (inputValue && index < length - 1) {
      focusNext(index)
    }

    // Auto-submit when all digits are filled
    const complete = newOtp.join('')
    if (complete.length === length && !newOtp.includes('')) {
      onComplete?.(complete)
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Backspace') {
      if (value[index]) {
        // Clear current box
        const newOtp = [...value]
        newOtp[index] = ''
        onChange(newOtp)
      } else {
        // Move to previous box
        focusPrev(index)
      }
    } else if (e.key === 'ArrowLeft') {
      focusPrev(index)
    } else if (e.key === 'ArrowRight') {
      focusNext(index)
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>): void => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return

    const newOtp = [...value]
    pasted.split('').forEach((char, i) => {
      newOtp[i] = char
    })
    onChange(newOtp)

    // Focus last filled or next empty
    const nextEmpty = newOtp.findIndex((v) => !v)
    const focusIdx = nextEmpty === -1 ? length - 1 : nextEmpty
    inputRefs.current[focusIdx]?.focus()

    if (pasted.length === length) {
      onComplete?.(pasted)
    }
  }

  return (
    <motion.div
      className="flex items-center justify-center gap-3"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      aria-label="OTP input"
    >
      {Array.from({ length }, (_, index) => (
        <motion.div key={index} variants={staggerItem}>
          <input
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            id={`otp-${index}`}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={value[index] ?? ''}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            aria-label={`Digit ${index + 1}`}
            className={cn(
              'w-12 h-14 text-center text-xl font-bold rounded-xl border-2',
              'transition-all duration-150',
              'focus:outline-none',
              // Normal
              'border-neutral-200 bg-white text-neutral-900',
              // Filled
              value[index] && 'border-primary-400 bg-primary-50 text-primary-700',
              // Focused
              'focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white',
              // Error
              hasError && 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-500/20',
              // Disabled
              disabled && 'opacity-50 cursor-not-allowed',
              // Mobile-safe sizing
              'sm:w-14 sm:h-16 sm:text-2xl'
            )}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}
