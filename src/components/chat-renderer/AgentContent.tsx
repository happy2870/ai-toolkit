import { memo, useState } from 'react'
import { Markdown } from '@/components/markdown/markdown'
import { useClipboard } from '@/hooks/useClipboard'
import type { AgentThought, ChatItem } from './types'

interface AgentContentProps {
  item: ChatItem
}

function parseObservation(observation: string): {
  content: string
  citations: string[]
} {
  try {
    const parsed = JSON.parse(observation)
    if (parsed.result && parsed.citations) {
      return { content: parsed.result, citations: parsed.citations }
    }
    if (typeof parsed === 'string') {
      return { content: parsed, citations: [] }
    }
    return { content: JSON.stringify(parsed, null, 2), citations: [] }
  } catch {
    return { content: observation, citations: [] }
  }
}

function linkCitations(text: string, citations: string[]): string {
  let result = text
  citations.forEach((url, i) => {
    const pattern = `[${i + 1}]`
    result = result.replaceAll(pattern, `[[${i + 1}]](${url})`)
  })
  return result
}

function ThoughtItem({ thought, index }: { thought: AgentThought; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const hasObservation = thought.observation && thought.observation.length > 0
  const { content, citations } = hasObservation
    ? parseObservation(thought.observation)
    : { content: '', citations: [] as string[] }

  return (
    <div className="mb-4">
      {thought.thought && (
        <div className="mb-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
          >
            <svg
              className={`w-3 h-3 transition-transform ${expanded ? 'rotate-90' : ''}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                clipRule="evenodd"
              />
            </svg>
            <span className="flex items-center gap-1.5">
              {thought.tool && (
                <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs">
                  {thought.tool}
                </span>
              )}
              <span>Thinking...</span>
            </span>
          </button>
          {expanded && (
            <div className="mt-2 ml-5 text-sm text-gray-500 bg-gray-800/50 rounded-lg p-3">
              {thought.thought}
            </div>
          )}
        </div>
      )}

      {hasObservation && content && (
        <div className="ml-5">
          <div className="markdown-body text-gray-200 text-sm">
            <Markdown content={citations.length > 0 ? linkCitations(content, citations) : content} />
          </div>
          {citations.length > 0 && (
            <CitationSources citations={citations} />
          )}
        </div>
      )}
    </div>
  )
}

function CitationSources({ citations }: { citations: string[] }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="mt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        Sources ({citations.length})
      </button>
      {expanded && (
        <div className="mt-2 space-y-1">
          {citations.map((url, i) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-blue-400 hover:text-blue-300 truncate"
            >
              [{i + 1}] {url}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export const AgentContent = memo(function AgentContent({ item }: AgentContentProps) {
  const { copied, copyToClipboard } = useClipboard()
  const thoughts = item.agent_thoughts || []

  return (
    <div className="group">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-5 h-5 rounded bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
          </svg>
        </div>
        <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
          Agent Response
        </span>
      </div>

      {thoughts.map((thought, i) => (
        <ThoughtItem key={thought.id || i} thought={thought} index={i} />
      ))}

      {item.content && (
        <div className="markdown-body text-gray-200 mt-2">
          <Markdown content={item.content} />
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => copyToClipboard(item.content)}
          className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-800 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" strokeWidth="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeWidth="2" />
          </svg>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  )
})
