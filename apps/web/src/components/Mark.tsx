export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <path d="M96 340c40-110 120-170 160-170" fill="none" stroke="var(--accent)" strokeWidth="44" strokeLinecap="round" />
      <path d="M416 340c-40-110-120-170-160-170" fill="none" stroke="var(--warm)" strokeWidth="44" strokeLinecap="round" />
      <circle cx="256" cy="170" r="28" fill="var(--text)" />
    </svg>
  )
}