import { LoaderCircle } from 'lucide-react'

/** Show progress with a readable label even when the player prefers reduced motion. */
export default function LoadingIndicator({ label }: { label: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={19} />
      {label}
    </span>
  )
}
