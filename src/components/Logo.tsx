import './Logo.css'

type LogoProps = {
  size?: number
  className?: string
}

/** Uses /public/logo.png; falls back to cup icon if missing */
export function Logo({ size = 96, className = '' }: LogoProps) {
  return (
    <div
      className={`brand-logo ${className}`}
      style={{ width: size, height: size }}
      aria-label="Kaffee Krümel"
    >
      <img
        src="/logo.png"
        alt="Kaffee Krümel"
        width={size}
        height={size}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
          e.currentTarget.nextElementSibling?.classList.add('visible')
        }}
      />
      <div className="brand-logo-fallback" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size * 0.55} height={size * 0.55}>
          <path
            d="M28 38h38c2 0 4 2 4 4v18c0 10-8 18-18 18h-10c-10 0-18-8-18-18V42c0-2 2-4 4-4z"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M70 44h6c4 0 7 3 7 7s-3 7-7 7h-6"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M38 28c2-4 4-6 4-10M48 26c2-4 3-6 3-10M58 28c2-4 4-6 4-10"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <span style={{ fontSize: size * 0.1 }}>Kaffee Krümel</span>
      </div>
    </div>
  )
}
