import { useState, type SubmitEventHandler } from 'react'
import { ArrowRight, CircleCheck, Mail, UserRound } from 'lucide-react'
import { Feedback } from './Feedback'
import { validateField } from './validation'
import LoadingIndicator from '../LoadingIndicator'
import type { AuthFormProps } from "../../types/client";
import { PasswordField } from './PasswordField';

/** Share the email and password fields between login and registration while each screen supplies its own controls. */
export default function AuthForm({
  title, description, onEdit, options, registering = false,
  action, prompt, switchLabel, onSwitch, onSubmit,
}: AuthFormProps) {
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  /** Check a field on blur and update its feedback as the player edits it. */
  function checkField(target: EventTarget, editing = false) {
    if (!(target instanceof HTMLInputElement)) return
    const message = validateField(target, registering)
    if (editing && message && !(target.name in errors)) return
    setErrors(previous => ({ ...previous, [target.name]: message }))
  }

  /** Prevent a page reload and pass the named form fields to the current screen’s submit handler. */
  const onFormSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const form = event.currentTarget
    const inputs = Array.from(form.querySelectorAll('input'))
    const messages = Object.fromEntries(inputs.map(input => [input.name, validateField(input, registering)]))
    setErrors(messages)
    const invalid = inputs.find(input => messages[input.name])
    if (invalid) {
      invalid.focus()
      return
    }
    const formData = new FormData(form)
    setPending(true)
    try {
      await onSubmit?.(formData)
    } finally {
      setPending(false)
    }
  }

  return (
    <form noValidate className="w-full max-w-[410px] leading-[normal]" onSubmit={onFormSubmit}
      onBlur={event => checkField(event.target)}
      onChange={event => {
        onEdit()
        checkField(event.target, true)
      }}>
      <h1 className="text-[clamp(34px,3.1vw,46px)] leading-[1.15] font-bold tracking-[-0.055em]">{title}</h1>
      <p className="mt-2.5 mb-8 leading-normal text-muted">{description}</p>
      {/* Only registration needs a username. */}
      {registering && <TextField name="username" error={errors.username} />}
      <TextField name="email" error={errors.email} />
      <PasswordField registering={registering} error={errors.password} />
      {/* Show feedback from the active form directly above its submit button. */}
      {options}
      <button className="primary mt-7 w-full" disabled={pending} type="submit">
        {pending ? (
          <LoadingIndicator label={registering ? 'Creating account…' : 'Logging in…'} />
        ) : (
          <>{action} <ArrowRight size={19} /></>
        )}
      </button>
      {/* Switch between login and registration without submitting the current form. */}
      <p className="mt-[26px] text-center text-[15px] leading-normal text-muted">
        {prompt}{' '}
        <button type="button" disabled={pending} className="font-semibold text-accent enabled:hover:underline disabled:opacity-60" onClick={onSwitch}>{switchLabel}</button>
      </p>
    </form>
  )
}

/** Associate each input with its label and inline validation message. */
function TextField({ name, error }: { name: 'username' | 'email'; error?: string }) {
  const email = name === 'email'
  const Icon = email ? Mail : UserRound
  return (
    <div className="mb-5 grid gap-[9px] text-sm font-semibold">
      <label htmlFor={name}>{email ? 'Email address' : 'Username'}</label>
      <div className="relative">
        <Icon className={`absolute top-4 left-4 ${error ? 'text-red-300' : 'text-muted'}`} size={19} />
        <input required id={name} name={name} autoComplete={name} type={email ? 'email' : 'text'}
          className="auth-input pr-12" data-valid={error === ''} placeholder={email ? 'Enter your email' : 'Choose a username'}
          aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} />
        {error === '' && <CircleCheck aria-hidden="true" className="auth-feedback pointer-events-none absolute top-4 right-4 text-mint" size={20} />}
      </div>
      {error && <Feedback field={name} message={error} />}
    </div>
  )
}
