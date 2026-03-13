import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { Answer } from '@/components/chat-renderer/Answer'
import { useChat } from '@/hooks/useChat'
import { PROVIDERS, type Provider } from '@/utils/sse'
import type { ChatItem } from '@/components/chat-renderer/types'
import PromptEditor from '@/components/prompt-editor'
import { getInputVars } from '@/components/prompt-editor/constants'
import { EventEmitter, EventEmitterContext } from '@/utils/event-emitter'

const STORAGE_PREFIX = 'ai-toolkit'

const systemPromptVariables = {
  value: ['tone', 'language', 'role', 'style', 'domain', 'output_format'],
}

const eventEmitter = new EventEmitter()

const examplePrompts = [
  'Explain React Server Components in simple terms',
  'Write a Python quicksort with time complexity analysis',
  'Compare REST vs GraphQL with a markdown table',
  'Show monthly sales data as an ECharts bar chart using ```echarts code block',
]

export function ChatRendererPage() {
  const [provider, setProvider] = useState<Provider>(
    () => (localStorage.getItem(`${STORAGE_PREFIX}-provider`) as Provider) || 'groq',
  )
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(`${STORAGE_PREFIX}-key-${provider}`) || '',
  )
  const [showKey, setShowKey] = useState(false)
  const [promptTemplate, setPromptTemplate] = useState(
    () => localStorage.getItem(`${STORAGE_PREFIX}-prompt-template`) || '',
  )
  const [varValues, setVarValues] = useState<Record<string, string>>(
    () => {
      try {
        return JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}-var-values`) || '{}')
      } catch { return {} }
    },
  )
  const [showSystemPrompt, setShowSystemPrompt] = useState(false)
  const [input, setInput] = useState('')
  const { messages, isStreaming, error, send, stop, clear } = useChat()
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleProviderChange = (p: Provider) => {
    setProvider(p)
    localStorage.setItem(`${STORAGE_PREFIX}-provider`, p)
    setApiKey(localStorage.getItem(`${STORAGE_PREFIX}-key-${p}`) || '')
  }

  const handleApiKeyChange = (value: string) => {
    setApiKey(value)
    localStorage.setItem(`${STORAGE_PREFIX}-key-${provider}`, value)
  }

  const handleTemplateChange = useCallback((text: string) => {
    setPromptTemplate(text)
    localStorage.setItem(`${STORAGE_PREFIX}-prompt-template`, text)
  }, [])

  const handleVarChange = (name: string, value: string) => {
    setVarValues((prev) => {
      const next = { ...prev, [name]: value }
      localStorage.setItem(`${STORAGE_PREFIX}-var-values`, JSON.stringify(next))
      return next
    })
  }

  const detectedVars = useMemo(() => getInputVars(promptTemplate), [promptTemplate])

  const resolvedSystemPrompt = useMemo(() => {
    if (!promptTemplate.trim()) return ''
    return promptTemplate.replace(/\{\{([a-zA-Z_][\w]{0,29})\}\}/g, (_, name) => varValues[name] || '')
  }, [promptTemplate, varValues])

  const handleSend = (text?: string) => {
    const msg = text || input
    if (!msg.trim() || isStreaming) return
    send(provider, apiKey, msg, resolvedSystemPrompt)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const toChatItem = (msg: typeof messages[0]): ChatItem => ({
    id: msg.id,
    isAnswer: msg.role === 'assistant',
    content: msg.content,
    agent_thoughts: [],
  })

  return (
    <div className="max-w-4xl mx-auto py-8 px-6 flex flex-col h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold mb-1">AI Chat Renderer</h1>
        <p className="text-gray-400 text-sm">
          Real-time streaming chat with markdown, syntax highlighting, ECharts, and more.
        </p>
      </div>

      {/* Provider + API Key */}
      <div className="mb-4 flex items-center gap-2 flex-wrap">
        <select
          value={provider}
          onChange={(e) => handleProviderChange(e.target.value as Provider)}
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500"
        >
          {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
            <option key={p} value={p}>{PROVIDERS[p].label}</option>
          ))}
        </select>
        <div className="relative flex-1 max-w-md">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder={PROVIDERS[provider].placeholder}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => setShowKey(!showKey)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs"
          >
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
        <button
          onClick={() => setShowSystemPrompt(!showSystemPrompt)}
          className={`text-xs px-3 py-2 rounded-lg transition-colors ${
            resolvedSystemPrompt.trim()
              ? 'text-blue-400 hover:text-blue-300 bg-blue-900/20 border border-blue-800'
              : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
          }`}
        >
          System Prompt {resolvedSystemPrompt.trim() ? '(on)' : ''}
        </button>
        {messages.length > 0 && (
          <button
            onClick={clear}
            className="text-xs text-gray-500 hover:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Clear chat
          </button>
        )}
      </div>

      {/* System Prompt with Prompt Editor */}
      {showSystemPrompt && (
        <div className="mb-4 space-y-3">
          <div className="bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
            <div className="border-b border-gray-700 px-3 py-1.5 text-xs text-gray-500 flex items-center justify-between">
              <span>System Prompt Template</span>
              <span className="text-gray-600">Type {'{'} to insert variables</span>
            </div>
            <EventEmitterContext.Provider value={eventEmitter}>
              <PromptEditor
                value={promptTemplate}
                onChange={handleTemplateChange}
                variableBlock={systemPromptVariables}
                placeholder="Type your system prompt... e.g. You are a {{tone}} {{role}}. Always respond in {{language}}."
              />
            </EventEmitterContext.Provider>
          </div>

          {/* Variable Inputs */}
          {detectedVars.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {detectedVars.map((name) => (
                <div key={name} className="flex items-center gap-1.5">
                  <label className="text-xs text-blue-400 font-mono">{`{{${name}}}`}</label>
                  <input
                    type="text"
                    value={varValues[name] || ''}
                    onChange={(e) => handleVarChange(name, e.target.value)}
                    placeholder={name}
                    className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500 w-32"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Resolved Preview */}
          {resolvedSystemPrompt.trim() && (
            <div className="text-xs text-gray-500 bg-gray-800/50 rounded px-3 py-2">
              <span className="text-gray-600 mr-1">Preview:</span>
              {resolvedSystemPrompt}
            </div>
          )}
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-4 pb-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-gray-500 mb-6">Try one of these prompts:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
              {examplePrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="text-left text-sm text-gray-400 bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 hover:border-gray-600 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="bg-blue-600 text-white rounded-2xl rounded-br-sm px-4 py-2 max-w-[80%] text-sm whitespace-pre-wrap">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl rounded-bl-sm px-5 py-4 max-w-[90%]">
                  {msg.content ? (
                    <Answer item={toChatItem(msg)} />
                  ) : isStreaming ? (
                    <Answer item={toChatItem(msg)} loading={true} />
                  ) : null}
                </div>
              </div>
            ),
          )
        )}
        {error && (
          <div className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-4 py-2">
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-800 pt-4">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Enter to send, Shift+Enter for newline)"
            rows={1}
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-blue-500 max-h-32"
            style={{ minHeight: '46px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement
              target.style.height = 'auto'
              target.style.height = Math.min(target.scrollHeight, 128) + 'px'
            }}
          />
          {isStreaming ? (
            <button
              onClick={stop}
              className="px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-colors"
            >
              Stop
            </button>
          ) : (
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || !apiKey.trim()}
              className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-xl transition-colors"
            >
              Send
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
