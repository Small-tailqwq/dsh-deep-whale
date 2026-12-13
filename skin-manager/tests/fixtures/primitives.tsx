import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import type * as Primitives from '@deepseek-ai/dsh-client-ui-primitives'

export function Switch({ checked, onChange, label, disabled = false, title, className, autoFocus, describedBy }:
  ComponentPropsWithoutRef<typeof Primitives.Switch>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      title={title}
      disabled={disabled}
      autoFocus={autoFocus}
      className={['primitives_switch', className].filter(Boolean).join(' ')}
      onClick={() => onChange(!checked)}
    >
      <span className="primitives_thumb" />
    </button>
  )
}

export const Button = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Primitives.Button>>(
  function Button({ variant = 'ghost', size = 'md', icon, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={['primitives_button', `primitives_${variant}`, `primitives_${size}`, className].filter(Boolean).join(' ')}
        {...rest}
      >
        {icon != null && <span className="primitives_icon">{icon}</span>}
        {children}
      </button>
    )
  },
)
