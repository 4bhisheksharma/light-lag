import { useId, type ReactNode } from 'react'
import { land } from './earth.ts'
import type { Target } from './sky.ts'

/** Flat pictures, each on a disc 200 units wide. */

function Disc({ fill, children, behind, front }: { fill: string; children?: ReactNode; behind?: ReactNode; front?: ReactNode }) {
  const id = useId()
  return (
    <>
      {behind}
      <clipPath id={id}>
        <circle cx="100" cy="100" r="100" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="200" fill={fill} />
        {children}
        {/* The side away from the Sun. */}
        <path d="M210 -20V220H40C150 190 190 90 122 -20Z" fill="#0b1470" opacity="0.2" />
      </g>
      {front}
    </>
  )
}

const pictures: Record<Target, ReactNode> = {
  moon: (
    <Disc fill="#f4f1e6">
      <g fill="#cbcad0">
        <path d="M44 52c14-20 44-24 58-10s4 30-12 34-14 16-30 18-32-20-16-42Z" />
        <path d="M112 62c18-10 42 0 42 18s-22 18-34 12-24-22-8-30Z" />
        <path d="M34 104c12-6 26 2 30 16s-2 32-14 30-30-38-16-46Z" />
        <path d="M96 118c10-6 22 0 20 12s-20 10-24 2 0-12 4-14Z" />
      </g>
      <g fill="none" stroke="#b3b2bd" strokeWidth="3">
        <circle cx="106" cy="166" r="12" />
        <circle cx="146" cy="136" r="8" />
        <circle cx="70" cy="28" r="6" />
        <circle cx="164" cy="104" r="5" />
        <circle cx="72" cy="172" r="5" />
      </g>
      <path d="M106 166 84 196M106 166l28 26M106 166l34-18M106 166 74 150" stroke="#fff" strokeWidth="2.5" />
    </Disc>
  ),
  mars: (
    <Disc fill="#ff7d4f">
      <path d="M-4 88c30-14 46 8 72 2s34-22 58-16 34 20 80 6v28c-26 16-46 4-66 12s-34 26-56 18-24-24-46-22-28 14-42 6Z" fill="#d8552f" />
      <path d="M58 132c14-8 30 0 34 12s-10 18-24 14-24-18-10-26Z" fill="#d8552f" />
      <path d="M52 -6c10 20 26 24 44 22s36 2 48-20Z" fill="#fff4ea" />
      <path d="M70 206c6-14 20-16 32-14s24 0 28 12Z" fill="#fff4ea" />
      <g fill="none" stroke="#b9441f" strokeWidth="3">
        <circle cx="44" cy="62" r="9" />
        <circle cx="26" cy="128" r="5" />
        <circle cx="146" cy="148" r="7" />
        <circle cx="118" cy="46" r="5" />
      </g>
      <circle cx="44" cy="62" r="3" fill="#b9441f" />
    </Disc>
  ),
  jupiter: (
    <Disc fill="#fbe6c2">
      <path d="M0 22c50 10 150-8 200 4v20c-60 8-140-6-200 2Z" fill="#e5a06c" />
      <path d="M0 64c40-8 80 8 120 2s60-6 80-2v30c-40 10-70-4-110 2S30 96 0 90Z" fill="#c96a41" />
      <path d="M0 76c50-6 130 10 200-2v6c-60 10-150-6-200 2Z" fill="#e9a878" />
      <path d="M0 116c60 8 130-6 200 2v26c-50 8-90-4-130 2s-50 2-70-2Z" fill="#dd8b57" />
      <path d="M0 162c60-6 140 6 200-2v14c-60 6-140-4-200 2Z" fill="#e9b689" />
      <path d="M0 186h200v20H0Z" fill="#c99b7a" />
      <ellipse cx="66" cy="132" rx="27" ry="16" fill="#fbe6c2" />
      <ellipse cx="66" cy="132" rx="20" ry="11" fill="#c23b2a" />
      <g fill="#fff6e4">
        <ellipse cx="112" cy="152" rx="8" ry="4" />
        <ellipse cx="136" cy="154" rx="6" ry="3" />
        <ellipse cx="156" cy="152" rx="7" ry="3.5" />
      </g>
    </Disc>
  ),
  saturn: (
    <g transform="rotate(-16 100 100)">
      <Disc
        fill="#f6d592"
        behind={
          <g fill="none">
            <path d="M-62 100a162 40 0 0 1 324 0" stroke="#fbe9c0" strokeWidth="20" />
            <path d="M-88 100a188 48 0 0 1 376 0" stroke="#d9ab62" strokeWidth="13" />
          </g>
        }
        front={
          <g fill="none">
            <path d="M-62 100a162 40 0 0 0 324 0" stroke="#fbe9c0" strokeWidth="20" />
            <path d="M-88 100a188 48 0 0 0 376 0" stroke="#d9ab62" strokeWidth="13" />
          </g>
        }
      >
        <path d="M0 34c60 10 140 10 200 0v18c-60 10-140 10-200 0Z" fill="#e4b266" />
        <path d="M0 70c60 12 140 12 200 0v12c-60 12-140 12-200 0Z" fill="#fbe9c0" />
        <path d="M0 150c60 14 140 14 200 0v14c-60 14-140 14-200 0Z" fill="#e4b266" />
        <path d="M0 100a100 26 0 0 0 200 0v26a100 26 0 0 1-200 0Z" fill="#a97332" opacity="0.5" />
      </Disc>
    </g>
  ),
  neptune: (
    <Disc fill="#6fc3ff">
      <path d="M0 40c60 14 140 10 200-2v22c-70 14-130 12-200 0Z" fill="#8bd2ff" />
      <path d="M0 122c60 16 140 12 200 0v26c-70 12-130 12-200 0Z" fill="#4fa8f0" />
      <ellipse cx="78" cy="106" rx="24" ry="13" fill="#2f7fd4" transform="rotate(-6 78 106)" />
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M58 88c12-6 26-6 40-2" />
        <path d="M112 72c14 2 26 0 38-4" />
        <path d="M34 146c16 6 30 6 44 4" />
        <path d="M104 164c10 0 18-2 26-4" />
      </g>
    </Disc>
  ),
  pluto: (
    <Disc fill="#e2b48c">
      <path d="M-6 118c26-18 52-8 66 6s14 40-10 44-50-10-56-24Z" fill="#8a4b36" />
      <path d="M150 112c20-12 40-8 56 4v34c-20 6-40 0-52-10s-14-22-4-28Z" fill="#9c5a41" />
      <path d="M112 164C82 146 66 124 74 104c6-16 26-18 38-4 10-16 34-18 42-2 10 20-12 48-42 66Z" fill="#fff3e4" />
      <path d="M20 40c30-24 90-34 140-10-30 18-100 24-140 10Z" fill="#edc9a6" />
      <g fill="none" stroke="#c08c62" strokeWidth="3">
        <circle cx="52" cy="66" r="7" />
        <circle cx="132" cy="58" r="9" />
        <circle cx="168" cy="82" r="5" />
      </g>
    </Disc>
  ),
  voyager: (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Long boom, radio antennas and power supply. */}
      <g stroke="#cfd8ff" strokeWidth="3" fill="none">
        <path d="M112 118 206 196M118 112 210 184" />
        <path d="m130 133 4-13 14 26 5-13 14 26 5-13 14 25" strokeWidth="1.6" />
        <path d="M84 132-14 176M84 132 20 226" strokeWidth="2.4" />
        <path d="M122 88 176 34" strokeWidth="5" />
      </g>
      <path d="m166 26 18 18 18-18-18-18Z" fill="#9aa9f5" />
      <path d="M180 12 198 30M174 18l18 18" stroke="#1c2fd4" strokeWidth="2.5" />
      <path d="m74 120 34-32 26 22-34 34Z" fill="#f2b632" />
      <path d="m100 144 34-34v16l-34 34Z" fill="#c98a16" />
      <path d="m74 120 26 24v16l-26-24Z" fill="#dfa325" />
      <circle cx="104" cy="116" r="12" fill="#ffe58a" stroke="#b97d10" strokeWidth="2" />
      <circle cx="104" cy="116" r="2.5" fill="#b97d10" />
      {/* The dish, pointing home. */}
      <g transform="rotate(-42 62 78)">
        <ellipse cx="62" cy="92" rx="66" ry="25" fill="#b9c4ff" />
        <ellipse cx="62" cy="86" rx="66" ry="25" fill="#fff" />
        <ellipse cx="62" cy="86" rx="42" ry="15" fill="none" stroke="#cfd8ff" strokeWidth="2.5" />
        <path d="M22 80 62 46M102 80 62 46M62 110V46" stroke="#cfd8ff" strokeWidth="2.6" />
        <ellipse cx="62" cy="45" rx="11" ry="5" fill="#fff" stroke="#9aa9f5" strokeWidth="2" />
      </g>
    </g>
  ),
  proxima: (
    <>
      <circle cx="156" cy="40" r="118" fill="#ff5b52" />
      <circle cx="156" cy="40" r="118" fill="none" stroke="#ff8f7a" strokeWidth="9" />
      <g fill="#ff8f7a">
        <path d="M88-8c16-8 34 4 28 16s-40 2-28-16ZM196 76c18-10 34 0 26 14s-42 2-26-14ZM132 96c10-6 24 0 20 10s-28 2-20-10Z" />
      </g>
      <g transform="translate(6 78) scale(0.58)">
        <Disc fill="#5b3fa8">
          <path d="M-4 60c40-20 60 14 100 0s70-10 110 4v30c-50 6-80-14-120-2S20 110-4 96Z" fill="#7d61cf" />
          <path d="M20 136c30-14 60 4 90 0s50 0 80 6v24c-50 8-120 10-170-6Z" fill="#7d61cf" />
          <path d="M150-10c24 30 34 60 30 100s-18 70-44 120h80V-10Z" fill="#ff8f7a" opacity="0.55" />
        </Disc>
      </g>
    </>
  ),
}

export function Globe({ of }: { of: Target }) {
  return (
    <svg viewBox="0 0 200 200" overflow="visible" aria-hidden="true">
      {pictures[of]}
    </svg>
  )
}

export function Earth() {
  return (
    <svg viewBox="0 0 200 200" overflow="visible" aria-hidden="true">
      <circle cx="100" cy="100" r="108" fill="#8fd3ff" opacity="0.35" />
      <Disc fill="#8fd3ff">
        <path d={land} fill="#fff" />
        <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.85">
          <path d="M18 128c14 6 30 6 42 0M96 164c18 6 34 2 46-4M128 128c12 4 22 2 30-2" />
        </g>
      </Disc>
    </svg>
  )
}
