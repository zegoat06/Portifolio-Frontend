export function Logo({ dark = false, size = 34 }) {
  return (
    <span className={`nb-logo${dark ? ' nb-logo--dark' : ''}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="20" cy="20" r="20" fill="#105F63" />
        <rect x="9.5" y="9.5" width="21" height="21" rx="4" fill={dark ? '#0E1F2D' : '#122838'} />
        <path
          d="M14.5 25.5V14.5H17.2L22.8 21.8V14.5H25.5V25.5H22.8L17.2 18.2V25.5H14.5Z"
          fill="#FFFFFF"
        />
      </svg>
      <span>Nyasa Bytes</span>
    </span>
  )
}
