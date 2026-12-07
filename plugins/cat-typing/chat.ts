// TypeScript, plugins/cat-typing/chat.ts, Valenced, Discord Android
// Adapted from dxckie.kiryu-facecam (GPL-3.0).
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before } from '@valenced/patcher'
import * as React from 'react'

/** Wraps every element that has a `chatInputRef` prop and draws the overlay once beside it. */
export function patchChat(Overlay: (props: { chatInputRef: any }) => any): () => void {
  const { createElement, createContext, useContext } = React
  const Inside = createContext(false)
  const wrappers = new WeakMap<any, any>()
  const unpatches: Array<() => void> = []

  const wrapperFor = (type: any) => {
    let Wrapper = wrappers.get(type)
    if (!Wrapper) {
      // No object rest patterns: the plugin build cannot compile them.
      Wrapper = (all: any) => {
        const props = { ...all }
        delete props.__catTyping
        const inner = createElement(type, { ...props, __catTyping: true })
        if (useContext(Inside)) return inner
        return createElement(Inside.Provider, { value: true }, inner,
          createElement(Overlay, { chatInputRef: props.chatInputRef }))
      }
      wrappers.set(type, Wrapper)
    }
    return Wrapper
  }

  const intercept = (args: any[]) => {
    const type = args[0]
    const props = args[1]
    if (type && typeof type !== 'string' && props?.chatInputRef && !props.__catTyping) {
      args[0] = wrapperFor(type)
    }
    return args
  }

  const patch = (target: any, key: string) => {
    try {
      unpatches.push(before(target, key, intercept))
    } catch (error) {
      console.warn('[cat-typing] patch failed', key, error)
    }
  }

  patch(React, 'createElement')
  const unsubscribe = getModules(withProps('jsx', 'jsxs'), (mod: any) => {
    const jsx = mod?.jsx ? mod : mod?.default
    for (const key of ['jsx', 'jsxs', 'jsxDEV']) if (typeof jsx?.[key] === 'function') patch(jsx, key)
  })

  return () => {
    unsubscribe()
    for (const unpatch of unpatches.splice(0)) unpatch()
  }
}
