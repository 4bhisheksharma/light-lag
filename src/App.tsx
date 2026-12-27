import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Globe } from './Globe.tsx'
import { Bar } from './kit/Bar.tsx'
import { eachFrame } from './kit/frame.ts'
import { Icon } from './kit/Icon.tsx'
import { recall, remember } from './kit/memory.ts'
import { Sheet } from './kit/Sheet.tsx'
import { loadMessages, phaseOf, saveMessages, write, type Message, type Phase } from './messages.ts'
import { placeOf, places } from './places.ts'
import { distance, LIGHT, type Target } from './sky.ts'
import * as sound from './sound.ts'
import { Stage, type Pulse } from './Stage.tsx'
import { clock, kilometres, moment, span } from './words.ts'

const title = document.title
let pulseCount = 0

/** Distance and light time, kept live. The digits change too fast to be worth a React render each time. */
function Distance({ target, now }: { target: Target; now: number }) {
  const far = useRef<HTMLSpanElement>(null)
  useEffect(() => eachFrame(() => {
    const text = kilometres(distance(target, Date.now()))
    if (far.current && far.current.textContent !== text) far.current.textContent = text
  }), [target])
  const drift = distance(target, now + 1000) - distance(target, now)
  const speed = Math.abs(drift) >= 1 ? `${Math.round(Math.abs(drift))} km` : `${Math.round(Math.abs(drift) * 1000)} m`
  return (
    <p className="far">
      <span ref={far} className="digits" />
      {Math.abs(drift) > 0.0005 && `, and ${speed} ${drift > 0 ? 'further' : 'closer'} every second`}
    </p>
  )
}

function Entry({ message, now }: { message: Message; now: number }) {
  const { text, reply, sent, way } = message
  const phase = phaseOf(message, now)
  const there = sent + way
  const home = there + way
  const short = way < 60000
  return (
    <li>
      <p className="said">{text}</p>
      {phase === 'out' && (
        <p className="state">
          {short ? 'On its way' : `Gets there ${moment(there, now)}. ${clock(there - now)} to go`}
        </p>
      )}
      {phase === 'back' && (
        <p className="state">{short ? 'It got there. The reply is coming' : `It got there ${moment(there, now)}. The reply lands in ${clock(home - now)}`}</p>
      )}
      {phase === 'done' && (
        <>
          <p className="reply">{reply}</p>
          <p className="state">
            {placeOf(message.to).from}, {span(way * 2)} later
          </p>
        </>
      )}
    </li>
  )
}

