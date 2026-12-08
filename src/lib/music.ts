// Upbeat wordless background loop for kids - synthesized live, no audio files.
import { audio, noise } from './sound'

const BPM = 122
const STEP = 60 / BPM / 4 // 16th notes
let timer: number | null = null
let nextTime = 0
let step = 0
let ducked = false

// C major friendly progression: C - G - Am - F (and a bouncy variation)
const chords = [
  [48, 52, 55],
  [43, 47, 50],
  [45, 48, 52],
  [41, 45, 48],
  [48, 52, 55],
  [43, 47, 50],
  [41, 45, 48],
  [43, 47, 50],
]
// Melody motifs on a major pentatonic, values are scale offsets per 16th (-1 = rest)
const pent = [0, 2, 4, 7, 9, 12, 14, 16]
const motifs = [
  [4, -1, 3, -1, 4, -1, 5, -1, 4, -1, 2, -1, 3, -1, -1, -1],
  [2, -1, 2, 3, 4, -1, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1],
  [5, -1, 4, -1, 3, -1, 4, 5, 6, -1, 5, -1, 4, -1, -1, -1],
  [3, 3, -1, 4, -1, 3, -1, 2, 1, -1, 2, -1, 0, -1, -1, -1],
]

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

function voice(c: AudioContext, out: AudioNode, t: number, freq: number, dur: number, type: OscillatorType, vol: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function drum(c: AudioContext, out: AudioNode, t: number, kind: 'kick' | 'clap' | 'hat') {
  if (kind === 'kick') {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.setValueAtTime(150, t)
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
    g.gain.setValueAtTime(0.9, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 0.22)
    return
  }
  const src = c.createBufferSource()
  src.buffer = noise(c)
  const f = c.createBiquadFilter()
  f.type = kind === 'hat' ? 'highpass' : 'bandpass'
  f.frequency.value = kind === 'hat' ? 7000 : 1500
  const g = c.createGain()
  const len = kind === 'hat' ? 0.04 : 0.14
  g.gain.setValueAtTime(kind === 'hat' ? 0.25 : 0.5, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random() * 0.5)
  src.stop(t + len + 0.02)
}

function schedule() {
  const { ctx: c, music } = audio()
  while (nextTime < c.currentTime + 0.15) {
    const s = step % 16
    const bar = Math.floor(step / 16) % chords.length
    const chord = chords[bar]
    const t = nextTime
    if (s % 4 === 0) drum(c, music, t, 'kick')
    if (s === 4 || s === 12) drum(c, music, t, 'clap')
    if (s % 2 === 1) drum(c, music, t, 'hat')
    // bouncy bass: root on beats, octave on offbeats
    if (s % 4 === 0) voice(c, music, t, mtof(chord[0] - 12), STEP * 2.5, 'triangle', 0.55)
    if (s % 4 === 2) voice(c, music, t, mtof(chord[0]), STEP * 1.5, 'triangle', 0.35)
    // chord stabs on the offbeat
    if (s % 4 === 2) chord.forEach((n) => voice(c, music, t, mtof(n + 12), STEP * 1.2, 'square', 0.035))
    // melody
    const motif = motifs[(Math.floor(step / 16) + (Math.floor(step / 128) % 2)) % motifs.length]
    const deg = motif[s]
    if (deg >= 0 && bar % 2 === 0 || (deg >= 0 && s < 8)) {
      voice(c, music, t, mtof(60 + 12 + pent[deg]), STEP * 1.8, 'square', 0.06)
      voice(c, music, t, mtof(60 + 24 + pent[deg]), STEP * 1.2, 'sine', 0.05)
    }
    nextTime += STEP
    step++
  }
}

export function startMusic() {
  if (timer !== null) return
  const { ctx: c } = audio()
  nextTime = c.currentTime + 0.1
  timer = window.setInterval(schedule, 40)
}

export function stopMusic() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

export function duck(on: boolean) {
  if (ducked === on) return
  ducked = on
  const { ctx: c, music } = audio()
  music.gain.setTargetAtTime(on ? 0.06 : 0.16, c.currentTime, 0.3)
}

export const musicPlaying = () => timer !== null
