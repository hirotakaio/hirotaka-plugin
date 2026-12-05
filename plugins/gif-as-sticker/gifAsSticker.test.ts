import { describe, expect, test } from 'bun:test'
import {
  DEFAULT_SHRINK_PERCENT,
  getStickerMaxSize,
  isGifSource,
  SHRINK_PERCENT_OPTIONS,
  STICKER_MAX_SIZE,
} from './gifAsSticker'

describe('isGifSource', () => {
  test('recognizes a GIF URL', () => {
    expect(isGifSource('https://cdn.example.com/animation.gif')).toBe(true)
  })

  test('recognizes GIF URLs with query strings and fragments', () => {
    expect(isGifSource('https://cdn.example.com/animation.GIF?width=480')).toBe(true)
    expect(isGifSource('https://cdn.example.com/animation.gif#frame')).toBe(true)
  })

  test('recognizes React Native image source objects', () => {
    expect(isGifSource({ uri: 'https://cdn.example.com/animation.gif' })).toBe(true)
  })

  test('does not match non-GIF images or invalid sources', () => {
    expect(isGifSource('https://cdn.example.com/image.png')).toBe(false)
    expect(isGifSource({ uri: 'https://cdn.example.com/image.webp' })).toBe(false)
    expect(isGifSource(null)).toBe(false)
    expect(isGifSource(42)).toBe(false)
  })
})

describe('getStickerMaxSize', () => {
  test('uses 30% of the original size by default', () => {
    expect(DEFAULT_SHRINK_PERCENT).toBe(30)
    expect(getStickerMaxSize(DEFAULT_SHRINK_PERCENT)).toBe(48)
  })

  test('supports each available size preset', () => {
    expect(SHRINK_PERCENT_OPTIONS).toEqual([30, 35, 40, 50])
    expect(getStickerMaxSize(35)).toBe(56)
    expect(getStickerMaxSize(40)).toBe(64)
    expect(getStickerMaxSize(50)).toBe(80)
  })

  test('falls back to the default for invalid values', () => {
    expect(getStickerMaxSize(99)).toBe(48)
  })

  test('uses the original maximum as its baseline', () => {
    expect(STICKER_MAX_SIZE).toBe(160)
  })
})
