// TSX, plugins/cat-typing/Cat.tsx, Valenced, React Native
import { before } from '@valenced/patcher'
import { useEffect, useRef, useState } from 'react'
// Namespace import: the build breaks `Animated.View` when `View` is also imported by name.
import * as RN from 'react-native'
import { COATS, DEFAULTS, type Settings } from './state'

const HEAD = [
  '..KK..........KK..',
  '..KIKK......KKIK..',
  '..KFFFKKKKKKFFFK..',
  '..KFFFFFFFFFFFFK..',
  '..KFFEFFFFFFEFFK..',
  '..KFFEFFIIFFEFFK..',
  '..KFFFFFFFFFFFFK..',
  '...KFFFFFFFFFFK...',
]
const KEYBOARD = ['WWWWWWWWWWWWWWWWWW', 'WDWDWDWDWDWDWDWDWW', 'WWWWWWWWWWWWWWWWWW']
const NONE = '.........'

export type Pose = 'rest' | 'left' | 'right'

function rows(pose: Pose) {
  const left = '...KFFFK.'
  const right = '.KFFFK...'
  const paws = [
    (pose === 'left' ? NONE : left) + (pose === 'right' ? NONE : right),
    (pose === 'left' ? left : NONE) + (pose === 'right' ? right : NONE),
  ]
  return [...HEAD, ...paws, ...KEYBOARD]
}

export function Sprite({ pose, settings }: { pose: Pose; settings: Settings }) {
  const px = settings.scale
  const colors: Record<string, string> = {
    K: '#2b2230', F: COATS[settings.coat], I: '#ff9db0', E: '#2b2230', W: '#5c6070', D: '#dfe2ea',
  }
  return (
    <RN.View>
      {rows(pose).map((row, y) => (
        <RN.View key={y} style={{ flexDirection: 'row', height: px }}>
          {(row.match(/(.)\1*/g) ?? []).map((run, i) => (
            <RN.View key={i} style={{ width: run.length * px, height: px, backgroundColor: colors[run[0]] }} />
          ))}
        </RN.View>
      ))}
    </RN.View>
  )
}

function Typist({ chatInputRef, storage }: { chatInputRef: any; storage: any }) {
  const settings: Settings = { ...DEFAULTS, ...storage.use() }
  const idle = useRef(settings.idle)
  idle.current = settings.idle

  const [pose, setPose] = useState<Pose>('rest')
  const [typing, setTyping] = useState(false)
  const [keyboard, setKeyboard] = useState(0)
  const shown = useRef(new RN.Animated.Value(0)).current

  useEffect(() => {
    const show = RN.Keyboard.addListener('keyboardDidShow', () => setKeyboard(n => n + 1))
    const hide = RN.Keyboard.addListener('keyboardDidHide', () => setTyping(false))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])

  // The input ref can fill in late, so hook again each time the keyboard opens.
  useEffect(() => {
    const input = chatInputRef?.current
    if (typeof input?.handleTextChanged !== 'function') return
    let timer: ReturnType<typeof setTimeout> | undefined
    let left = false
    const unpatch = before(input, 'handleTextChanged', (args: any[]) => {
      clearTimeout(timer)
      if (!args[0]) {
        setTyping(false)
        return args
      }
      left = !left
      setPose(left ? 'left' : 'right')
      setTyping(true)
      timer = setTimeout(() => {
        setPose('rest')
        setTyping(false)
      }, idle.current)
      return args
    })
    return () => {
      clearTimeout(timer)
      unpatch()
    }
  }, [chatInputRef, keyboard])

  useEffect(() => {
    RN.Animated.timing(shown, { toValue: typing ? 1 : 0, duration: 220, useNativeDriver: true }).start()
  }, [typing, shown])

  const align = { left: 'flex-start', center: 'center', right: 'flex-end' } as const
  return (
    <RN.View
      pointerEvents="none"
      style={{ position: 'absolute', left: 12, right: 12, bottom: settings.lift, alignItems: align[settings.side], zIndex: 100 }}
    >
      <RN.Animated.View
        style={{ opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}
      >
        <Sprite pose={pose} settings={settings} />
      </RN.Animated.View>
    </RN.View>
  )
}

// Several chat views can be mounted at once; only the newest one draws a cat.
const stack: object[] = []
const subscribers = new Set<() => void>()
const changed = () => subscribers.forEach(notify => notify())

export default function Cat(props: { chatInputRef: any; storage: any }) {
  const id = useRef({}).current
  const [, rerender] = useState(0)
  useEffect(() => {
    const notify = () => rerender(n => n + 1)
    stack.push(id)
    subscribers.add(notify)
    changed()
    return () => {
      stack.splice(stack.indexOf(id), 1)
      subscribers.delete(notify)
      changed()
    }
  }, [id])
  return stack[stack.length - 1] === id ? <Typist {...props} /> : null
}
