import { useState, type SubmitEventHandler } from 'react'
import { validateField, validateForm } from '../common/authValidation'
import type { AuthFormProps } from '../types/client'

/** Keep field feedback and submission state consistent between login and registration. */
export function useAuthForm(registering: boolean, onSubmit: AuthFormProps['onSubmit']) {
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
    const { messages, invalid } = validateForm(form, registering)
    setErrors(messages)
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

  return { errors, pending, checkField, onFormSubmit }
}
