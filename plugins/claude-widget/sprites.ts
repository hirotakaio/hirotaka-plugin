export type Pose =
  | 'stand'
  | 'walk'
  | 'climb'
  | 'crawl'
  | 'sleep'
  | 'read'
  | 'jump'
  | 'wave'
  | 'dance'
  | 'think'
  | 'type'
  | 'stretch'
  | 'dizzy'
  | 'flail'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
  c: string
}

/** The sprite lives in a 12 x 12 grid of units. */
export const SPRITE_SIZE = 12

const EYE = '#1B1B1B'

const r = (x: number, y: number, w: number, h: number, c: string): Rect => ({
  x,
  y,
  w,
  h,
  c,
})

/** Darkens a #RRGGBB color. factor 1 = unchanged, 0 = black. */
export function shade(hex: string, factor: number): string {
  const n = parseInt(hex.slice(1), 16)
  const ch = (shift: number) =>
    Math.max(0, Math.min(255, Math.round(((n >> shift) & 255) * factor)))
  const out = (ch(16) << 16) | (ch(8) << 8) | ch(0)
  return `#${out.toString(16).padStart(6, '0')}`
}

type Part = [x: number, y: number, w: number, h: number, color: string]

/**
 * Head accessories, in the same order as ACCESSORIES in config.ts.
 * y is relative to the top of the body; 'B' = body color.
 */
const ACCESSORY_PARTS: Part[][] = [
  [],
  // Beanie
  [
    [2, -1, 8, 1, '#3B5BDB'],
    [3, -2, 6, 1, '#3B5BDB'],
    [5, -3, 2, 1, '#F1F3F5'],
  ],
  // Crown
  [
    [3, -1, 6, 1, '#F5C542'],
    [3, -2, 1, 1, '#F5C542'],
    [5, -2, 2, 1, '#F5C542'],
    [8, -2, 1, 1, '#F5C542'],
    [5, -1, 2, 1, '#E03131'],
  ],
  // Headphones
  [
    [2, -1, 8, 1, '#343A40'],
    [2, 0, 1, 1, '#343A40'],
    [9, 0, 1, 1, '#343A40'],
    [1, 1, 2, 3, '#495057'],
    [9, 1, 2, 3, '#495057'],
  ],
  // Glasses
  [
    [2, 1, 4, 1, '#212529'],
    [6, 1, 4, 1, '#212529'],
    [2, 4, 4, 1, '#212529'],
    [6, 4, 4, 1, '#212529'],
    [2, 2, 1, 2, '#212529'],
    [5, 2, 1, 2, '#212529'],
    [6, 2, 1, 2, '#212529'],
    [9, 2, 1, 2, '#212529'],
  ],
  // Bow
  [
    [6, -1, 3, 2, '#F06595'],
    [7, -1, 1, 2, '#C2255C'],
  ],
  // Sprout
  [
    [5, -1, 1, 1, '#2F9E44'],
    [5, -2, 1, 1, '#2F9E44'],
    [3, -3, 2, 1, '#51CF66'],
    [4, -2, 1, 1, '#51CF66'],
    [6, -3, 2, 1, '#51CF66'],
    [6, -2, 1, 1, '#51CF66'],
  ],
  // Antenna
  [
    [6, -2, 1, 2, '#868E96'],
    [5, -4, 3, 2, '#FA5252'],
  ],
  // Party hat
  [
    [3, -1, 6, 1, '#FFD43B'],
    [4, -2, 4, 1, '#FA5252'],
    [5, -3, 2, 1, '#FFD43B'],
    [5, -4, 2, 1, '#4DABF7'],
  ],
  // Cat ears
  [
    [2, -1, 2, 1, 'B'],
    [2, -2, 1, 1, 'B'],
    [8, -1, 2, 1, 'B'],
    [9, -2, 1, 1, 'B'],
  ],
  // Halo
  [
    [4, -4, 4, 1, '#FFE066'],
    [3, -3, 1, 1, '#FFE066'],
    [8, -3, 1, 1, '#FFE066'],
    [4, -2, 4, 1, '#FFE066'],
  ],
  // Bunny ears
  [
    [2, -4, 2, 4, 'B'],
    [8, -4, 2, 4, 'B'],
    [3, -3, 1, 2, '#FFC9D6'],
    [8, -3, 1, 2, '#FFC9D6'],
  ],
  // Wizard hat
  [
    [1, -1, 10, 1, '#5F3DC4'],
    [3, -2, 6, 1, '#5F3DC4'],
    [4, -3, 4, 1, '#5F3DC4'],
    [5, -4, 2, 1, '#5F3DC4'],
    [5, -2, 1, 1, '#FFE066'],
  ],
  // Sunglasses
  [
    [2, 2, 4, 2, '#111827'],
    [6, 2, 4, 2, '#111827'],
    [3, 2, 1, 1, '#4B5563'],
    [7, 2, 1, 1, '#4B5563'],
  ],
]

