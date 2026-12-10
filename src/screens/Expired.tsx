/** Shown instead of the show when a downloaded copy is past its 24 hours. */
export default function Expired() {
  return (
    <div dir="rtl" style={{ position: 'fixed', inset: 0, background: 'radial-gradient(#5b1a8a, #2a0a3d)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, textAlign: 'center', padding: 40, fontFamily: 'Rubik, sans-serif' }}>
      <div style={{ fontSize: 'min(16vw, 140px)' }}>
        <span className="emoji">⏰</span>
      </div>
      <div style={{ fontSize: 'min(8vw, 64px)', fontWeight: 900, color: '#ffd23f' }}>תוקף הקובץ הסתיים</div>
      <div style={{ fontSize: 'min(4.5vw, 32px)', fontWeight: 700, maxWidth: 900, lineHeight: 1.4 }}>
        הקובץ להורדה עובד 24 שעות מרגע ההורדה.
        <br />
        כדי לשחק שוב, נכנסים לאתר עם הכרטיס ומורידים קובץ חדש, או משחקים ישירות באתר.
      </div>
    </div>
  )
}
