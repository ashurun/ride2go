import { forwardRef, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  helperText?: string
  floatingLabel?: boolean
}

/**
 * Input component with label, error handling, and icons
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      icon,
      iconPosition = 'left',
      helperText,
      floatingLabel = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name || 'input'

    return (
      <div className="w-full">
        {label && !floatingLabel && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-neutral-700 mb-2"
          >
            {label}
            {props.required && <span className="text-error-600 ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {icon && iconPosition === 'left' && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none flex items-center">
              {icon}
            </div>
          )}

          <motion.input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full px-4 py-2.5 border-2 border-neutral-200 rounded-lg bg-white text-neutral-900 transition-all duration-200',
              'focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-neutral-50',
              'placeholder:text-neutral-400',
              icon && iconPosition === 'left' && 'pl-10',
              icon && iconPosition === 'right' && 'pr-10',
              error && 'border-error-500 focus:border-error-500 focus:ring-error-500',
              className
            )}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            {...props}
          />

          {icon && iconPosition === 'right' && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none flex items-center">
              {icon}
            </div>
          )}

          {floatingLabel && label && (
            <motion.label
              htmlFor={inputId}
              className="absolute left-3 text-neutral-600 pointer-events-none"
              initial={{ y: 8, opacity: 0.7, fontSize: '1rem' }}
              animate={
                props.value || props.defaultValue
                  ? { y: -24, opacity: 1, fontSize: '0.875rem' }
                  : { y: 8, opacity: 0.7, fontSize: '1rem' }
              }
              transition={{ duration: 0.2 }}
            >
              {label}
            </motion.label>
          )}
        </div>

        {error && (
          <motion.p
            className="text-error-600 text-sm mt-1.5 font-medium"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}

        {helperText && !error && (
          <p className="text-neutral-500 text-sm mt-1.5">{helperText}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
