export function SavedIcon({ active = false, className = 'h-[22px] w-[22px] shrink-0' }) {
  return active ? (
    <svg viewBox="14.585 11.815 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M26.585 28.9679L23.234 30.404C22.7021 30.6301 22.1968 30.587 21.7181 30.2747C21.2394 29.9625 21 29.5202 21 28.9479V18.5957C21 18.1569 21.1564 17.7814 21.4691 17.4691C21.7819 17.1569 22.1574 17.0005 22.5957 17H30.5743C31.0131 17 31.3889 17.1564 31.7017 17.4691C32.0144 17.7819 32.1705 18.1574 32.17 18.5957V28.9479C32.17 29.5197 31.9306 29.962 31.4519 30.2747C30.9732 30.5875 30.4679 30.6306 29.936 30.404L26.585 28.9679Z"
        fill="#1A1A1A"
      />
    </svg>
  ) : (
    <svg viewBox="14.585 11.815 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M26.585 28.9679L23.234 30.404C22.7021 30.6301 22.1968 30.587 21.7181 30.2747C21.2394 29.9625 21 29.5202 21 28.9479V18.5957C21 18.1569 21.1564 17.7814 21.4691 17.4691C21.7819 17.1569 22.1574 17.0005 22.5957 17H30.5743C31.0131 17 31.3889 17.1564 31.7017 17.4691C32.0144 17.7819 32.1705 18.1574 32.17 18.5957V28.9479C32.17 29.5197 31.9306 29.962 31.4519 30.2747C30.9732 30.5875 30.4679 30.6306 29.936 30.404L26.585 28.9679ZM26.585 27.2126L30.5743 28.928V18.5957H22.5957V28.928L26.585 27.2126ZM26.585 18.5957H22.5957H30.5743H26.585Z"
        fill="#1A1A1A"
      />
    </svg>
  )
}

export function LibraryIcon({ active = false, className = 'h-[22px] w-[22px] shrink-0' }) {
  return active ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="8.5" y="3" width="12.5" height="12.5" rx="2.2" fill="#1A1A1A" />
      <path
        d="M5.25 7.5A2.25 2.25 0 0 0 3 9.75v9A2.25 2.25 0 0 0 5.25 21h9a2.25 2.25 0 0 0 2.25-2.25V17.5H8.5A2.5 2.5 0 0 1 6 15V7.5h-.75Z"
        fill="#1A1A1A"
      />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#1A1A1A"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="8.5" y="3.5" width="12" height="12" rx="2" />
      <path d="M5.5 7.5A2 2 0 0 0 3.5 9.5v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
    </svg>
  )
}

export function TrendingIcon({ active = false, className = 'h-[22px] w-[22px] shrink-0' }) {
  return active ? (
    <svg viewBox="0 0 24 24" fill="#1A1A1A" aria-hidden="true" className={className}>
      <path d="M12.3 2.3a.75.75 0 0 0-1.15.63c0 1.9-.65 3.65-1.56 5.08-.45.7-1.13 1.28-1.79 1.99-.75.8-1.55 1.82-1.88 3.2A7.01 7.01 0 0 0 12.2 21.75c3.82 0 6.8-3.04 6.8-6.9 0-2.08-.77-3.95-1.95-5.6a.75.75 0 0 0-1.35.33c-.2 1.22-.77 2.13-1.34 2.66-.22-2.2-.92-4.63-1.98-6.52-.62-1.12-.83-2.55-.08-3.42Z" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#1A1A1A"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.2 21c3.52 0 6.3-2.82 6.3-6.4 0-1.85-.68-3.48-1.72-4.96-.24 1.32-1.08 2.18-1.66 2.6-.16-2.08-.88-4.46-1.96-6.2-.55-.88-1.2-1.64-1.82-2.24-.06 1.72-.58 3.4-1.45 4.65-.65.94-1.54 1.62-2.22 2.5C6.8 12.1 6 13.38 6 14.8 6 18.28 8.78 21 12.2 21Z" />
    </svg>
  )
}

export function FollowingIcon({ active = false, className = 'h-[22px] w-[22px] shrink-0' }) {
  return active ? (
    <svg viewBox="0 0 24 24" fill="#1A1A1A" aria-hidden="true" className={className}>
      <circle cx="9.2" cy="7.8" r="3.4" />
      <path d="M3.2 19.2c0-2.9 2.7-5.2 6-5.2s6 2.3 6 5.2a.8.8 0 0 1-.8.8H4a.8.8 0 0 1-.8-.8Z" />
      <circle cx="16.8" cy="9.2" r="2.5" />
      <path d="M16.8 13.6c2.4 0 4.4 1.7 4.4 3.9a.7.7 0 0 1-.7.7h-3.6a6.4 6.4 0 0 0-1.73-4.1c.5-.32 1.05-.5 1.63-.5Z" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#1A1A1A"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="9.2" cy="7.8" r="3.1" />
      <path d="M3.5 19.2c0-2.8 2.55-5 5.7-5s5.7 2.2 5.7 5" />
      <circle cx="16.7" cy="9.2" r="2.2" />
      <path d="M16.7 13.8c2.2 0 4 1.55 4 3.6" />
    </svg>
  )
}
