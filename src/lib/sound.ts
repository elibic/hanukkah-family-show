// All sounds are synthesized with WebAudio - no files, works offline.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
let muted = false

export const audioRunning = () => !!ctx && ctx.state === 'running'

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
    sfxBus = ctx.createGain()
    sfxBus.gain.value = 0.55
    sfxBus.connect(master)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0.16
    musicBus.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, master: master!, sfx: sfxBus!, music: musicBus! }
}

export function setMuted(m: boolean) {
  muted = m
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.03)
}

let noiseBuf: AudioBuffer | null = null
export function noise(c: AudioContext) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  return noiseBuf
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.5, slideTo?: number, delay = 0) {
  if (muted) return
  const { ctx: c, sfx } = audio()
  const t = c.currentTime + delay
  const o = c.createOscillator()
  const gn = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  gn.gain.setValueAtTime(0.0001, t)
  gn.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  gn.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(gn).connect(sfx)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function hiss(dur: number, from: number, to: number, vol = 0.4, delay = 0, q = 1.2) {
  if (muted) return
  const { ctx: c, sfx } = audio()
  const t = c.currentTime + delay
  const src = c.createBufferSource()
  src.buffer = noise(c)
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const gn = c.createGain()
  gn.gain.setValueAtTime(0.0001, t)
  gn.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3)
  gn.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(gn).connect(sfx)
  src.start(t)
  src.stop(t + dur + 0.05)
}

export const sfx = {
  click: () => tone(900, 0.05, 'square', 0.15),
  tick: () => tone(1500, 0.03, 'square', 0.12),
  reelTick: () => tone(600 + Math.random() * 300, 0.03, 'triangle', 0.18),
  whoosh: () => hiss(0.45, 300, 3000, 0.5),
  swoosh: () => hiss(0.3, 3000, 400, 0.4),
  pop: () => tone(400, 0.12, 'sine', 0.5, 1200),
  boing: () => {
    tone(180, 0.45, 'sine', 0.55, 520)
    tone(360, 0.3, 'triangle', 0.15, 900, 0.02)
  },
  clunk: () => {
    tone(140, 0.18, 'square', 0.25, 60)
    hiss(0.12, 800, 200, 0.3)
  },
  ding: () => {
    tone(1320, 0.5, 'sine', 0.35)
    tone(1980, 0.35, 'sine', 0.15, undefined, 0.02)
  },
  success: () => {
    tone(880, 0.12, 'triangle', 0.35)
    tone(1320, 0.25, 'triangle', 0.35, undefined, 0.09)
  },
  skip: () => tone(500, 0.2, 'sawtooth', 0.12, 250),
  sparkle: () => {
    for (let i = 0; i < 8; i++) tone(1800 + Math.random() * 2200, 0.12, 'sine', 0.12, undefined, i * 0.05)
  },
  honk: () => {
    tone(220, 0.35, 'sawtooth', 0.2, 200)
    tone(277, 0.35, 'sawtooth', 0.12, 250)
  },
  drumroll: (dur = 1.5) => {
    for (let t = 0; t < dur; t += 0.05) hiss(0.06, 1800, 1400, 0.18 + (t / dur) * 0.2, t, 0.7)
  },
  crash: () => hiss(1.2, 6000, 3000, 0.45, 0, 0.4),
  curtain: () => hiss(1.1, 200, 900, 0.35, 0, 0.5),
  star: (n: number) => tone(600 + n * 150, 0.15, 'triangle', 0.3, 900 + n * 200),
  surprise: () => {
    tone(300, 0.18, 'square', 0.15, 900)
    tone(900, 0.2, 'square', 0.12, 1800, 0.12)
  },
}
