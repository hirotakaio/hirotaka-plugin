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
  | 'magic'
  | 'music'
  | 'detect'
  | 'chill'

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

/** Deerstalker hat worn while investigating. */
const DETECTIVE_PARTS: Part[] = [
  [3, -4, 2, 1, '#2B2B2B'],
  [7, -4, 2, 1, '#2B2B2B'],
  [3, -3, 6, 1, '#6B5B4B'],
  [2, -2, 8, 1, '#6B5B4B'],
  [5, -2, 2, 1, '#4A3F35'],
  [1, -1, 10, 1, '#2B2B2B'],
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
      case 'magic':
        armR = 0
        break
      case 'music':
        armL = 3
        armR = 3
        break
      case 'detect':
        armR = 1
        break
      case 'chill':
        armL = 2
        armR = 3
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
    } else if (pose === 'magic' || pose === 'detect') {
      // one eye open, one winking
      out.push(r(3, by + 2, 1, 2, EYE), r(8, by + 3, 1, 1, EYE))
    } else if (pose === 'music') {
      out.push(r(3, by + 3, 2, 1, EYE), r(7, by + 3, 2, 1, EYE))
    } else if (pose === 'chill') {
      // happy closed eyes
      for (const ex of [3, 7]) {
        out.push(
          r(ex, by + 3, 1, 1, EYE),
          r(ex + 1, by + 2, 1, 1, EYE),
          r(ex + 2, by + 3, 1, 1, EYE),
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
    if (pose === 'magic') {
      // wand in the raised hand, with a twinkling tip
      out.push(r(11, by - 3, 1, 3, '#5C3D2E'))
      if (frame % 2 === 0) {
        out.push(r(11, by - 5, 1, 3, '#FFD43B'), r(10, by - 4, 3, 1, '#FFD43B'))
      } else {
        out.push(r(11, by - 4, 1, 1, '#FFF3BF'))
      }
    }
    if (pose === 'detect') {
      // magnifying glass that scans up and down
      const ly = by + 2 + (Math.floor(frame / 4) % 2)
      out.push(
        r(8, ly, 2, 1, '#2D2D2D'),
        r(8, ly + 3, 2, 1, '#2D2D2D'),
        r(7, ly + 1, 1, 2, '#2D2D2D'),
        r(10, ly + 1, 1, 2, '#2D2D2D'),
        r(8, ly + 1, 2, 2, '#DEE2E6'),
        r(8, ly + 1, 1, 1, '#FFFFFF'),
        r(10, ly + 4, 1, 1, '#2D2D2D'),
      )
    }
    if (pose === 'chill') {
      // coffee cup with steam, laptop on the other side
      out.push(r(0, by + 2, 4, 4, '#F5E6C8'), r(0, by + 2, 4, 1, '#3B2418'))
      for (let i = 0; i < 2; i++) {
        out.push(r(1 + i * 2, by + 1 - ((Math.floor(frame / 2) + i * 2) % 4), 1, 1, '#F5E6C8'))
      }
      out.push(
        r(8, by + 2, 4, 3, '#2B2B2B'),
        r(9, by + 3, 1, 1, frame % 6 < 3 ? '#E9ECEF' : '#868E96'),
        r(7, by + 5, 5, 1, '#111111'),
      )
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
    const parts =
      pose === 'detect'
        ? DETECTIVE_PARTS
        : (ACCESSORY_PARTS[pose === 'music' ? 3 : accessory] ?? [])
    for (const [x, y, w, h, c] of parts) {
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

const NOTE = [' ##', ' # ', ' # ', '## ']

/** Music notes drifting up (listening to music). Origin is above the head. */
export function buildNotes(frame: number): Rect[] {
  const out: Rect[] = []
  for (let k = 0; k < 3; k++) {
    const phase = (Math.floor(frame / 2) + k * 8) % 24
    if (phase > 20) continue
    out.push(
      ...grid(
        NOTE,
        { '#': '#FFD166' },
        k * 5 + Math.round(Math.sin(phase * 0.5) * 1.5),
        -Math.round(phase * 0.4),
      ),
    )
  }
  return out
}

const SPARK_POS: [number, number][] = [
  [-2, 3],
  [13, 2],
  [-1, 10],
  [14, 8],
  [4, -4],
  [10, -3],
  [7, -6],
  [-3, 6],
]

/** Twinkling magic sparkles around the sprite. Origin is the sprite's top-left. */
export function buildSparkles(frame: number, count: number): Rect[] {
  const out: Rect[] = []
  for (let i = 0; i < count; i++) {
    const phase = (frame + i * 3) % 6
    if (phase > 3) continue
    const [x, y] = SPARK_POS[i % SPARK_POS.length]
    const c = i % 2 === 0 ? '#FFD43B' : '#FFF3BF'
    out.push(r(x, y, 1, 1, c))
    if (phase < 2) out.push(r(x - 1, y, 3, 1, c), r(x, y - 1, 1, 3, c))
  }
  return out
}

/** Parachute canopy and lines, drawn around the sprite (arms up). */
const CANOPY: string[] = [9, 13, 17, 19]
  .map((w, i) => {
    const pad = ' '.repeat((19 - w) / 2)
    let row = 'b'.repeat(w)
    if (i === 1) row = 'b'.repeat(4) + 'c'.repeat(5) + 'b'.repeat(4)
    if (i === 2) row = 'b'.repeat(3) + 'c'.repeat(11) + 'b'.repeat(3)
    return pad + row + pad
  })
  .concat(['d'.repeat(19)])

export function buildParachute(): Rect[] {
  const out = grid(CANOPY, { b: '#3B5BDB', c: '#FDE8C8', d: '#1E3A8A' }, -3, -9)
  // lines from the canopy edge and middle down to the shoulders and hands
  const ends: [number, number][] = [
    [-2, 1],
    [3, 3],
    [9, 8],
    [14, 10],
  ]
  for (const [x0, x1] of ends) {
    for (let k = 0; k < 8; k++) {
      out.push(r(Math.round(x0 + ((x1 - x0) * k) / 7), -4 + k, 1, 1, EYE))
    }
  }
  return out
}
