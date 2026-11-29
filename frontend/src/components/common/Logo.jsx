export default function Logo({ tagline = false }) {
  return (
    <span className="logo" aria-label="Futoryx">
      <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#F59E0B" />
        <path d="M12 9h18l-3 6h-8v4h8l-3 5h-5v7h-7z" fill="#171C25" />
      </svg>
      <span className="logo-text">
        <strong>Futoryx</strong>
        {tagline && <small>The Future of Career Growth</small>}
      </span>
    </span>
  )
}
