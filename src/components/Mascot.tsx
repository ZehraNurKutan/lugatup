type Props = {
  mood?: 'happy' | 'think' | 'sad' | 'cheer'
  size?: number
}

export function Mascot({ mood = 'happy', size = 120 }: Props) {
  const mouth =
    mood === 'sad'
      ? 'M46 78 Q60 70 74 78'
      : mood === 'think'
        ? 'M50 76 H70'
        : 'M46 74 Q60 86 74 74'

  return (
    <svg className="mascot" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="108" rx="28" ry="6" fill="#d7f5b8" />
      <rect x="22" y="28" width="76" height="70" rx="18" fill="#58cc02" />
      <rect x="30" y="36" width="60" height="54" rx="12" fill="#fff" />
      <rect x="22" y="28" width="14" height="70" rx="7" fill="#46a302" />
      <circle cx="48" cy="58" r="6" fill="#3c3c3c" />
      <circle cx="72" cy="58" r="6" fill="#3c3c3c" />
      <circle cx="50" cy="56" r="2" fill="#fff" />
      <circle cx="74" cy="56" r="2" fill="#fff" />
      {mood === 'cheer' && (
        <>
          <path d="M40 50 Q48 44 54 50" stroke="#3c3c3c" strokeWidth="3" fill="none" />
          <path d="M66 50 Q74 44 80 50" stroke="#3c3c3c" strokeWidth="3" fill="none" />
        </>
      )}
      <path d={mouth} stroke="#3c3c3c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="42" cy="68" r="4" fill="#ffb3b3" opacity="0.8" />
      <circle cx="78" cy="68" r="4" fill="#ffb3b3" opacity="0.8" />
      <path d="M86 22 L98 10" stroke="#ffc800" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="8" r="5" fill="#ffc800" />
    </svg>
  )
}