/** Builds one frame of the character. Colors are final hex strings. */
export function buildSprite(
  pose: Pose,
  frame: number,
  color: string,
  accessory: number,
  airborne = false,
): Rect[] {
  const B = color
  const D = shade(color, 0.82)
  const out: Rect[] = []
  const low = pose === 'crawl' || pose === 'sleep' || pose === 'read'
  const by = low ? 8 : 4

  if (!low) {
    let armL = 2
    let armR = 2
    let blink = pose === 'stand' && frame % 22 === 0
    let lifts = [false, false, false, false]
    const alt = [0, 1, 2, 3].map(i => (i + frame) % 2 === 0)
    switch (pose) {
      case 'walk':
        armL = 2 + (frame % 2)
        armR = 3 - (frame % 2)
        lifts = alt
        break
      case 'climb':
        armL = frame % 2 ? 0 : 1
        armR = frame % 2 ? 1 : 0
        lifts = alt
        break
      case 'wave':
        armR = frame % 4 < 2 ? 0 : 1
        break
      case 'dance':
        armL = frame % 2 ? 0 : 3
        armR = frame % 2 ? 3 : 0
        lifts = alt
        break
      case 'jump':
        armL = 0
        armR = 0
        lifts = [airborne, airborne, airborne, airborne]
        break
      case 'think':
        blink = frame % 30 === 0
        break
      case 'type':
        armL = 3 + (frame % 2)
        armR = 4 - (frame % 2)
        blink = true
        break
      case 'stretch':
        armL = 0
        armR = 0
        blink = true
        break
      case 'dizzy':
        armL = frame % 2 ? 1 : 3
        armR = frame % 2 ? 3 : 1
        break
      case 'flail':
        armL = frame % 2 ? 0 : 3
        armR = frame % 2 ? 3 : 0
        lifts = [true, true, true, true]
        break
    }
    out.push(r(2, by, 8, 6, B))
    out.push(r(0, by + armL, 2, 2, B))
    out.push(r(10, by + armR, 2, 2, B))
    if (pose === 'dizzy') {
      for (const ex of [3, 7]) {
        out.push(
          r(ex, by + 2, 1, 1, EYE),
          r(ex + 2, by + 2, 1, 1, EYE),
          r(ex + 1, by + 3, 1, 1, EYE),
          r(ex, by + 4, 1, 1, EYE),
          r(ex + 2, by + 4, 1, 1, EYE),
        )
      }
    } else if (blink) {
      out.push(r(3, by + 3, 1, 1, EYE), r(8, by + 3, 1, 1, EYE))
    } else {
      out.push(r(3, by + 2, 1, 2, EYE), r(8, by + 2, 1, 2, EYE))
    }
    ;[2, 4, 7, 9].forEach((x, i) => {
      out.push(lifts[i] ? r(x, by + 6, 1, 1, D) : r(x, by + 6, 1, 2, D))
    })
    if (pose === 'type') {
      out.push(r(0, by + 6, 12, 1, '#495057'))
      for (let i = 0; i < 5; i++) {
        if ((i + frame) % 2 === 0) out.push(r(1 + i * 2, by + 6, 1, 1, '#CED4DA'))
      }
    }
  } else {
    const breath = pose === 'sleep' && frame % 12 >= 6 ? 1 : 0
    out.push(r(1, by + breath, 10, 3 - breath, B))
    if (pose === 'crawl') {
      out.push(r(3, 9, 1, 1, EYE), r(8, 9, 1, 1, EYE))
    } else {
      out.push(r(3, 9, 2, 1, EYE), r(7, 9, 2, 1, EYE))
    }
    out.push(r(0, 10, 1, 1, B), r(11, 10, 1, 1, B))
    ;[1, 3, 8, 10].forEach((x, i) => {
      if (pose === 'crawl' && (i + frame) % 2 === 0) return
      out.push(r(x, 11, 1, 1, D))
    })
    if (pose === 'read') {
      out.push(r(1, 6, 5, 2, '#F5E6C8'), r(6, 6, 5, 2, '#FFF6E0'))
      if (frame % 16 < 3) out.push(r(6, 5, 5, 1, '#FFF6E0'))
      out.push(r(5, 6, 1, 2, '#B7791F'), r(0, 8, 12, 1, '#B7791F'))
    }
  }

  if (pose !== 'read') {
    for (const [x, y, w, h, c] of ACCESSORY_PARTS[accessory] ?? []) {
      if (low && y >= 0) continue
      out.push(r(x, by + y, w, h, c === 'B' ? B : c))
    }
  }
  return out
}

