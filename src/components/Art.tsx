import type { CSSProperties } from 'react'

type Mood = 'happy' | 'wow' | 'laugh' | 'wink' | 'cool'

/** סופגנייה עם פנים - הקמע של המופע */
export function Donut({ size = 200, mood = 'happy', style, className }: { size?: number; mood?: Mood; style?: CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={style} className={className}>
      <ellipse cx="100" cy="182" rx="70" ry="10" fill="rgba(0,0,0,.25)" />
      <circle cx="100" cy="105" r="80" fill="#e89a3c" />
      <circle cx="100" cy="112" r="72" fill="#d9822b" opacity=".35" />
      <path d="M28 92 Q40 40 100 32 Q160 40 172 92 Q160 110 140 98 Q120 116 100 100 Q80 116 60 98 Q40 110 28 92Z" fill="#fff8ef" />
      {[[60, 58], [85, 48], [118, 52], [140, 66], [72, 78], [130, 82], [100, 70]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="10" height="4" rx="2" fill={['#ff3b5c', '#16c7c0', '#ffd23f', '#8a3dff'][i % 4]} transform={`rotate(${i * 37} ${x + 5} ${y + 2})`} />
      ))}
      <circle cx="100" cy="30" r="13" fill="#e3263b" />
      <circle cx="96" cy="26" r="4" fill="#ff8a9a" />
      {mood === 'wink' ? (
        <path d="M62 120 Q72 112 82 120" stroke="#3a1a0a" strokeWidth="6" fill="none" strokeLinecap="round" />
      ) : mood === 'cool' ? (
        <rect x="54" y="108" width="92" height="22" rx="10" fill="#1a0730" />
      ) : (
        <>
          <circle cx="72" cy="120" r={mood === 'wow' ? 13 : 11} fill="#fff" />
          <circle cx="74" cy="122" r={mood === 'wow' ? 7 : 6} fill="#2a0a3d" />
        </>
      )}
      {mood !== 'cool' && (
        <>
          <circle cx="128" cy="120" r={mood === 'wow' ? 13 : 11} fill="#fff" />
          <circle cx="130" cy="122" r={mood === 'wow' ? 7 : 6} fill="#2a0a3d" />
        </>
      )}
      <circle cx="56" cy="142" r="9" fill="#ff7b8a" opacity=".6" />
      <circle cx="144" cy="142" r="9" fill="#ff7b8a" opacity=".6" />
      {mood === 'wow' ? (
        <ellipse cx="100" cy="152" rx="13" ry="16" fill="#6b1a1a" />
      ) : mood === 'laugh' ? (
        <path d="M74 140 Q100 178 126 140Z" fill="#6b1a1a" stroke="#3a1a0a" strokeWidth="4" strokeLinejoin="round" />
      ) : (
        <path d="M78 144 Q100 166 122 144" stroke="#3a1a0a" strokeWidth="6" fill="none" strokeLinecap="round" />
      )}
    </svg>
  )
}

/** סביבון */
export function Dreidel({ size = 120, letter = 'נ', color = '#16c7c0', style, className }: { size?: number; letter?: string; color?: string; style?: CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 100 130" style={style} className={className}>
      <rect x="44" y="2" width="12" height="26" rx="5" fill="#ffd23f" stroke="#2a0a3d" strokeWidth="3" />
      <path d="M14 28 H86 V78 L50 126 L14 78Z" fill={color} stroke="#2a0a3d" strokeWidth="4" strokeLinejoin="round" />
      <path d="M50 28 V126 L14 78 V28Z" fill="rgba(0,0,0,.15)" />
      <text x="50" y="72" fontSize="40" fontWeight="900" textAnchor="middle" fill="#fff" stroke="#2a0a3d" strokeWidth="2" fontFamily="Rubik">{letter}</text>
    </svg>
  )
}

