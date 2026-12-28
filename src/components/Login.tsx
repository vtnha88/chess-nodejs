import { useState } from 'react'
import AuthForm from './AuthForm';
import { Feedback } from './AuthForm/Feedback'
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
      description="Log in to your Chess Nodejs account."
      action="Log in"
      prompt="Don’t have an account?"
      switchLabel="Sign up"
      onSwitch={onRegister}
      onEdit={() => setMessage('')}
      onSubmit={handleLogin}
      options={message && <Feedback message={message} />}
    />
  )
}