/** Turns a text grid into merged horizontal rectangles. */
function grid(
  rows: string[],
  colors: Record<string, string>,
  ox: number,
  oy: number,
): Rect[] {
  const out: Rect[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      if (ch === ' ' || !colors[ch]) {
        x++
        continue
      }
      let end = x
      while (end + 1 < row.length && row[end + 1] === ch) end++
      out.push(r(ox + x, oy + y, end - x + 1, 1, colors[ch]))
      x = end + 1
    }
  })
  return out
}

const BUBBLE = [
  '  #####  ',
  ' #fffff# ',
  '#fffffff#',
  '#fffffff#',
  ' #fffff# ',
  '  #####  ',
]

const BUBBLE_DOTS: [number, number, number][][] = [
  [[2, 1, 1], [5, 2, 2], [3, 4, 1]],
  [[5, 1, 1], [2, 2, 2], [6, 4, 1]],
  [[3, 2, 1], [6, 1, 1], [4, 4, 2]],
]

/** Thought bubble with moving dots. Origin is the bubble's top-left. */
export function buildBubble(frame: number, dot: string): Rect[] {
  const out = grid(BUBBLE, { '#': EYE, f: '#FFFFFF' }, 0, 0)
  for (const [x, y, w] of BUBBLE_DOTS[Math.floor(frame / 4) % 3]) {
    out.push(r(x, y, w, 1, dot))
  }
  out.push(r(2, 7, 2, 2, EYE), r(1, 10, 1, 1, EYE))
  return out
}

const Z = ['####', '  # ', ' #  ', '####']

/** Three rising "Z" letters. Origin is where they start. */
export function buildZ(frame: number): Rect[] {
  const out: Rect[] = []
  for (let k = 0; k < 3; k++) {
    const phase = (Math.floor(frame / 2) + k * 8) % 24
    if (phase > 20) continue
    out.push(
      ...grid(
        Z,
        { '#': '#868E96' },
        Math.round(phase * 0.3),
        -Math.round(phase * 0.45),
      ),
    )
  }
  return out
}

const STAR_POS: [number, number][] = [
  [1, 2],
  [3, 0],
  [6, 0],
  [9, 0],
  [11, 2],
  [6, 3],
]