/** גביע */
export function Trophy({ size = 160, color = '#ffd23f', style, className }: { size?: number; color?: string; style?: CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={style} className={className}>
      <path d="M30 18 H90 V44 Q90 76 60 80 Q30 76 30 44Z" fill={color} stroke="#2a0a3d" strokeWidth="4" />
      <path d="M30 26 Q8 26 12 44 Q16 58 34 58" fill="none" stroke="#2a0a3d" strokeWidth="9" />
      <path d="M30 26 Q8 26 12 44 Q16 58 34 58" fill="none" stroke={color} strokeWidth="5" />
      <path d="M90 26 Q112 26 108 44 Q104 58 86 58" fill="none" stroke="#2a0a3d" strokeWidth="9" />
      <path d="M90 26 Q112 26 108 44 Q104 58 86 58" fill="none" stroke={color} strokeWidth="5" />
      <rect x="52" y="78" width="16" height="16" fill={color} stroke="#2a0a3d" strokeWidth="4" />
      <rect x="34" y="94" width="52" height="16" rx="4" fill="#8a3dff" stroke="#2a0a3d" strokeWidth="4" />
      <path d="M44 28 Q42 52 54 66" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
      <path d="M60 32 l5 10 11 1 -8 7 3 11 -11 -6 -10 6 3 -11 -8 -7 11 -1z" fill="#fff" opacity=".85" />
    </svg>
  )
}

export function Star({ size = 60, filled = true, style }: { size?: number; filled?: boolean; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z" fill={filled ? '#ffd23f' : 'rgba(255,255,255,.15)'} stroke="#2a0a3d" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}

/** וילון במה (צד אחד) */
export function Curtain({ side, style }: { side: 'left' | 'right'; style?: CSSProperties }) {
  const folds = 7
  return (
    <svg viewBox="0 0 300 1080" preserveAspectRatio="none" style={{ ...style, transform: side === 'left' ? 'scaleX(-1)' : undefined }}>
      <defs>
        <linearGradient id={`cg-${side}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a0a1e" />
          <stop offset=".5" stopColor="#d81e3c" />
          <stop offset="1" stopColor="#7a0a1e" />
        </linearGradient>
      </defs>
      {Array.from({ length: folds }).map((_, i) => (
        <path key={i} d={`M${(i * 300) / folds} 0 h${300 / folds + 2} v1080 q-${150 / folds} 30 -${300 / folds} 0z`} fill={`url(#cg-${side})`} />
      ))}
    </svg>
  )
}

/** שורת נורות מהבהבות */
export function Bulbs({ count = 24, size = 22, style, vertical = false }: { count?: number; size?: number; style?: CSSProperties; vertical?: boolean }) {
  const colors = ['#ffd23f', '#ff3b5c', '#16c7c0', '#ff7a1a', '#b98cff']
  return (
    <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', justifyContent: 'space-between', ...style }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bulb"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: colors[i % colors.length],
            boxShadow: `0 0 ${size}px ${colors[i % colors.length]}`,
            animationDelay: `${(i % 2) * 0.5}s`,
          }}
        />
      ))}
    </div>
  )
}

