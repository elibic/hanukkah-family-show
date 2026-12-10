import { useState, type CSSProperties } from 'react'
import { BigButton } from '../components/UI'
import { demoAdults, demoKids, emptyStats, getState, go, hasPlayers, newId, setState, useStore } from '../lib/store'
import { adultTags } from '../content/titles'
import { useKeys } from '../lib/keys'
import { applySetupCode } from '../lib/hashSetup'
import type { Adult, Kid, Role } from '../lib/types'
import { g } from '../lib/text'

// No woman faces (Haredi audience): women get flowers, everyone can pick a symbol
const adultEmojis = ['👴', '🧔', '👨', '👨‍🦳', '🎩', '🔨', '🦉', '📚', '🌻', '🌷', '🌸', '🌼', '🌺', '💐', '🐐', '🍩']
const kidEmojis = ['🦁', '🦄', '🐯', '🦋', '🐻', '🐥', '🐼', '🐸', '🐵', '🐰', '🦊', '🐨', '🐶', '🐱', '🦖', '🐬']
const roles: [Role, string][] = [
  ['grandpa', 'סבא'],
  ['grandma', 'סבתא'],
  ['dad', 'אבא'],
  ['mom', 'אמא'],
  ['young', 'צעיר/ה'],
  ['bigkid', 'ילד גדול'],
  ['other', 'אחר'],
]

const input: CSSProperties = { fontSize: 28, fontWeight: 700, padding: '6px 14px', borderRadius: 14, border: '3px solid #2a0a3d', width: 240, direction: 'rtl', color: '#2a0a3d', background: '#fff' }
const small: CSSProperties = { fontSize: 24, fontWeight: 800, padding: '6px 12px', borderRadius: 12, border: '3px solid #2a0a3d', minWidth: 54, color: '#2a0a3d', whiteSpace: 'nowrap' }

function cycle(list: string[], cur: string) {
  return list[(list.indexOf(cur) + 1) % list.length]
}

