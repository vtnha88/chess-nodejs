import AuthForm from './AuthForm'
import { Feedback } from './AuthForm/Feedback'
import { register } from "../services/authService";
import { useState } from 'react';

/** Submit registration details and show account creation feedback. */
export default function Register({ onLogin }: { onLogin: () => void }) {

  const [feedback, setFeedback] = useState<{ role: 'alert' | 'status'; text: string } | null>(null)
  /** Register the player and prompt them to check their email if Supabase did not return a session. */
  const handleRegister = async (formData: FormData) => {
    setFeedback(null)
    try {
      const data = await register({
        username: String(formData.get('username') ?? '').trim(),
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
      });

      setFeedback({
        role: 'status',
        text: data.session
          ? 'Registration successful!'
          : 'Check your email for a confirmation link. If you already have an account, log in instead.',
      })
    } catch (error) {
      setFeedback({ role: 'alert', text: error instanceof Error ? error.message : 'Registration failed' })
    }
  }

  return (
    <AuthForm
      registering
      title="Create an account"
      description="Join Chess Nodejs to start playing chess."
      onEdit={() => setFeedback(null)}
      options={feedback && <Feedback message={feedback.text} success={feedback.role === 'status'} />}
      action="Create account"
      prompt="Already have an account?"
      switchLabel="Log in"
      onSwitch={onLogin}
      onSubmit={handleRegister}
    />
  )
}
