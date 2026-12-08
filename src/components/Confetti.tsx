import { useEffect, useRef } from 'react'

type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; c: string; w: number; h: number; shape: number }
const colors = ['#ffd23f', '#16c7c0', '#ff7a1a', '#8a3dff', '#ff3b5c', '#5fd35a', '#fff']
let fire: (n?: number, x?: number, y?: number) => void = () => {}

export function fireConfetti(n = 180, x = 960, y = 400) {
  fire(n, x, y)
}

export function ConfettiLayer() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let parts: P[] = []
    let raf = 0
    const loop = () => {
      ctx.clearRect(0, 0, 1920, 1080)
      parts = parts.filter((p) => p.y < 1150)
      for (const p of parts) {
        p.vy += 0.35
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.r += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.r)
        ctx.fillStyle = p.c
        if (p.shape === 0) ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)))
        else {
          ctx.beginPath()
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0
    }
    fire = (n = 180, x = 960, y = 400) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2
        const s = 8 + Math.random() * 18
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length], w: 12 + Math.random() * 14, h: 18 + Math.random() * 12, shape: i % 4 === 0 ? 1 : 0 })
      }
      if (!raf) raf = requestAnimationFrame(loop)
    }
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 50 }} />
}
