import { motion } from 'motion/react'
import { BigButton } from '../components/UI'
import { useKeys } from '../lib/keys'
import { hasPlayers, setState, useStore } from '../lib/store'
import { IS_OFFLINE_FILE, downloadOffline } from '../lib/offline'

const steps: [string, string, string][] = [
  ['🎤', 'יש מנחה אחד', 'מבוגר אחד ליד המחשב מקריא מה כתוב ולוחץ רווח כדי להתקדם'],
  ['👑', 'הילדים הם הבוסים!', 'הילדים מגרילים, מחליטים ונותנים כוכבים. המבוגרים מקבלים משימות מצחיקות'],
  ['⚖️', 'תורות הוגנים', 'המחשב זוכר מי כבר שיחק ודואג שכל ילד וכל מבוגר יקבלו תור'],
  ['🗺️', 'איך מתחילים?', '"מסלול אוטומטי" מריץ את כל המשחקים ברצף (כ-25 דקות). אפשר גם לבחור משחק אחד מהתפריט'],
  ['🏆', 'בסוף - טקס סיום', 'כל ילד מקבל תואר מיוחד, ולמבוגרים יש פרסים מצחיקים'],
  ['💡', 'טיפ להתחלה', 'אפשר לשלב: הילדים הגדולים משחקים בצד של המבוגרים, והקטנים הם הבוסים. בהגדרות לוחצים "+ ילד גדול"'],
]

const keys: [string, string][] = [
  ['רווח', 'הבא / מתחילים'],
  ['Enter', 'אישור'],
  ['חצים', 'בחירה'],
  ['Esc', 'תפריט מנחה: דילוג, ומי לא משתתף כרגע'],
  ['F', 'מסך מלא'],
  ['M', 'השתקה'],
]

export default function HowTo() {
  // new computer, no names yet: go straight to filling them in
  const ready = useStore(hasPlayers)
  const done = () => setState((s) => ({ ...s, seenHelp: true, screen: { name: hasPlayers(s) ? 'home' : 'settings' } }))
  useKeys({ space: done, enter: done })
  return (
    <div style={{ position: 'absolute', inset: '90px 210px 50px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div className="shadow-pop" style={{ fontSize: 84, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '5px #2a0a3d', paintOrder: 'stroke fill', lineHeight: 1.1 }}>
        איך זה עובד? <span className="emoji">🤔</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        {steps.map(([icon, title, text], i) => (
          <motion.div
            key={i}
            initial={{ x: 120, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.1, type: 'spring', stiffness: 180, damping: 18 }}
            style={{ display: 'flex', alignItems: 'center', gap: 24, background: icon === '💡' ? '#ffd23f' : '#fff', border: '5px solid #2a0a3d', borderRadius: 28, boxShadow: '0 7px 0 #2a0a3d', padding: '6px 26px' }}
          >
            <span className="emoji" style={{ fontSize: 54, width: 80, textAlign: 'center' }}>{icon}</span>
            <div style={{ fontSize: 36, fontWeight: 900, color: icon === '💡' ? '#c4123a' : '#8a3dff', whiteSpace: 'nowrap', minWidth: 330 }}>{title}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: '#2a0a3d', lineHeight: 1.22 }}>{text}</div>
          </motion.div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 26px', background: 'rgba(0,0,0,.35)', borderRadius: 24, padding: '12px 26px', color: '#fff', fontSize: 27, fontWeight: 700 }}>
        <span style={{ color: '#ffd23f', fontWeight: 900 }}>מקשים למנחה:</span>
        {keys.map(([k, t]) => (
          <span key={k}>
            <b style={{ background: 'rgba(255,255,255,.22)', padding: '2px 12px', borderRadius: 8, marginLeft: 8 }}>{k}</b>
            {t}
          </span>
        ))}
        <span style={{ opacity: 0.75 }}>
          <span className="emoji">🖱️</span> אפשר גם ללחוץ בעכבר, או להתקדם עם קליקר של מצגות
        </span>
      </div>
      <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
        <BigButton color="orange" size="lg" hint="רווח" onClick={done}>
          {ready ? 'הבנו! לתפריט המשחקים' : 'הבנו! עכשיו כותבים את השמות'}
        </BigButton>
        {!IS_OFFLINE_FILE && (
          <BigButton color="ghost" size="sm" onClick={() => void downloadOffline()}>
            <span className="emoji">⬇️</span> הורדה בלי אינטרנט (ל-24 שעות)
          </BigButton>
        )}
      </div>
    </div>
  )
}
