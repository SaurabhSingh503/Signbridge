import type { ReactNode } from 'react'

type Tone = 'idle' | 'live' | 'warn' | 'danger'

export function StatusPill({
  tone = 'idle',
  children,
}: {
  tone?: Tone
  children: ReactNode
}) {
  return (
    <span className={`pill pill--${tone}`}>
      <span className="pill__dot" aria-hidden="true" />
      {children}
    </span>
  )
}