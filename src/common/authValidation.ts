export const minimumPasswordLength = 8

/** Estimate strength for display only; this never changes registration requirements. */
export function passwordStrength(password: string) {
  if (!password.trim()) return 0
  if (password.length < minimumPasswordLength) return 1
  const variety = new Set(password).size
  if (password.length >= 16 && variety >= 10) return 4
  if (password.length >= 12 && variety >= 7) return 3
  return 2
}

/** Validate a single field without applying new password rules to existing accounts. */
export function validateField(input: HTMLInputElement, registering: boolean) {
  const value = input.value.trim()
  switch (input.name) {
    case 'username':
      if (!value) return 'Enter a username.'
      break
    case 'email':
      if (!value) return 'Enter your email address.'
      if (input.validity.typeMismatch || !/@[^@]+\.[^@.]+$/.test(value)) {
        return 'Enter a valid email address, such as name@example.com.'
      }
      break
    case 'password':
      if (!input.value || (registering && !value)) return 'Enter a password.'
      if (registering && input.value.length < minimumPasswordLength) return `Use at least ${minimumPasswordLength} characters for your password.`
  }
  return ''
}

/** Collect all errors in DOM order so the form can focus the first invalid field. */
export function validateForm(form: HTMLFormElement, registering: boolean) {
  const inputs = Array.from(form.querySelectorAll('input'))
  const messages = Object.fromEntries(inputs.map(input => [input.name, validateField(input, registering)]))
  const invalid = inputs.find(input => messages[input.name])
  return { messages, invalid }
}
