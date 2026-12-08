/**
 * Phone remote - projector side.
 *
 * The projector registers on the free PeerJS signaling service under a random id and shows a QR code
 * for `<site>#remote=<id>`. The host's phone opens that page and talks to the projector over a direct
 * WebRTC data channel (same Wi-Fi). Only button presses and the on-screen button labels travel;
 * names never leave the browser except a family code the host sends on purpose.
 * Without internet this simply stays offline and the projector's own remote keeps working.
 */
import type { DataConnection, Peer as PeerT, PeerOptions } from 'peerjs'
import { useSyncExternalStore } from 'react'
import { applySetupCode } from './hashSetup'
import { getState } from './store'
import { gameInfo } from './plan'

export type RemoteKey = 'enter' | 'left' | 'right' | 'up' | 'down' | 'back' | 'mute' | 'music'
export type PhoneMsg = { t: 'hello' } | { t: 'key'; k: RemoteKey } | { t: 'click'; i: number } | { t: 'code'; code: string }
export type ScreenButton = { i: number; label: string }
export type HostMsg = { t: 'state'; title: string; buttons: ScreenButton[]; menu: boolean; muted: boolean; music: boolean } | { t: 'code'; ok: boolean }

const ID_KEY = 'hfs-remote-id'
const keyOf: Record<RemoteKey, string> = { enter: 'Enter', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', back: 'Escape', mute: 'm', music: 'n' }

/** Signaling server: the free PeerJS cloud, or `?peer=host:port` for local testing. */
export function peerOptions(): PeerOptions {
  const o = new URLSearchParams(location.search).get('peer')
  if (!o) return { debug: 0 }
  const [host, port] = o.split(':')
  return { host, port: Number(port || 9000), path: '/', secure: false, debug: 0 }
}

type Status = { state: 'off' | 'connecting' | 'ready' | 'error'; id: string; phones: number }
let status: Status = { state: 'off', id: '', phones: 0 }
const subs = new Set<() => void>()
const setStatus = (p: Partial<Status>) => {
  status = { ...status, ...p }
  subs.forEach((f) => f())
}
export const useRemoteStatus = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => status,
  )

export const remoteUrl = (id: string) => `${location.origin}${location.pathname}${location.search}#remote=${id}`

let menuOpen = false
export const setMenuOpen = (v: boolean) => {
  menuOpen = v
  queueSend()
}

const conns = new Set<DataConnection>()
let peer: PeerT | null = null

function newId() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789'
  let s = 'hfs-'
  for (let i = 0; i < 10; i++) s += a[Math.floor(Math.random() * a.length)]
  return s
}

/** Visible buttons on the stage (not the corner icons), as the phone shows them. */
function stageButtons(): HTMLButtonElement[] {
  const stage = document.getElementById('stage')
  if (!stage) return []
  return [...stage.querySelectorAll('button')].filter((b) => !b.title && !b.disabled && b.getClientRects().length > 0) as HTMLButtonElement[]
}
function labelOf(b: HTMLElement) {
  const parts: string[] = []
  const walk = (n: Node) => {
    if (n instanceof HTMLElement && n.dataset.hint !== undefined) return
    if (n.nodeType === Node.TEXT_NODE) {
      const t = n.textContent?.trim()
      if (t) parts.push(t)
    }
    n.childNodes.forEach(walk)
  }
  walk(b)
  return parts.join(' ').replace(/\s+/g, ' ').slice(0, 70)
}

function screenTitle() {
  const s = getState()
  const sc = s.screen
  if (sc.name === 'game') return `${gameInfo(sc.game).icon} ${gameInfo(sc.game).name}`
  if (sc.name === 'autoIntro') return '🗺️ מסלול אוטומטי'
  return { home: '🏠 מסך הבית', settings: '⚙️ הגדרות', finale: '🏆 טקס הסיום', help: '🤔 הסבר' }[sc.name] ?? ''
}

let lastSent = ''
let timer = 0
function queueSend() {
  if (!conns.size) return
  clearTimeout(timer)
  timer = window.setTimeout(sendState, 200)
}
function sendState(force = false) {
  const s = getState()
  const msg: HostMsg = {
    t: 'state',
    title: screenTitle(),
    buttons: stageButtons().map((b, i) => ({ i, label: labelOf(b) })),
    menu: menuOpen,
    muted: s.muted,
    music: s.music,
  }
  const json = JSON.stringify(msg)
  if (!force && json === lastSent) return
  lastSent = json
  conns.forEach((c) => c.open && c.send(msg))
}

function onPhone(msg: PhoneMsg, conn: DataConnection) {
  if (msg.t === 'hello') sendState(true)
  else if (msg.t === 'key') window.dispatchEvent(new KeyboardEvent('keydown', { key: keyOf[msg.k] }))
  else if (msg.t === 'click') stageButtons()[msg.i]?.click()
  else if (msg.t === 'code') {
    const ok = applySetupCode(msg.code)
    conn.send({ t: 'code', ok } satisfies HostMsg)
  }
  queueSend()
}

export async function startRemoteHost() {
  if (peer || location.hash.startsWith('#remote=')) return
  setStatus({ state: 'connecting' })
  const { Peer } = await import('peerjs')
  let id = localStorage.getItem(ID_KEY) || newId()
  const open = () => {
    const p = new Peer(id, peerOptions())
    peer = p
    p.on('open', () => {
      localStorage.setItem(ID_KEY, id)
      setStatus({ state: 'ready', id })
    })
    p.on('connection', (c) => {
      c.on('open', () => {
        conns.add(c)
        setStatus({ phones: conns.size })
        sendState(true)
      })
      c.on('data', (d) => onPhone(d as PhoneMsg, c))
      c.on('close', () => {
        conns.delete(c)
        setStatus({ phones: conns.size })
      })
    })
    p.on('disconnected', () => setTimeout(() => !p.destroyed && p.reconnect(), 3000))
    p.on('error', (e: { type?: string }) => {
      if (e.type === 'unavailable-id') {
        // someone else holds this id: take a new one (the QR changes)
        p.destroy()
        id = newId()
        open()
      } else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' || e.type === 'socket-closed') {
        setStatus({ state: 'error' })
        p.destroy()
        peer = null
        setTimeout(() => startRemoteHost(), 15000)
      }
    })
  }
  open()

  // keep the phone's list of on-screen buttons fresh
  const stage = document.getElementById('stage')
  if (stage && !observing) {
    observing = true
    new MutationObserver(queueSend).observe(stage, { childList: true, subtree: true, characterData: true })
  }
}
let observing = false