/** דמות מצוירת למשחק המראה */
export function Character({ kind, color, mode, size = 420, flip = false }: { kind: 'kid' | 'adult'; color: string; mode: string; size?: number; flip?: boolean }) {
  const h = kind === 'kid' ? 0.82 : 1
  const speed = mode === 'slow' ? 2.4 : mode === 'fast' ? 0.35 : mode === 'robot' ? 1 : 0.8
  const freeze = mode === 'freeze'
  const armAnim = (dir: number): CSSProperties => ({
    transformOrigin: dir > 0 ? '72px 145px' : '128px 145px',
    transformBox: 'view-box',
    animation: freeze ? 'none' : `${mode === 'robot' ? 'robotArm' : 'armWave'} ${speed}s ${mode === 'robot' ? 'steps(2)' : 'ease-in-out'} infinite`,
    animationDelay: dir > 0 ? '0s' : `${speed / 2}s`,
  })
  return (
    <svg width={size * 0.6} height={size * h} viewBox="0 0 200 330" style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <style>{`
        @keyframes armWave { 0%,100% { transform: rotate(15deg) } 50% { transform: rotate(150deg) } }
        @keyframes robotArm { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(90deg) } }
        @keyframes bodyBob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes headTilt { 0%,100% { transform: rotate(-10deg) } 50% { transform: rotate(10deg) } }
      `}</style>
      <g style={{ animation: freeze ? 'none' : `bodyBob ${speed}s ease-in-out infinite`, transformBox: 'view-box' }}>
        <ellipse cx="100" cy="322" rx="70" ry="8" fill="rgba(0,0,0,.3)" />
        {/* legs */}
        <rect x="72" y="230" width="22" height="86" rx="11" fill="#2a0a3d" />
        <rect x="106" y="230" width="22" height="86" rx="11" fill="#2a0a3d" />
        <ellipse cx="80" cy="316" rx="20" ry="9" fill="#111" />
        <ellipse cx="120" cy="316" rx="20" ry="9" fill="#111" />
        {/* arms */}
        <g style={armAnim(1)}>
          <rect x="62" y="138" width="20" height="84" rx="10" fill={color} stroke="#2a0a3d" strokeWidth="4" />
          <circle cx="72" cy="226" r="14" fill="#ffd2a8" stroke="#2a0a3d" strokeWidth="3" />
        </g>
        <g style={armAnim(-1)}>
          <rect x="118" y="138" width="20" height="84" rx="10" fill={color} stroke="#2a0a3d" strokeWidth="4" />
          <circle cx="128" cy="226" r="14" fill="#ffd2a8" stroke="#2a0a3d" strokeWidth="3" />
        </g>
        {/* body */}
        <rect x="58" y="130" width="84" height="112" rx="30" fill={color} stroke="#2a0a3d" strokeWidth="5" />
        <circle cx="100" cy="170" r="8" fill="#fff" opacity=".6" />
        <circle cx="100" cy="200" r="8" fill="#fff" opacity=".6" />
        {/* head */}
        <g style={{ transformOrigin: '100px 120px', transformBox: 'view-box', animation: freeze ? 'none' : mode === 'head' || mode === 'faces' ? `headTilt ${speed}s ease-in-out infinite` : 'none' }}>
          <circle cx="100" cy="78" r="56" fill="#ffd2a8" stroke="#2a0a3d" strokeWidth="5" />
          {kind === 'adult' ? (
            <path d="M46 70 Q50 18 100 20 Q150 18 154 70 Q140 44 100 46 Q60 44 46 70Z" fill="#5a3418" />
          ) : (
            <>
              <path d="M48 66 Q56 22 100 22 Q146 22 152 66 Q130 40 100 52 Q70 40 48 66Z" fill="#c8722a" />
              <circle cx="100" cy="20" r="10" fill={color} />
            </>
          )}
          {mode === 'robot' ? (
            <>
              <rect x="68" y="70" width="22" height="14" fill="#2a0a3d" />
              <rect x="110" y="70" width="22" height="14" fill="#2a0a3d" />
              <rect x="80" y="104" width="40" height="8" fill="#2a0a3d" />
            </>
          ) : mode === 'faces' ? (
            <>
              <circle cx="78" cy="76" r="12" fill="#fff" stroke="#2a0a3d" strokeWidth="3" />
              <circle cx="82" cy="72" r="6" fill="#2a0a3d" />
              <circle cx="122" cy="76" r="7" fill="#fff" stroke="#2a0a3d" strokeWidth="3" />
              <circle cx="120" cy="78" r="4" fill="#2a0a3d" />
              <path d="M78 104 Q100 96 122 110" stroke="#2a0a3d" strokeWidth="6" fill="#e2405a" />
              <ellipse cx="112" cy="116" rx="8" ry="10" fill="#e2405a" />
            </>
          ) : mode === 'freeze' ? (
            <>
              <circle cx="80" cy="76" r="9" fill="#2a0a3d" />
              <circle cx="120" cy="76" r="9" fill="#2a0a3d" />
              <ellipse cx="100" cy="108" rx="10" ry="12" fill="#2a0a3d" />
            </>
          ) : (
            <>
              <circle cx="80" cy="76" r="8" fill="#2a0a3d" />
              <circle cx="120" cy="76" r="8" fill="#2a0a3d" />
              <path d="M78 100 Q100 122 122 100" stroke="#2a0a3d" strokeWidth="6" fill="none" strokeLinecap="round" />
            </>
          )}
          <circle cx="66" cy="96" r="8" fill="#ff8a9a" opacity=".6" />
          <circle cx="134" cy="96" r="8" fill="#ff8a9a" opacity=".6" />
        </g>
      </g>
    </svg>
  )
}

