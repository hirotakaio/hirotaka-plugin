export type ReplyTone =
  | 'mild'
  | 'sarcastic'
  | 'dramatic'
  | 'overconfident'
  | 'intellectual'
  | 'dry'

export type GenerationMode = 'automatic' | 'built-in' | 'ai'

export interface RagebaitSettings {
  enabled: boolean
  tone: ReplyTone
  intensity: number
  mode: GenerationMode
  endpoint: string
  model: string
  apiKey: string
}

export const DEFAULT_SETTINGS: RagebaitSettings = {
  enabled: true,
  tone: 'sarcastic',
  intensity: 60,
  mode: 'automatic',
  endpoint: '',
  model: '',
  apiKey: '',
}

const REPLIES: Record<ReplyTone, string[]> = {
  mild: [
    'That is a confident take. I would be interested to see the reasoning behind it.',
    'I see where you are coming from, but that conclusion needs a little more support.',
    'Bold interpretation. The details might tell a slightly different story.',
  ],
  sarcastic: [
    'Interesting conclusion. The evidence must be taking a short break.',
    'That is certainly one way to read the situation. Not the only way, though.',
    'A bold argument. It would be even stronger with a point attached.',
  ],
  dramatic: [
    'A truly historic conclusion. Somewhere, a logic textbook just closed itself.',
    'The confidence is impressive. The reasoning deserves its own plot twist.',
    'And just like that, the discussion took a very unexpected turn.',
  ],
  overconfident: [
    'I respect the confidence. Now let us see if the argument can keep up.',
    'That sounds final. Unfortunately, the facts have not finished speaking.',
    'I would agree, but I am trying to stay on speaking terms with reality.',
  ],
  intellectual: [
    'An interesting hypothesis. Its relationship with the available evidence remains unclear.',
    'That interpretation raises a useful question: what supports it?',
    'The premise is doing a lot of work here. Perhaps we should examine it.',
  ],
  dry: [
    'Noted. The evidence is still pending.',
    'That was certainly a sentence.',
    'A contribution to the conversation has been made.',
  ],
}

const INTENSIFIERS = [
  '',
  'Respectfully, ',
  'With all due respect, ',
  'I say this with complete sincerity: ',
]

function pick<T>(items: T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

export function generateBuiltInReply(
  message: string,
  tone: ReplyTone,
  intensity: number,
  random: () => number = Math.random,
): string {
  const normalized = message.trim().replace(/\s+/g, ' ')
  const safeTone = REPLIES[tone] ? tone : 'sarcastic'
  const base = pick(REPLIES[safeTone], random)
  const prefix = intensity >= 80
    ? pick(INTENSIFIERS.slice(1), random)
    : intensity >= 45
      ? pick(INTENSIFIERS.slice(0, 3), random)
      : ''
  const punctuation = intensity >= 90 && random() > 0.5 ? ' Truly remarkable.' : ''
  const shortContext = normalized.length > 0 && normalized.length <= 120
    ? ''
    : ''
  return `${prefix}${base}${punctuation}${shortContext}`.trim()
}

function safeEndpoint(value: string): string {
  const url = new URL(value.trim())
  if (url.protocol !== 'https:') {
    throw new Error('AI endpoint must use HTTPS.')
  }
  if (url.username || url.password) {
    throw new Error('Do not put credentials inside the endpoint URL.')
  }
  return url.toString()
}

export async function generateAIReply(
  message: string,
  settings: RagebaitSettings,
): Promise<string> {
  const endpoint = safeEndpoint(settings.endpoint)
  if (!settings.model.trim()) {
    throw new Error('Enter the model name for your AI endpoint.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25_000)

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (settings.apiKey.trim()) {
      headers.Authorization = `Bearer ${settings.apiKey.trim()}`
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: settings.model.trim(),
        temperature: 0.9,
        max_tokens: 180,
        messages: [
          {
            role: 'system',
            content:
              'Write one short, witty, exaggerated reply in the requested style. Critique the claim or idea, not the person. Keep it playful and non-threatening. Do not use slurs, protected-class insults, sexual content, threats, doxxing, or targeted harassment. Do not encourage dogpiling. Return only the reply text.',
          },
          {
            role: 'user',
            content: `Tone: ${settings.tone}. Intensity: ${settings.intensity}/100. Reply to this message:\n\n${message.slice(0, 3000)}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`AI endpoint returned HTTP ${response.status}.`)
    }

    const payload = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>
      error?: { message?: string }
    }
    const content = payload.choices?.[0]?.message?.content?.trim()
    if (!content) {
      throw new Error(payload.error?.message || 'The AI endpoint returned an empty reply.')
    }
    return content.slice(0, 1200)
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('AI request timed out. Try again or use the built-in generator.')
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}
