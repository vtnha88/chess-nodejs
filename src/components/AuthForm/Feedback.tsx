import { CircleAlert, CircleCheck } from 'lucide-react'

/** Keep field errors compact and distinguish them from responses sent by Supabase. */
export function Feedback({ message, field, success = false }: {
  message: string
  field?: string
  success?: boolean
}) {
  const Icon = success ? CircleCheck : CircleAlert
  const tone = success ? 'border-mint/25 bg-mint/5 text-mint' : 'border-red-400/25 bg-red-400/5 text-red-300'
  return (
    <p id={field ? `${field}-error` : undefined} role={success ? 'status' : 'alert'}
      className={`auth-feedback flex items-start gap-2 font-normal ${field ? 'text-[13px] leading-5 text-red-300' : `rounded-xl border p-3 text-sm ${tone}`}`}>
      <Icon aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
      {message}
    </p>
  )
}
