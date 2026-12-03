import type { SimState } from './sim'
import type { Rect } from './sprites'

/**
 * Tiny 3x5 pixel font. Only RCTView exists as a native component here, so the
 * status label is drawn from rectangles like the rest of the character.
 */
const FONT: Record<string, readonly string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
}

const GLYPH_W = 3
const GLYPH_H = 5
const GAP = 1
const SPACE_W = 2
const PAD = 1

const TEXT_COLOR = '#FFFFFF'
const BACKING_COLOR = '#000000A6'

export interface Label {
  rects: Rect[]
  /** Total width in grid units, padding included. */
  width: number
  /** Total height in grid units, padding included. */
  height: number
}

/** Draws `text` (A-Z and spaces) as a small dark pill with white pixel text. */
export function buildLabel(text: string): Label {
  const glyphs: { rows: readonly string[]; x: number }[] = []
  let x = 0
  for (const ch of text.toUpperCase()) {
    if (ch === ' ') {
      x += SPACE_W
      continue
    }
    const rows = FONT[ch]
    if (!rows) continue
    glyphs.push({ rows, x })
    x += GLYPH_W + GAP
  }
  const textW = Math.max(0, x - GAP)
  const width = textW + PAD * 2
  const height = GLYPH_H + PAD * 2

  const rects: Rect[] = [{ x: 0, y: 0, w: width, h: height, c: BACKING_COLOR }]
  for (const g of glyphs) {
    for (let row = 0; row < GLYPH_H; row++) {
      const line = g.rows[row]
      let col = 0
      while (col < GLYPH_W) {
        if (line[col] !== '#') {
          col++
          continue
        }
        let run = 1
        while (col + run < GLYPH_W && line[col + run] === '#') run++
        rects.push({
          x: PAD + g.x + col,
          y: PAD + row,
          w: run,
          h: 1,
          c: TEXT_COLOR,
        })
        col += run
      }
    }
  }
  return { rects, width, height }
}

const LABELS: Record<string, string> = {
  walk: 'WALKING',
  explore: 'EXPLORING',
  crawl: 'CRAWLING',
  sleep: 'NAPPING',
  read: 'READING',
  think: 'THINKING',
  jump: 'JUMPING',
  wave: 'SAYING HI',
  dance: 'DANCING',
  type: 'TYPING',
  stretch: 'STRETCHING',
  dizzy: 'DIZZY',
  magic: 'CASTING',
  music: 'JAMMING',
  detect: 'SNOOPING',
  chill: 'CHILLING',
}

/** A short, upper-case description of what the character is doing right now. */
export function statusText(s: SimState, onFloor: boolean): string {
  if (s.mode === 'drag') return 'HELP'
  if (s.mode === 'air') return s.chute ? 'FLOATING' : 'FALLING'
  if (!onFloor) return 'CLIMBING'
  return LABELS[s.behavior as string] ?? 'IDLE'
}
