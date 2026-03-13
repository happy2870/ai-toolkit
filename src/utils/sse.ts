export type Provider = 'gemini' | 'groq' | 'openai'

export interface SSECallbacks {
  onData: (content: string, isFirstChunk: boolean) => void
  onCompleted: () => void
  onError: (error: Error) => void
}

export const PROVIDERS: Record<Provider, { label: string; placeholder: string; model: string }> = {
  gemini: { label: 'Google Gemini', placeholder: 'AIza... (Gemini API Key)', model: 'gemini-2.0-flash' },
  groq: { label: 'Groq (Free)', placeholder: 'gsk_... (Groq API Key)', model: 'llama-3.3-70b-versatile' },
  openai: { label: 'OpenAI', placeholder: 'sk-... (OpenAI API Key)', model: 'gpt-4o-mini' },
}

export function sseChat(
  provider: Provider,
  apiKey: string,
  messages: { role: string; content: string }[],
  callbacks: SSECallbacks,
  signal?: AbortSignal,
  systemPrompt?: string,
) {
  const { onError } = callbacks

  const { url, init } = buildRequest(provider, apiKey, messages, systemPrompt)

  fetch(url, { ...init, signal })
    .then(async (response) => {
      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        let message = `API error: ${response.status}`
        try {
          const errorJson = JSON.parse(errorText)
          message = errorJson.error?.message || message
        } catch {
          if (errorText) message = errorText.slice(0, 200)
        }
        throw new Error(message)
      }
      handleStream(response, provider, callbacks)
    })
    .catch((err) => {
      if (err.name !== 'AbortError') {
        onError(err)
      }
    })
}

function buildRequest(provider: Provider, apiKey: string, messages: { role: string; content: string }[], systemPrompt?: string) {
  if (provider === 'gemini') {
    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))
    const body: Record<string, unknown> = { contents }
    if (systemPrompt?.trim()) {
      body.systemInstruction = { parts: [{ text: systemPrompt.trim() }] }
    }
    return {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${PROVIDERS.gemini.model}:streamGenerateContent?alt=sse&key=${apiKey}`,
      init: {
        method: 'POST' as const,
        headers: { 'Content-Type': 'application/json' } as Record<string, string>,
        body: JSON.stringify(body),
      },
    }
  }

  // Groq and OpenAI use the same OpenAI-compatible format
  const baseUrl = provider === 'groq'
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'

  const allMessages = systemPrompt?.trim()
    ? [{ role: 'system', content: systemPrompt.trim() }, ...messages]
    : messages

  return {
    url: baseUrl,
    init: {
      method: 'POST' as const,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      } as Record<string, string>,
      body: JSON.stringify({
        model: PROVIDERS[provider].model,
        messages: allMessages,
        stream: true,
      }),
    },
  }
}

function extractContent(provider: Provider, parsed: Record<string, unknown>): string | undefined {
  if (provider === 'gemini') {
    return (parsed as any).candidates?.[0]?.content?.parts?.[0]?.text
  }
  // OpenAI / Groq format
  return (parsed as any).choices?.[0]?.delta?.content
}

function handleStream(response: Response, provider: Provider, callbacks: SSECallbacks) {
  const { onData, onCompleted, onError } = callbacks
  const reader = response.body?.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let isFirstChunk = true

  if (!reader) {
    onError(new Error('Response body is not readable'))
    return
  }

  function read() {
    reader!.read().then(({ done, value }) => {
      if (done) {
        onCompleted()
        return
      }

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') {
          onCompleted()
          return
        }

        try {
          const parsed = JSON.parse(data)
          const content = extractContent(provider, parsed)
          if (content) {
            onData(content, isFirstChunk)
            isFirstChunk = false
          }
        } catch {
          // skip malformed JSON
        }
      }

      read()
    }).catch((err) => {
      if (err.name !== 'AbortError') {
        onError(err)
      }
    })
  }

  read()
}