export default function Settings() {
  const adults = useStore((s) => s.adults)
  const kids = useStore((s) => s.kids)
  const configured = useStore((s) => s.configured)
  const [saveMsg, setSaveMsg] = useState('')
  const save = () => {
    // rows left without a name are simply dropped
    const s = getState()
    const clean = { adults: s.adults.filter((a) => a.name.trim()), kids: s.kids.filter((k) => k.name.trim()) }
    if (!hasPlayers(clean)) {
      setSaveMsg('צריך לפחות מבוגר אחד וילד אחד עם שם')
      return
    }
    setState((x) => ({ ...x, ...clean, configured: true }))
    go({ name: 'home' })
  }
  const [confirmReset, setConfirmReset] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [codeMsg, setCodeMsg] = useState('')
  useKeys({}) // swallow game keys while typing

  const setAdult = (id: string, p: Partial<Adult>) => setState((s) => ({ ...s, adults: s.adults.map((a) => (a.id === id ? { ...a, ...p } : a)), demo: false }))
  const setKid = (id: string, p: Partial<Kid>) => setState((s) => ({ ...s, kids: s.kids.map((k) => (k.id === id ? { ...k, ...p } : k)), demo: false }))

  return (
    <div style={{ position: 'absolute', inset: 0, padding: '92px 40px 30px', color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginBottom: 14 }}>
        <div style={{ fontSize: 60, fontWeight: 900, color: '#ffd23f', textShadow: '0 5px 0 #2a0a3d' }}>משתתפים והגדרות</div>
        {configured ? (
          <div style={{ fontSize: 22, opacity: 0.75, maxWidth: 820 }}>
            השמות נשמרים רק בדפדפן הזה ולא נשלחים לשום מקום. אפשר לסמן מי לא משתתף, ולסמן בדיחות פנימיות לכל מבוגר.
          </div>
        ) : (
          <div style={{ fontSize: 26, fontWeight: 800, maxWidth: 900, background: '#ffd23f', color: '#2a0a3d', padding: '8px 20px', borderRadius: 18, lineHeight: 1.25 }}>
            <span className="emoji">👋</span> ברוכים הבאים! כתבו את השמות של מי שמשתתף, ולחצו "שמירה ומתחילים". השמות נשמרים רק במחשב הזה.
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 30, height: 748 }}>
        <section style={{ flex: 1.45, minWidth: 0, overflowY: 'auto', background: 'rgba(42,10,61,.85)', borderRadius: 30, padding: 24, border: '4px solid #ffd23f' }}>
          <div style={{ fontSize: 36, fontWeight: 900, marginBottom: 4 }}>המבוגרים ({adults.length})</div>
          <div style={{ fontSize: 20, opacity: 0.8, marginBottom: 12 }}>
            בדיחות פנימיות (לחיצה על סמל מוסיפה משימות מיוחדות):{' '}
            {adultTags.map((t) => (
              <span key={t.id} style={{ marginLeft: 14 }}>
                <span className="emoji">{t.icon}</span> {t.label}
              </span>
            ))}
          </div>
          {adults.map((a) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, opacity: a.active ? 1 : 0.45 }}>
              <button style={{ ...small, fontSize: 34, background: '#fff' }} onClick={() => setAdult(a.id, { emoji: cycle(adultEmojis, a.emoji) })}>
                <span className="emoji">{a.emoji}</span>
              </button>
              <input style={input} value={a.name} placeholder={`שם (${roles.find(([r]) => r === a.role)?.[1] ?? 'מבוגר'})`} onChange={(e) => setAdult(a.id, { name: e.target.value })} />
              <button style={{ ...small, background: a.gender === 'm' ? '#2aa7ff' : '#ff5fb0', color: '#fff' }} onClick={() => setAdult(a.id, { gender: a.gender === 'm' ? 'f' : 'm' })}>
                {a.gender === 'm' ? 'זכר' : 'נקבה'}
              </button>
              <select style={{ ...small, background: '#fff' }} value={a.role} onChange={(e) => setAdult(a.id, { role: e.target.value as Role })}>
                {roles.map(([r, l]) => (
                  <option key={r} value={r}>{l}</option>
                ))}
              </select>
              <div style={{ display: 'flex', gap: 4 }}>
                {adultTags.map((t) => {
                  const on = (a.tags ?? []).includes(t.id)
                  return (
                    <button key={t.id} title={t.label} style={{ ...small, minWidth: 0, fontSize: 26, padding: '4px 8px', background: on ? '#ffd23f' : 'rgba(255,255,255,.12)', opacity: on ? 1 : 0.55 }} onClick={() => setAdult(a.id, { tags: on ? (a.tags ?? []).filter((x) => x !== t.id) : [...(a.tags ?? []), t.id] })}>
                      <span className="emoji">{t.icon}</span>
                    </button>
                  )
                })}
              </div>
              <button style={{ ...small, background: a.active ? '#5fd35a' : '#888', color: '#fff' }} onClick={() => setAdult(a.id, { active: !a.active })}>
                {a.active ? g(a.gender, 'משתתף', 'משתתפת') : 'לא משתתף'}
              </button>
              <button style={{ ...small, minWidth: 0, background: 'transparent', color: '#fff', border: 'none' }} title="מחיקה" onClick={() => setState((s) => ({ ...s, adults: s.adults.filter((x) => x.id !== a.id) }))}>✕</button>
            </div>
          ))}
          {adults.length < 10 && (
            <button style={{ ...small, background: '#16c7c0', color: '#fff' }} onClick={() => setState((s) => ({ ...s, adults: [...s.adults, { id: newId('a'), name: '', gender: 'm', role: 'other', emoji: '🧑', active: true, tags: [] }] }))}>
              + מבוגר
            </button>
          )}
          {adults.length < 10 && (
            <button style={{ ...small, background: '#ff7a1a', color: '#fff', marginRight: 10 }} onClick={() => setState((s) => ({ ...s, adults: [...s.adults, { id: newId('a'), name: '', gender: 'm', role: 'bigkid', emoji: '🦁', active: true, tags: [] }] }))}>
              + ילד גדול
            </button>
          )}
        </section>
        <section style={{ flex: 1, minWidth: 0, overflowY: 'auto', background: 'rgba(42,10,61,.85)', borderRadius: 30, padding: 24, border: '4px solid #16c7c0' }}>
          <div style={{ fontSize: 36, fontWeight: 900, marginBottom: 12 }}>הילדים ({kids.length})</div>
          {kids.map((k) => (
            <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, opacity: k.active ? 1 : 0.45 }}>
              <button style={{ ...small, fontSize: 34, background: '#fff' }} onClick={() => setKid(k.id, { emoji: cycle(kidEmojis, k.emoji) })}>
                <span className="emoji">{k.emoji}</span>
              </button>
              <input style={{ ...input, width: 200 }} value={k.name} placeholder="שם" onChange={(e) => setKid(k.id, { name: e.target.value })} />
              <select style={{ ...small, background: '#fff' }} value={k.age} onChange={(e) => setKid(k.id, { age: Number(e.target.value) })}>
                {Array.from({ length: 16 }).map((_, i) => (
                  <option key={i} value={i + 1}>גיל {i + 1}</option>
                ))}
              </select>
              <button style={{ ...small, background: k.gender === 'm' ? '#2aa7ff' : '#ff5fb0', color: '#fff' }} onClick={() => setKid(k.id, { gender: k.gender === 'm' ? 'f' : 'm' })}>
                {k.gender === 'm' ? 'בן' : 'בת'}
              </button>
              <button style={{ ...small, background: k.active ? '#5fd35a' : '#888', color: '#fff' }} onClick={() => setKid(k.id, { active: !k.active })}>
                {k.active ? g(k.gender, 'משתתף', 'משתתפת') : 'לא משתתף'}
              </button>
              <button style={{ ...small, minWidth: 0, background: 'transparent', color: '#fff', border: 'none' }} title="מחיקה" onClick={() => setState((s) => ({ ...s, kids: s.kids.filter((x) => x.id !== k.id) }))}>✕</button>
            </div>
          ))}
          {kids.length < 12 && (
            <button style={{ ...small, background: '#16c7c0', color: '#fff' }} onClick={() => setState((s) => ({ ...s, kids: [...s.kids, { id: newId('k'), name: '', age: 6, gender: 'm', emoji: '🐼', active: true }] }))}>
              + ילד
            </button>
          )}
          <div style={{ fontSize: 22, opacity: 0.7, marginTop: 14 }}>ילדים עד גיל 3 מקבלים אוטומטית משימות קלות במיוחד.</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 10, background: 'rgba(255,210,63,.18)', border: '2px solid #ffd23f', borderRadius: 16, padding: '8px 14px', lineHeight: 1.3 }}>
            <span className="emoji">💡</span> טיפ: הגדולים יכולים לשחק בצד המבוגרים ("+ ילד גדול"), והקטנים יהיו הבוסים.
          </div>
        </section>
      </div>
      <div style={{ position: 'absolute', bottom: 30, left: 60, right: 60, display: 'flex', gap: 24, alignItems: 'center' }}>
        <BigButton color="green" size="md" onClick={save}>
          <span className="emoji">✅</span> {configured ? 'שמירה וחזרה' : 'שמירה ומתחילים'}
        </BigButton>
        {saveMsg && !hasPlayers({ adults, kids }) && <span style={{ fontSize: 24, fontWeight: 900, color: '#ffd23f' }}>{saveMsg}</span>}
        <BigButton color="grape" size="sm" onClick={() => setState((s) => ({ ...s, adults: demoAdults(), kids: demoKids(), demo: true, configured: true, stats: emptyStats() }))}>
          ניסיון עם שמות לדוגמה
        </BigButton>
        <BigButton color="ghost" size="sm" onClick={() => setState((s) => ({ ...s, stats: emptyStats() }))}>
          איפוס ניקוד ותורות
        </BigButton>
        {code === null ? (
          <BigButton color="teal" size="sm" onClick={() => setCode('')}>קוד משפחה</BigButton>
        ) : (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              autoFocus
              style={{ ...input, width: 300, direction: 'ltr', fontSize: 20 }}
              placeholder="הדביקו כאן את הקוד"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const ok = applySetupCode(code)
                  setCodeMsg(ok ? 'נטען!' : 'קוד לא תקין')
                  if (ok) setCode(null)
                }
              }}
            />
            <BigButton color="teal" size="sm" onClick={() => { const ok = applySetupCode(code); setCodeMsg(ok ? 'נטען!' : 'קוד לא תקין'); if (ok) setCode(null) }}>טעינה</BigButton>
          </div>
        )}
        {codeMsg && <span style={{ fontSize: 26, fontWeight: 800, color: '#ffd23f' }}>{codeMsg}</span>}
        {!confirmReset ? (
          <BigButton color="ghost" size="sm" onClick={() => setConfirmReset(true)}>מחיקת כל השמות</BigButton>
        ) : (
          <BigButton color="cherry" size="sm" onClick={() => { setState((s) => ({ ...s, adults: [], kids: [], stats: emptyStats(), demo: false })); setConfirmReset(false) }}>בטוח? למחוק הכול</BigButton>
        )}
      </div>
    </div>
  )
}
