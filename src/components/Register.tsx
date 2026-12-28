import AuthForm from './AuthForm'
import { register } from "../services/authService";
import { useState } from 'react';

/** Add a username field and account creation feedback to the shared authentication form. */
export default function Register({ onLogin }: { onLogin: () => void }) {

  const [message, setMessage] = useState<string>('');
  /** Register the player and prompt them to check their email if Supabase did not return a session. */
  const handleRegister = async (formData: FormData) => {
    try {
      const data = await register({
        username: String(formData.get('username') ?? '').trim(),
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
      });

      setMessage(
        data.session
          ? 'Registration successful!'
          : 'Check your email to confirm your account.'
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Registration failed')
    }
  }

  return (
    <AuthForm
      registering
      title="Create an account"
      description="Join Gambit to start playing chess."
      usernameField={
        <label className="mb-5 grid gap-[9px] text-[14px] font-semibold">Username
          {/* The field name must match the key read by handleRegister. */}
          <input name="username" className="auth-input" autoComplete="username" placeholder="Choose a username" />
        </label>
      }
      options={message && <p role="status" className="mb-4 text-sm">{message}</p>}
      action="Create account"
      prompt="Already have an account?"
      switchLabel="Log in"
      onSwitch={onLogin}
      onSubmit={handleRegister}
    />
  )
}
