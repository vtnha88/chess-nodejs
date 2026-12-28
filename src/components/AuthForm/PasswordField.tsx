import { useState } from 'react';
import { LockKeyhole } from 'lucide-react'
import { Feedback } from './Feedback'
import { minimumPasswordLength, passwordStrength } from '../../common/authValidation'

const levels = [
  { label: 'Password strength', color: 'text-muted' },
  { label: 'Too short', color: 'text-red-300' },
  { label: 'Weak', color: 'text-amber-300' },
  { label: 'Good', color: 'text-sky-300' },
  { label: 'Strong', color: 'text-mint' },
]

/** Let the player reveal or hide the password and tell password managers whether it is new or existing. */
export function PasswordField({ registering, error }: { registering: boolean; error?: string }) {
  const [visible, setVisible] = useState(false)
  const [strength, setStrength] = useState(0)
  const level = levels[strength]
  return (
    <div className="mb-5 grid gap-[9px] text-[14px] font-semibold">
      <label htmlFor="password">Password</label>
      <div className="relative">
        <LockKeyhole className={`absolute top-4 left-4 ${error ? 'text-red-300' : 'text-muted'}`} size={19} />
        <input required name="password" className="auth-input pr-[50px]" id="password" type={visible ? 'text' : 'password'}
          autoComplete={registering ? 'new-password' : 'current-password'}
          aria-invalid={!!error} aria-describedby={error ? 'password-error' : undefined}
          onChange={registering ? event => setStrength(passwordStrength(event.target.value)) : undefined}
          placeholder={registering ? `At least ${minimumPasswordLength} characters` : 'Enter your password'} />
        {/* Toggle visibility without submitting the form or clearing the password. */}
        <button className="absolute inset-y-0 right-0 grid w-[50px] place-items-center text-muted"
          type="button" aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible(!visible)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3L21 21" />}
          </svg>
        </button>
      </div>
      {/* Show a live estimate without storing the password in React state. */}
      {registering && (
        <div className={`flex items-center gap-3 text-xs ${level.color}`}>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map(step => (
              <span key={step} className={`h-1 flex-1 rounded-full motion-safe:transition-colors ${step <= strength ? 'bg-current' : 'bg-control'}`} />
            ))}
          </div>
          <span aria-live="polite">{strength ? `Strength: ${level.label}` : level.label}</span>
        </div>
      )}
      {error && <Feedback field="password" message={error} />}
    </div>
  )
}
