import { recall, remember } from './kit/memory.ts'
import { distance, LIGHT, type Target } from './sky.ts'
import { placeOf, topics, type Topic } from './places.ts'

export interface Message {
  id: number
  to: Target
  text: string
  reply: string
  /** When it was sent, and how long light takes one way. Both in milliseconds. */
  sent: number
  way: number
  /** The visitor has seen the reply. */
  seen: boolean
}

export type Phase = 'out' | 'back' | 'done'

export const phaseOf = ({ sent, way }: Message, now: number): Phase =>
  now < sent + way ? 'out' : now < sent + way * 2 ? 'back' : 'done'

/** How far along the line it is, from 0 at Earth to 1 at the other end, and back again. */
export function along({ sent, way }: Message, now: number) {
  const t = (now - sent) / way
  return t < 1 ? Math.max(0, t) : Math.max(0, 2 - t)
}

const KEEP = 120

export const loadMessages = () => recall<Message[]>('light-lag-messages', [])

/** Keeps every message still travelling, and the most recent of the rest. */
export function saveMessages(messages: Message[]) {
  const now = Date.now()
  const kept = messages.length > KEEP ? messages.filter((message, i) => i >= messages.length - KEEP || phaseOf(message, now) !== 'done') : messages
  remember('light-lag-messages', kept)
  return kept
}

function choose(to: Target, text: string) {
  const { about, replies } = placeOf(to)
  const topic = (Object.keys(topics) as Topic[]).find((name) => topics[name].test(text))
  const said = topic && about[topic]
  const turns = recall<Record<string, number>>('light-lag-turns', {})
  // The same greeting twice in a row moves on to something new.
  if (said && turns[`${to} ${topic}`] !== 1) {
    remember('light-lag-turns', { ...turns, [`${to} ${topic}`]: 1 })
    return said
  }
  const turn = turns[to] ?? 0
  remember('light-lag-turns', { ...turns, [to]: turn + 1 })
  return replies[turn % replies.length]
}

let lastId = 0

export function write(to: Target, text: string): Message {
  const sent = Date.now()
  // Messages sent to everyone leave in the same instant, but each needs its own number.
  lastId = Math.max(lastId + 1, sent)
  return { id: lastId, to, text, reply: choose(to, text), sent, way: (distance(to, sent) / LIGHT) * 1000, seen: false }
}