export default function App() {
  const [target, setTarget] = useState<Target>(() => recall('light-lag-place', 'mars'))
  const [messages, setMessages] = useState(loadMessages)
  const [now, setNow] = useState(Date.now)
  const [draft, setDraft] = useState('')
  const [sheet, setSheet] = useState<'places' | 'about' | null>(null)
  const [pulses, setPulses] = useState<Pulse[]>([])
  const [news, setNews] = useState('')
  const log = useRef<HTMLOListElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef({ messages, target })

  useEffect(() => {
    latest.current = { messages, target }
  }, [messages, target])
  useEffect(() => sound.startMusic(), [])

  const pulse = useCallback((end: Pulse['end']) => setPulses((list) => [...list.slice(-5), { id: ++pulseCount, end }]), [])

  // Notices the moment a message lands or a reply comes home, even if the tab is in the background.
  useEffect(() => {
    const known = new Map<number, Phase>()
    let second = 0
    const check = () => {
      const time = Date.now()
      let changed = false
      for (const message of latest.current.messages) {
        const phase = phaseOf(message, time)
        const before = known.get(message.id)
        known.set(message.id, phase)
        if (!before || before === phase) continue
        changed = true
        const place = placeOf(message.to)
        const here = message.to === latest.current.target
        if (phase === 'back' && here) {
          sound.landed(place.pitch)
          pulse('there')
        }
        if (phase === 'done') {
          sound.received(message.reply, place.pitch)
          if (here) pulse('here')
          setNews(`${place.from} says: ${message.reply}`)
        }
      }
      if (changed || Math.floor(time / 1000) !== second) {
        second = Math.floor(time / 1000)
        setNow(time)
      }
    }
    const stop = eachFrame(check)
    const timer = setInterval(check, 1000)
    return () => {
      stop()
      clearInterval(timer)
    }
  }, [pulse])

  const mine = messages.filter((message) => message.to === target)
  const unread = messages.filter((message) => !message.seen && phaseOf(message, now) === 'done')
  const elsewhere = unread.find((message) => message.to !== target)

  // Replies count as read once their place is on screen.
  const fresh = unread.some((message) => message.to === target)
  useEffect(() => {
    if (!fresh) return
    const mark = () => {
      if (document.hidden) return
      setMessages((list) => saveMessages(list.map((message) => (message.to === target && phaseOf(message, Date.now()) === 'done' ? { ...message, seen: true } : message))))
    }
    mark()
    document.addEventListener('visibilitychange', mark)
    return () => document.removeEventListener('visibilitychange', mark)
  }, [fresh, target])

  const next = messages.filter((message) => phaseOf(message, now) !== 'done').map((message) => message.sent + message.way * 2 - now)
  const wait = next.length ? Math.min(...next) : 0
  useEffect(() => {
    document.title = unread.length ? `(${unread.length}) ${placeOf(unread[0].to).name} replied` : wait ? `${clock(wait)} until a reply` : title
  }, [unread, wait])

  const state = mine.map((message) => phaseOf(message, now)).join()
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [state, target])

  function go(id: Target) {
    setTarget(id)
    setPulses([])
    setSheet(null)
    remember('light-lag-place', id)
    sound.choose(placeOf(id).pitch)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) {
      input.current?.focus()
      return
    }
    setMessages(saveMessages([...messages, write(target, text)]))
    setNow(Date.now())
    setDraft('')
    sound.send(text)
    pulse('here')
  }

  const place = placeOf(target)
  const way = (distance(target, now) / LIGHT) * 1000

  return (
    <div className="page">
      <Bar name="Light Lag">
        <button type="button" className="tool" aria-label="About" onClick={() => setSheet('about')}>
          <Icon name="help" />
        </button>
      </Bar>

      <main>
        <Stage target={target} messages={mine} now={now} pulses={pulses} onPulseEnd={(id) => setPulses((list) => list.filter((pulse) => pulse.id !== id))} />

        <section className="where">
          <p>
            <button type="button" className="place" aria-haspopup="dialog" onClick={() => setSheet('places')}>
              {place.name}
              <Icon name="more" />
            </button>{' '}
            is
          </p>
          <p className="lag">{span(way)}</p>
          <p>away at the speed of light</p>
          <Distance target={target} now={now} />
        </section>

        <section className="talk" aria-label={`Messages to ${place.name}`}>
          {elsewhere && (
            <button type="button" className="notice" onClick={() => go(elsewhere.to)}>
              {placeOf(elsewhere.to).name} has replied
            </button>
          )}
          {mine.length ? (
            <ol className="log" ref={log} tabIndex={0} aria-label="Sent and received">
              {mine.map((message) => (
                <Entry key={message.id} message={message} now={now} />
              ))}
            </ol>
          ) : (
            <p className="empty">
              Send something. It travels at the real speed of light, and so does the answer.
              {way > 60000 && (
                <>
                  {' '}
                  In a hurry? <button type="button" onClick={() => go('moon')}>The Moon answers in under three seconds.</button>
                </>
              )}
            </p>
          )}
          <form onSubmit={submit}>
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={90}
              placeholder={`Message ${place.name.replace('The', 'the')}`}
              aria-label={`Message to ${place.name}`}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className="send">
              Send
            </button>
          </form>
        </section>
      </main>

      <p className="hush" aria-live="polite">
        {news}
      </p>

      <Sheet open={sheet === 'places'} title="Where to?" onClose={() => setSheet(null)}>
        <ul className="places">
          {places.map(({ id, name }) => {
            const flying = messages.filter((message) => message.to === id && phaseOf(message, now) !== 'done')
            const waiting = unread.some((message) => message.to === id)
            const soonest = Math.min(...flying.map((message) => message.sent + message.way * 2 - now))
            return (
              <li key={id}>
                <button type="button" aria-current={id === target || undefined} onClick={() => go(id)}>
                  <span className="dot">
                    <Globe of={id} />
                  </span>
                  <span className="name">{name}</span>
                  <span className="time">{waiting ? 'New reply' : flying.length ? `Reply in ${clock(soonest)}` : span((distance(id, now) / LIGHT) * 1000)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>

      <Sheet open={sheet === 'about'} title="Why the wait?" onClose={() => setSheet(null)}>
        <p>Nothing travels faster than light, and radio is a kind of light. So a message to Mars takes minutes to arrive, and the answer takes just as long to come back.</p>
        <p>The distances are real and worked out for this very second, from NASA’s orbit data. You can close this page while you wait. The reply will be here when it’s due.</p>
        <p>The replies are made up. Your messages stay in this browser and are never sent anywhere, least of all to Mars.</p>
      </Sheet>
    </div>
  )
}
