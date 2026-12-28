/** Filters that give red marks the uneven edge of a print. Used from globals.css. */
export function InkFilter() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="ink" x="-4%" y="-20%" width="108%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.09 0.32"
          numOctaves="2"
          seed="7"
        />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
      <filter id="ink-large" x="-2%" y="-4%" width="104%" height="108%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.045"
          numOctaves="3"
          seed="3"
        />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
    </svg>
  )
}

export function Stamp({ children }: { children: React.ReactNode }) {
  return <span className="stamp">{children}</span>
}
