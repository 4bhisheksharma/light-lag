/** The nought in 404. */
export function Zero() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <path d="M-26 128A130 34 -18 0 1 226 72" fill="none" stroke="#ffe14d" strokeWidth="9" strokeLinecap="round" opacity="0.55" />
      <circle cx="100" cy="100" r="84" fill="#8fa2ff" />
      <clipPath id="ball">
        <circle cx="100" cy="100" r="84" />
      </clipPath>
      <g clipPath="url(#ball)" transform="rotate(-14 100 100)">
        <path d="M0 52h200v16H0zM0 92h200v28H0zM0 142h200v10H0z" fill="#5c6de0" />
        <circle cx="62" cy="106" r="10" fill="#c6d0ff" />
        <path d="M118 0h120v200H118q48-100 0-200Z" fill="#101a6b" opacity="0.32" />
      </g>
      <path d="M-26 128A130 34 -18 0 0 226 72" fill="none" stroke="#ffe14d" strokeWidth="9" strokeLinecap="round" />
      <circle className="beam" cx="0" cy="0" r="9" fill="#fff" />
    </svg>
  )
}

/** What lies behind it. */
export function Scene() {
  return (
    <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" style={{ height: '100%' }}>
      <path d="M71 43h.1M454 240h.1M1220 634h.1M163 31h.1M546 228h.1M1312 622h.1M255 19h.1M638 216h.1M1021 413h.1M1404 610h.1M347 7h.1M730 204h.1M1113 401h.1M56 598h.1M822 192h.1M1205 389h.1M148 586h.1M914 180h.1M1297 377h.1M240 574h.1M1006 168h.1M1389 365h.1M332 562h.1M1098 156h.1M41 353h.1M1190 144h.1M133 341h.1M1282 132h.1M225 329h.1M1374 120h.1M317 317h.1M1083 711h.1M26 108h.1M409 305h.1M1175 699h.1M118 96h.1M501 293h.1M1267 687h.1M210 84h.1M593 281h.1M1359 675h.1M302 72h.1M685 269h.1M1068 466h.1" stroke="#c6d0ff" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <path d="M211 97h.1M1253 711h.1M334 218h.1M1376 32h.1M457 339h.1M59 153h.1M1101 767h.1M182 274h.1M1224 88h.1M305 395h.1" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}
