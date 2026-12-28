import { useState } from 'react';

/** Let the player reveal or hide the password and tell password managers whether it is new or existing. */
export function PasswordField({ registering }: { registering: boolean }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="mb-5 grid gap-[9px] text-[14px] font-semibold">
      <label htmlFor="password">Password</label>
      <div className="relative">
        <input name="password" className="auth-input pr-[50px]" id="password" type={visible ? 'text' : 'password'}
          autoComplete={registering ? 'new-password' : 'current-password'}
          placeholder={registering ? 'Create a password' : 'Enter your password'} />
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
    </div>
  )
}
