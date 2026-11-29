import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { tsundereify } from './tsundereify'

function seededRandom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 0x100000000
  }
}

const quietStyle = {
  stutter: false,
  openings: false,
  asides: false,
  endings: false,
  reactions: false,
}

describe('tsundereify', () => {
  it('keeps markdown block markers at the start of the first line', () => {
    for (const marker of ['>', '>>>', '# ', '## ', '### ', '-# ', '- ', '* ', '1. ']) {
      const result = tsundereify(
        `${marker}hello there`,
        seededRandom(1),
        { stutter: false, asides: false, endings: false, reactions: false },
      )
      assert.ok(result.startsWith(marker))
      assert.notEqual(result.slice(marker.length), 'hello there')
    }
  })

  it('leaves text unchanged when all style toggles are off', () => {
    assert.equal(tsundereify('Please!', seededRandom(2), quietStyle), 'Please!')
    assert.equal(tsundereify('hello there', seededRandom(3), quietStyle), 'hello there')
  })

  it('only applies please conversion when stuttering is enabled', () => {
    assert.equal(tsundereify('Please', seededRandom(4), {
      ...quietStyle, stutter: true,
    }), 'P-please')
    assert.equal(tsundereify('please', seededRandom(4), quietStyle), 'please')
  })

  it('does not alter protected Discord tokens, code, or links', () => {
    const input = 'Hello <@123> :smile: </name:123456> <t:123456> <t:123456:R> `code` https://x.com'
    const result = tsundereify(input, seededRandom(5), quietStyle)
    for (const token of ['<@123>', ':smile:', '</name:123456>', '<t:123456>', '<t:123456:R>', '`code`', 'https://x.com']) {
      assert.ok(result.includes(token))
    }

    const protectedOnly = '<@123> :smile: </name:123456> <t:123456:R> `code` https://x.com'
    assert.equal(tsundereify(protectedOnly, seededRandom(5)), protectedOnly)
  })

  it('keeps output within 2000 characters and ignores inputs over 1600', () => {
    const input = 'hello '.repeat(260)
    const result = tsundereify(input, seededRandom(6))
    assert.ok(result.length <= 2000)
    const oversized = 'a'.repeat(1601)
    assert.equal(tsundereify(oversized, seededRandom(7)), oversized)
  })

  it('matches short special replies but not longer phrases beginning with a trigger', () => {
    const options = { stutter: false, openings: false, asides: false, endings: false }
    assert.notEqual(tsundereify('hi!', seededRandom(8), options), 'hi!')
    assert.notEqual(tsundereify('yes.', seededRandom(9), options), 'yes.')
    assert.notEqual(tsundereify('Thanks!', seededRandom(10), options), 'Thanks!')
    assert.notEqual(tsundereify('I’m sorry!', seededRandom(11), options), 'I’m sorry!')
    assert.equal(tsundereify('no one knows', seededRandom(12), options), 'no one knows')
    assert.equal(tsundereify('ok so can you...', seededRandom(13), options), 'ok so can you...')
  })
})
