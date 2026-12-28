/** The site's mark, the same shape as public/favicon.svg. */
export function Mark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle fill="currentColor" cx="17" cy="47" r="14"/>
      <circle fill="currentColor" cx="56" cy="8" r="6"/>
      <path stroke="var(--mark, #ffd45e)" strokeWidth="6" strokeLinecap="round" d="M35 29 46 18"/>
    </svg>
  )
}
