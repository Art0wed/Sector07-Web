// The text outline stays crisp even at the smallest phone width.
export function Wordmark() {
  const ring =
    'M19 0H59Q78 0 78 19V81Q78 100 59 100H19Q0 100 0 81V19Q0 0 19 0ZM30 22Q26 22 26 26V74Q26 78 30 78H48Q52 78 52 74V26Q52 22 48 22Z'
  return (
    <svg
      className="wordmark"
      viewBox="0 0 698 100"
      preserveAspectRatio="none"
      fillRule="evenodd"
      aria-hidden="true"
    >
      <g transform="translate(25 0) skewX(-14)" fill="currentColor">
        <path d="M75 0V22H30Q26 22 26 26V35Q26 39 30 39H59Q78 39 78 58V81Q78 100 59 100H0V78H48Q52 78 52 74V65Q52 61 48 61H19Q0 61 0 42V19Q0 0 19 0Z" />
        <path transform="translate(85)" d="M0 0H70V22H26V39H64V61H26V78H70V100H0Z" />
        <path
          transform="translate(162)"
          d="M75 0V22H30Q26 22 26 26V74Q26 78 30 78H75V100H19Q0 100 0 81V19Q0 0 19 0Z"
        />
        <path transform="translate(244)" d="M0 0H80V22H53V100H27V22H0Z" />
        <path transform="translate(331)" d={ring} />
        <path
          transform="translate(416)"
          d="M0 0H59Q78 0 78 19V47Q78 62 63 65L82 100H52L35 67H26V100H0ZM26 22V46H48Q52 46 52 42V26Q52 22 48 22Z"
        />
        <g fill="var(--yellow)">
          <path transform="translate(512)" d={ring} />
          <path transform="translate(597)" d="M0 0H76V20L41 100H11L47 22H0Z" />
        </g>
      </g>
    </svg>
  )
}
