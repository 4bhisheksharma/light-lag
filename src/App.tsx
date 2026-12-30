import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Bar } from './kit/Bar.tsx'
import { eachFrame } from './kit/frame.ts'
import { Help } from './kit/Help.tsx'
import { Icon } from './kit/Icon.tsx'
import { recall, remember } from './kit/memory.ts'
import { Sheet } from './kit/Sheet.tsx'
import { loadMessages, phaseOf, saveMessages, write, type Message, type Phase } from './messages.ts'
import { groups, placeOf, places } from './places.ts'
import { distance, LIGHT, type Target } from './sky.ts'
import * as sound from './sound.ts'
import { Sky } from './Sky.tsx'
import { Stage, type Pulse } from './Stage.tsx'
import { clock, kilometres, moment, seenAs, span, YEAR } from './words.ts'

const title = document.title
let pulseCount = 0

/** The small picture of a place, cut from one image that holds them all. */
function Thumb({ id }: { id: Target }) {
  const at = places.findIndex((place) => place.id === id)
  const style = { backgroundImage: `url(${import.meta.env.BASE_URL}bodies/sheet.webp)`, backgroundPosition: `${((at % 7) / 6) * 100}% ${(Math.floor(at / 7) / 3) * 100}%` }
  return <span className="thumb" style={style} />
}

