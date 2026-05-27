/**
 * Input — Form input element with icon support, error state, and label
 * Features: label, helper text, error display, prefix/suffix icons, character count
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  errorMessage?: string
  prefixIcon?: ReactNode
  suffixIcon?: ReactNode
  onSuffixClick?: () => void
  showCharCount?: boolean
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      errorMessage,
      prefixIcon,
      suffixIcon,
      onSuffixClick,
      showCharCount,
      wrapperClassName,
      className,
      id,
      maxLength,
      value,
      disabled,
      required,
      ...rest
    },
    ref
  ) => {
    const hasError = Boolean(errorMessage)
    const currentLength = typeof value === 'string' ? value.length : 0
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-medium text-neutral-700',
              disabled && 'text-neutral-400',
              required &&
                "after:content-['*'] after:ml-0.5 after:text-red-500"
            )}
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative flex items-center">
          {/* Prefix icon */}
          {prefixIcon && (
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
              aria-hidden="true"
            >
              {prefixIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            value={value}
            maxLength={maxLength}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            aria-describedby={
              hasError
                ? `${inputId}-error`
                : helperText
                  ? `${inputId}-helper`
                  : undefined
            }
            className={cn(
              // Base
              'w-full rounded-xl border bg-white text-neutral-900 placeholder:text-neutral-400',
              'text-sm transition-all duration-150',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              // Normal state
              'border-neutral-200 focus:border-primary-500 focus:ring-primary-500/20',
              // Error state
              hasError &&
                'border-red-400 focus:border-red-500 focus:ring-red-500/20',
              // Disabled state
              disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed',
              // Padding — adjust for icons
              prefixIcon ? 'pl-10' : 'pl-4',
              suffixIcon ? 'pr-10' : 'pr-4',
              'py-3 h-12',
              className
            )}
            {...rest}
          />

          {/* Suffix icon */}
          {suffixIcon && (
            <button
              type="button"
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400',
                onSuffixClick ? 'cursor-pointer hover:text-neutral-600' : 'pointer-events-none'
              )}
              onClick={onSuffixClick}
              tabIndex={onSuffixClick ? 0 : -1}
              aria-hidden={!onSuffixClick}
            >
              {suffixIcon}
            </button>
          )}
        </div>

        {/* Footer row: helper/error text + char count */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            {hasError ? (
              <p
                id={`${inputId}-error`}
                className="text-xs text-red-500 flex items-center gap-1"
                role="alert"
              >
                {errorMessage}
              </p>
            ) : helperText ? (
              <p id={`${inputId}-helper`} className="text-xs text-neutral-500">
                {helperText}
              </p>
            ) : null}
          </div>

          {showCharCount && maxLength && (
            <p
              className={cn(
                'text-xs shrink-0',
                currentLength >= maxLength ? 'text-red-500' : 'text-neutral-400'
              )}
            >
              {currentLength}/{maxLength}
            </p>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = 'Input'
