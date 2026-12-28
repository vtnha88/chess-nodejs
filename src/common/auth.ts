import type { LoginFormData } from '../types/client'

/** Normalize the email for both auth forms without changing password whitespace. */
export function readCredentials(form: FormData): LoginFormData {
  return {
    email: String(form.get('email') ?? '').trim(),
    password: String(form.get('password') ?? ''),
  }
}