/** Distance and light time, kept live. The digits change too fast to be worth a React render each time. */
function Distance({ target, now }: { target: Target; now: number }) {
  const far = useRef<HTMLSpanElement>(null)
  useEffect(() => eachFrame(() => {
    const text = kilometres(distance(target, Date.now()))
    if (far.current && far.current.textContent !== text) far.current.textContent = text
  }), [target])
  const drift = distance(target, now + 1000) - distance(target, now)
  const speed = Math.abs(drift) >= 1 ? `${Math.round(Math.abs(drift))} km` : `${Math.round(Math.abs(drift) * 1000)} m`
  const seen = seenAs((distance(target, now) / LIGHT) * 1000, now)
  return (
    <>
      <p className="far">
        <span ref={far} className="digits" />
        {Math.abs(drift) > 0.0005 && `, ${speed} ${drift > 0 ? 'more' : 'less'} every second`}
      </p>
      {seen && <p className="far seen">{seen}</p>}
    </>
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
  /** What was just sent, until it has gone everywhere. */
  const [said, setSaid] = useState('')
  const [clear, setClear] = useState(0)
  const where = useRef<HTMLElement>(null)
  const log = useRef<HTMLOListElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef({ messages, target })

  useEffect(() => {
    latest.current = { messages, target }
  }, [messages, target])
  useEffect(() => sound.startMusic(), [])

  // The picture leaves room for the words, however many lines they take.
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setClear(entry.contentRect.height))
    observer.observe(where.current!)
    return () => observer.disconnect()
  }, [])

  const pulse = useCallback((end: Pulse['end']) => setPulses((list) => [...list.slice(-5), { id: ++pulseCount, end }]), [])

  // Notices the moment a message lands or a reply comes home, even if the tab is in the background.
  useEffect(() => {
    const known = new Map<number, Phase>(latest.current.messages.map((message) => [message.id, phaseOf(message, Date.now())]))
    let second = 0
    const check = () => {
      const time = Date.now()
      let changed = false
      for (const message of latest.current.messages) {
        const phase = phaseOf(message, time)
        const before = known.get(message.id) ?? 'out'
        known.set(message.id, phase)
        if (before === phase) continue
        changed = true
        const place = placeOf(message.to)
        const here = message.to === latest.current.target
        // Close by, it can get there and back between two pictures.
        if (before === 'out' && here) {
          pulse('there')
          if (phase === 'back') sound.landed(place.pitch)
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
  const others = [...new Set(unread.filter((message) => message.to !== target).map((message) => message.to))]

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
    setSaid('')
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
    setSaid(text)
    sound.send(text)
    pulse('here')
  }

  function sendEverywhere() {
    setMessages(saveMessages([...messages, ...places.filter(({ id }) => id !== target).map(({ id }) => write(id, said))]))
    setNow(Date.now())
    setSaid('')
    sound.send(said)
    pulse('here')
    setNews('Sent to everywhere else too.')
  }

  const place = placeOf(target)
  const way = (distance(target, now) / LIGHT) * 1000

  return (
    <div className="page">
      <Sky facing={places.indexOf(place)} />
      <Bar name="Light Lag">
        <button type="button" className="tool" aria-label="Help" title="Help" onClick={() => setSheet('about')}>
          <Icon name="help" />
        </button>
      </Bar>

      <main>
        <Stage target={target} clear={clear} messages={mine} now={now} pulses={pulses} onPulseEnd={(id) => setPulses((list) => list.filter((pulse) => pulse.id !== id))} />

        <section className="where" ref={where}>
          <p>
            <button type="button" className="place" aria-haspopup="dialog" onClick={() => setSheet('places')}>
              {place.name}
              <Icon name="more" />
            </button>{' '}
            is
          </p>
          <p className="lag" style={{ '--letters': span(way).length } as CSSProperties}>
            {span(way)}
          </p>
          <p>away at the speed of light</p>
          <Distance target={target} now={now} />
        </section>

        <section className="talk" aria-label={`Messages to ${place.name}`}>
          {others.length > 0 && (
            <button type="button" className="notice" onClick={() => go(others[0])}>
              {placeOf(others[0]).name}
              {others.length > 1 && ` and ${others.length - 1} more`} replied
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
              {way > 50 * YEAR ? 'Send something. Nobody alive today will see the answer, but it’s good manners to write.' : 'Send something. It travels at the real speed of light, and so does the answer.'}
              {way > 60000 && (
                <>
                  {' '}
                  In a hurry? <button type="button" onClick={() => go('moon')}>The Moon answers in under three seconds.</button>
                </>
              )}
            </p>
          )}
          {said && (
            <button type="button" className="everywhere" onClick={sendEverywhere}>
              Send it to all {places.length} places
            </button>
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
        {groups.map(([title, ids]) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul className="places">
              {ids.map((id) => {
                const flying = messages.filter((message) => message.to === id && phaseOf(message, now) !== 'done')
                const waiting = unread.some((message) => message.to === id)
                const soonest = Math.min(...flying.map((message) => message.sent + message.way * 2 - now))
                return (
                  <li key={id}>
                    <button type="button" aria-current={id === target || undefined} onClick={() => go(id)}>
                      <Thumb id={id} />
                      <span className="name">{placeOf(id).name}</span>
                      <span className="time" data-news={waiting || undefined}>
                        {waiting ? 'New reply' : flying.length ? `Reply in ${clock(soonest)}` : span((distance(id, now) / LIGHT) * 1000)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </Sheet>

      <Help
        open={sheet === 'about'}
        title="How it works"
        onClose={() => setSheet(null)}
        steps={[
          ['Send', 'Pick a place in space and send it a message.'],
          ['Wait', 'Your message travels at the speed of light. The answer takes just as long to come back.'],
          ['Come back later', 'You can close this page. The reply will be here when it’s due.'],
          ['Private', 'Your messages stay in this browser. The replies are made up.'],
        ]}
        more={
          <>
            <p>The distances are real, worked out for this very second from NASA’s orbit data. Only the Space Station and the Webb telescope get a typical distance, because they move about.</p>
            <p>
              Planet maps by{' '}
              <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">
                Solar System Scope
              </a>{' '}
              (
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                CC BY 4.0
              </a>
              ) and NASA, spacecraft by NASA. Nobody has seen Haumea, Makemake, Eris, Proxima b or TRAPPIST-1e up close, so their faces are imagined. So is the one Ceres has here.
            </p>
          </>
        }
      />
    </div>
  )
}
