/** Full-page notice shown instead of the show: a downloaded copy past its 24 hours, or no ticket. */
export default function Expired({ kind = 'expired', href }: { kind?: 'expired' | 'ticket'; href?: string }) {
  const ticket = kind === 'ticket'
  return (
    <div dir="rtl" style={{ position: 'fixed', inset: 0, background: 'radial-gradient(#5b1a8a, #2a0a3d)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, textAlign: 'center', padding: 40, fontFamily: 'Rubik, sans-serif' }}>
      <div style={{ fontSize: 'min(16vw, 140px)' }}>
        <span className="emoji">{ticket ? '🎟️' : '⏰'}</span>
      </div>
      <div style={{ fontSize: 'min(8vw, 64px)', fontWeight: 900, color: '#ffd23f' }}>{ticket ? 'המשחק הזה לבעלי כרטיס' : 'תוקף הקובץ הסתיים'}</div>
      <div style={{ fontSize: 'min(4.5vw, 32px)', fontWeight: 700, maxWidth: 900, lineHeight: 1.4 }}>
        {ticket ? (
          <>"המבוגרים השתגעו" זמין למי שרכש כרטיס. נכנסים דרך האתר עם הכרטיס, והמשחק נפתח.</>
        ) : (
          <>
            הקובץ להורדה עובד 24 שעות מרגע ההורדה.
            <br />
            כדי לשחק שוב, נכנסים לאתר עם הכרטיס ומורידים קובץ חדש, או משחקים ישירות באתר.
          </>
        )}
      </div>
      {ticket && href && (
        <a href={href} style={{ marginTop: 10, background: 'linear-gradient(#ffa23f, #ff7a1a)', color: '#fff', fontSize: 'min(5vw, 38px)', fontWeight: 900, padding: '16px 48px', borderRadius: 999, border: '5px solid #2a0a3d', boxShadow: '0 10px 0 #2a0a3d', textDecoration: 'none' }}>
          כניסה עם כרטיס
        </a>
      )}
    </div>
  )
}
