import { useState, useRef, useCallback } from 'react'
import { sseChat, type Provider } from '@/utils/sse'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const contentRef = useRef('')

  const send = useCallback((provider: Provider, apiKey: string, userMessage: string, systemPrompt?: string) => {
    if (!apiKey.trim()) {
      setError('Please enter your API key')
      return
    }
    if (!userMessage.trim() || isStreaming) return

    setError(null)

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMessage.trim(),
    }

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
    }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setIsStreaming(true)
    contentRef.current = ''

    const abortController = new AbortController()
    abortRef.current = abortController

    const apiMessages = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }))

    sseChat(
      provider,
      apiKey,
      apiMessages,
      {
        onData: (chunk) => {
          contentRef.current += chunk
          const updatedContent = contentRef.current
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id
                ? { ...m, content: updatedContent }
                : m,
            ),
          )
        },
        onCompleted: () => {
          setIsStreaming(false)
          abortRef.current = null
        },
        onError: (err) => {
          setIsStreaming(false)
          setError(err.message)
          abortRef.current = null
        },
      },
      abortController.signal,
      systemPrompt,
    )
  }, [messages, isStreaming])

  const stop = useCallback(() => {
    abortRef.current?.abort()
    setIsStreaming(false)
    abortRef.current = null
  }, [])

  const clear = useCallback(() => {
    stop()
    setMessages([])
    setError(null)
  }, [stop])

  return { messages, isStreaming, error, send, stop, clear }
}