/** Three yellow stars circling the head (dizzy). Origin is above the head. */
export function buildStars(frame: number): Rect[] {
  const out: Rect[] = []
  for (let k = 0; k < 3; k++) {
    const [x, y] = STAR_POS[(Math.floor(frame / 2) + k * 2) % STAR_POS.length]
    out.push(r(x, y, 2, 2, '#FFD43B'))
  }
  return out
}

/** 3x5 pixel font. Rows are separated by '/', '1' = filled. */
const FONT: Record<string, string> = {
  A: '010/101/111/101/101',
  B: '110/101/110/101/110',
  C: '011/100/100/100/011',
  D: '110/101/101/101/110',
  E: '111/100/110/100/111',
  F: '111/100/110/100/100',
  G: '011/100/101/101/011',
  H: '101/101/111/101/101',
  I: '111/010/010/010/111',
  J: '001/001/001/101/010',
  K: '101/101/110/101/101',
  L: '100/100/100/100/111',
  M: '101/111/111/101/101',
  N: '110/101/101/101/101',
  O: '010/101/101/101/010',
  P: '110/101/110/100/100',
  Q: '010/101/101/110/011',
  R: '110/101/110/101/101',
  S: '011/100/010/001/110',
  T: '111/010/010/010/010',
  U: '101/101/101/101/111',
  V: '101/101/101/101/010',
  W: '101/101/111/111/101',
  X: '101/101/010/101/101',
  Y: '101/101/010/010/010',
  Z: '111/001/010/100/111',
  '!': '1/1/1/0/1',
  '?': '110/001/010/000/010',
  '.': '0/0/0/0/1',
  '-': '000/000/111/000/000',
  ' ': '000/000/000/000/000',
}

const glyph = (ch: string) => (FONT[ch] ?? (FONT[' '] as string)).split('/')

function textWidth(text: string): number {
  let w = 0
  for (const ch of text) w += glyph(ch)[0].length + 1
  return Math.max(0, w - 1)
}

function drawText(
  text: string,
  color: string,
  ox: number,
  oy: number,
  out: Rect[],
) {
  let cx = ox
  for (const ch of text) {
    const rows = glyph(ch)
    rows.forEach((row, y) => {
      let x = 0
      while (x < row.length) {
        if (row[x] !== '1') {
          x++
          continue
        }
        let end = x
        while (end + 1 < row.length && row[end + 1] === '1') end++
        out.push(r(cx + x, oy + y, end - x + 1, 1, color))
        x = end + 1
      }
    })
    cx += rows[0].length + 1
  }
}

export interface Badge {
  rects: Rect[]
  /** Size in text units. */
  w: number
  h: number
}

const badgeCache = new Map<string, Badge>()

/**
 * A small Discord-style status pill: colored dot + label (+ animated dots).
 * dots = -1 shows none; 0..3 reserves room for three and shows that many.
 */
export function buildStatus(
  label: string,
  dots: number,
  accent: string,
  dotColor: string,
): Badge {
  const key = `${label}|${dots}|${accent}|${dotColor}`
  const cached = badgeCache.get(key)
  if (cached) return cached

  const textW = textWidth(label)
  const dotsW = dots >= 0 ? 6 : 0
  const W = 11 + textW + dotsW
  const H = 11
  const out: Rect[] = [
    r(1, 1, W - 2, H - 2, '#1E1F22'),
    r(1, 0, W - 2, 1, accent),
    r(1, H - 1, W - 2, 1, accent),
    r(0, 1, 1, H - 2, accent),
    r(W - 1, 1, 1, H - 2, accent),
    r(4, 4, 1, 3, dotColor),
    r(3, 5, 3, 1, dotColor),
  ]
  drawText(label, '#F2F3F5', 8, 3, out)
  for (let k = 0; k < dots && k < 3; k++) {
    out.push(r(8 + textW + 1 + k * 2, 7, 1, 1, '#F2F3F5'))
  }
  const badge: Badge = { rects: out, w: W, h: H }
  if (badgeCache.size > 80) badgeCache.clear()
  badgeCache.set(key, badge)
  return badge
}
