import { motion } from 'motion/react'
import { Curtain, Donut } from '../components/Art'
import { useKeys } from '../lib/keys'
import { PhoneQR } from '../components/QR'

export default function Splash({ onStart }: { onStart: () => void }) {
  useKeys({ space: onStart, enter: onStart }, true, true)
  return (
    <motion.div style={{ position: 'absolute', inset: 0, zIndex: 100, cursor: 'pointer' }} onClick={onStart} exit={{ opacity: 1 }} transition={{ duration: 1.2 }}>
      <motion.div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 980 }} exit={{ x: -1000 }} transition={{ duration: 1.1, ease: 'easeIn' }}>
        <Curtain side="left" style={{ width: '100%', height: '100%' }} />
      </motion.div>
      <motion.div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 980 }} exit={{ x: 1000 }} transition={{ duration: 1.1, ease: 'easeIn' }}>
        <Curtain side="right" style={{ width: '100%', height: '100%' }} />
      </motion.div>
      <motion.div
        exit={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.4 }}
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}
      >
        <Donut size={260} mood="wink" className="float" />
        <div className="shadow-pop" style={{ fontSize: 130, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '6px #2a0a3d', paintOrder: 'stroke fill' }}>
          המבוגרים השתגעו!
        </div>
        <div style={{ fontSize: 48, fontWeight: 800, color: '#fff', textShadow: '0 4px 0 #2a0a3d' }}>מופע חנוכה משפחתי 🕎</div>
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          style={{ marginTop: 30, fontSize: 44, fontWeight: 900, color: '#2a0a3d', background: '#ffd23f', padding: '18px 50px', borderRadius: 999, border: '6px solid #2a0a3d', boxShadow: '0 10px 0 #2a0a3d' }}
        >
          לחצו OK בשלט כדי לפתוח את הווילון!
        </motion.div>
      </motion.div>
      <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ position: 'absolute', left: 40, bottom: 40 }}>
        <PhoneQR size={170} compact />
      </motion.div>
    </motion.div>
  )
}
