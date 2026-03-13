import { memo, useState } from 'react'
import { Markdown } from '@/components/markdown/markdown'
import { useClipboard } from '@/hooks/useClipboard'
import type { ChatItem } from './types'

interface BasicContentProps {
  item: ChatItem
}

export const BasicContent = memo(function BasicContent({ item }: BasicContentProps) {
  const { copied, copyToClipboard } = useClipboard()

  return (
    <div className="group relative">
      <div className="markdown-body text-gray-200">
        <Markdown content={item.content} />
      </div>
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
