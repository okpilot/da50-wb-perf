/** Occupant icon (used for every seat station). */
export function SeatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="7" r="3.4" />
      <path d="M4.8 21c0-4 3.2-7.2 7.2-7.2S19.2 17 19.2 21z" />
    </svg>
  );
}

/** Baggage icon (used for the fwd / aft baggage stations). */
export function BagIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="8" width="16" height="12" rx="2.2" />
      <path d="M9 8V6.2A2.8 2.8 0 0 1 15 6.2V8" />
    </svg>
  );
}
