import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { Answer } from '@/components/chat-renderer/Answer'
import { useChat } from '@/hooks/useChat'
import { PROVIDERS, type Provider } from '@/utils/sse'
import type { ChatItem } from '@/components/chat-renderer/types'
import PromptEditor from '@/components/prompt-editor'
import { getInputVars } from '@/components/prompt-editor/constants'
import { EventEmitter, EventEmitterContext } from '@/utils/event-emitter'

const STORAGE_PREFIX = 'ai-toolkit'

const DEFAULT_SYSTEM_PROMPT = `당신은 도움이 되는 AI 어시스턴트입니다. 응답 시 다음 형식을 활용할 수 있습니다:

- 데이터 시각화가 필요하면 \`\`\`echarts 코드 블록 안에 ECharts option JSON을 작성하세요.
- 흐름도나 다이어그램이 필요하면 \`\`\`mermaid 코드 블록을 사용하세요.
- 수식은 LaTeX 형식(\\\\(...\\\\) 또는 \\\\[...\\\\])으로 작성하세요.
- 코드는 적절한 언어 태그와 함께 코드 블록으로 작성하세요.
- 비교나 정리는 마크다운 테이블을 활용하세요.`

const systemPromptVariables = {
  value: ['tone', 'language', 'role', 'style', 'domain', 'output_format'],
}

const eventEmitter = new EventEmitter()

const examplePrompts = [
  'React Server Components를 쉽게 설명해 주세요',
  'Python 퀵소트를 시간복잡도 분석과 함께 작성해 주세요',
  'REST vs GraphQL을 마크다운 테이블로 비교해 주세요',
  '```echarts 코드 블록으로 월별 매출 데이터를 바 차트로 보여주세요',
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
    () => localStorage.getItem(`${STORAGE_PREFIX}-prompt-template`) || DEFAULT_SYSTEM_PROMPT,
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
        <h1 className="text-3xl font-bold mb-1">AI 채팅</h1>
        <p className="text-gray-400 text-sm">
          실시간 스트리밍 채팅 — 마크다운, 구문 강조, ECharts 등을 지원합니다.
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
          시스템 프롬프트 {resolvedSystemPrompt.trim() ? '(활성)' : ''}
        </button>
        {messages.length > 0 && (
          <button
            onClick={clear}
            className="text-xs text-gray-500 hover:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            대화 초기화
          </button>
        )}
      </div>

      {/* System Prompt with Prompt Editor */}
      {showSystemPrompt && (
        <div className="mb-4 space-y-3">
          <div className="bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
            <div className="border-b border-gray-700 px-3 py-1.5 text-xs text-gray-500 flex items-center justify-between">
              <span>시스템 프롬프트 템플릿</span>
              <span className="text-gray-600">{'{'} 를 입력하여 변수 삽입</span>
            </div>
            <EventEmitterContext.Provider value={eventEmitter}>
              <PromptEditor
                value={promptTemplate}
                onChange={handleTemplateChange}
                variableBlock={systemPromptVariables}
                placeholder="시스템 프롬프트를 입력하세요... 예: 당신은 {{tone}} {{role}}입니다. 항상 {{language}}로 응답하세요."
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
              <span className="text-gray-600 mr-1">미리보기:</span>
              {resolvedSystemPrompt}
            </div>
          )}
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-4 pb-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-gray-500 mb-6">이런 프롬프트를 시도해 보세요:</p>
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
            placeholder="메시지를 입력하세요... (Enter로 전송, Shift+Enter로 줄바꿈)"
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
              중지
            </button>
          ) : (
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || !apiKey.trim()}
              className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-xl transition-colors"
            >
              전송
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