/** איורים לפריטים שאין להם אימוג'י ברור */
export function ItemArt({ name, size }: { name: string; size: number }) {
  switch (name) {
    case 'donut':
      return <Donut size={size} mood="happy" />
    case 'dreidel':
      return <Dreidel size={size * 0.75} letter="ג" color="#8a3dff" />
    case 'fridge':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <rect x="24" y="4" width="52" height="92" rx="8" fill="#e8f6ff" stroke="#2a0a3d" strokeWidth="4" />
          <line x1="24" y1="38" x2="76" y2="38" stroke="#2a0a3d" strokeWidth="4" />
          <rect x="64" y="16" width="5" height="14" rx="2" fill="#2a0a3d" />
          <rect x="64" y="46" width="5" height="22" rx="2" fill="#2a0a3d" />
          <circle cx="40" cy="22" r="5" fill="#ff3b5c" />
          <rect x="34" y="56" width="12" height="8" rx="2" fill="#ffd23f" />
        </svg>
      )
    case 'washer':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <rect x="14" y="8" width="72" height="86" rx="8" fill="#f2f2f7" stroke="#2a0a3d" strokeWidth="4" />
          <line x1="14" y1="26" x2="86" y2="26" stroke="#2a0a3d" strokeWidth="4" />
          <circle cx="28" cy="17" r="4" fill="#16c7c0" />
          <circle cx="40" cy="17" r="4" fill="#ff7a1a" />
          <circle cx="50" cy="60" r="26" fill="#9fd8ff" stroke="#2a0a3d" strokeWidth="5" />
          <path d="M30 64 Q40 54 50 64 T70 62" stroke="#fff" strokeWidth="4" fill="none" />
        </svg>
      )
    case 'toothbrush':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <rect x="10" y="58" width="70" height="12" rx="6" fill="#16c7c0" stroke="#2a0a3d" strokeWidth="3" transform="rotate(-30 45 64)" />
          <rect x="62" y="20" width="24" height="12" rx="3" fill="#fff" stroke="#2a0a3d" strokeWidth="3" transform="rotate(-30 74 26)" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={62 + i * 6} y="8" width="3" height="14" fill="#8fd3ff" transform="rotate(-30 74 26)" />
          ))}
          <path d="M70 14 q6 -8 12 0" fill="#fff" stroke="#9fd8ff" strokeWidth="3" />
        </svg>
      )
    case 'latke':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <ellipse cx="50" cy="60" rx="42" ry="24" fill="#c97a1e" stroke="#2a0a3d" strokeWidth="4" />
          <ellipse cx="50" cy="56" rx="36" ry="18" fill="#e9a54b" />
          {[[34, 52], [50, 48], [64, 56], [44, 62]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q6 -4 12 0`} stroke="#a85a10" strokeWidth="3" fill="none" />
          ))}
        </svg>
      )
    default:
      return null
  }
}

/** אייקון: אימוג'י או ציור */
export function Icon({ icon, size }: { icon: string; size: number }) {
  if (icon.startsWith('svg:')) return <ItemArt name={icon.slice(4)} size={size} />
  return (
    <span className="emoji" style={{ fontSize: size * 0.85, display: 'inline-block' }}>
      {icon}
    </span>
  )
}
