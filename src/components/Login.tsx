import { useState } from 'react'
import AuthForm from './AuthForm';
import { login } from '../services/authService'

/** Show the login form, sign-in errors, and a link to registration. */
export default function Login({ onRegister }: { onRegister: () => void }) {
  const [message, setMessage] = useState('')

  /** Submit the credentials to Supabase. The session listener in useAuth handles the transition to the game. */
  const handleLogin = async (formData: FormData) => {
    try {
      setMessage('')

      await login({
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
      })
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Login failed'
      )
    }
  }
  return (
    <AuthForm
      title="Welcome back"
      description="Log in to your Gambit account."
      action="Log in"
      prompt="Don’t have an account?"
      switchLabel="Sign up"
      onSwitch={onRegister}
      onSubmit={handleLogin}
      options={
        <>
          {/* Announce sign-in errors without navigating away from the form. */}

          {message && (
            <p role="alert" className="mb-4 text-sm text-red-500">
              {message}
            </p>
          )}
        </>
      }
    />
  )
}
