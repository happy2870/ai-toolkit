import { useState, useCallback } from 'react'
import { EventEmitter, EventEmitterContext } from '@/utils/event-emitter'
import PromptEditor from '@/components/prompt-editor'
import type { ContextBlockType, HistoryBlockType, QueryBlockType, VariableBlockType } from '@/components/prompt-editor/types'

const eventEmitter = new EventEmitter()

const sampleVariables: VariableBlockType = {
  value: ['username', 'language', 'tone', 'max_tokens'],
}

const sampleContextBlock: ContextBlockType = {
  show: true,
  selectable: true,
  datasets: [],
  onAddContext: () => alert('Add context clicked'),
  onInsert: () => {},
  onDelete: () => {},
}

const sampleQueryBlock: QueryBlockType = {
  show: true,
  selectable: true,
  onInsert: () => {},
  onDelete: () => {},
}

const sampleHistoryBlock: HistoryBlockType = {
  show: true,
  selectable: true,
  history: { user: 'user', assistant: 'assistant' },
  onInsert: () => {},
  onDelete: () => {},
  onEditRole: () => {},
}

export function PromptEditorPage() {
  const [output, setOutput] = useState('')

  const handleChange = useCallback((text: string) => {
    setOutput(text)
  }, [])

  return (
    <EventEmitterContext.Provider value={eventEmitter}>
      <div className="max-w-5xl mx-auto py-12 px-6">
        <h1 className="text-3xl font-bold mb-2">프롬프트 편집기</h1>
        <p className="text-gray-400 mb-8">
          Lexical 기반 리치 텍스트 편집기입니다.{' '}
          <code className="bg-gray-800 px-2 py-0.5 rounded text-sm">/</code>로
          블록을 삽입하거나{' '}
          <code className="bg-gray-800 px-2 py-0.5 rounded text-sm">{'{'}</code>로
          변수를 삽입할 수 있습니다.
        </p>

        <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden mb-6">
          <div className="border-b border-gray-700 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider">
            편집기
          </div>
          <PromptEditor
            value=""
            onChange={handleChange}
            variableBlock={sampleVariables}
            contextBlock={sampleContextBlock}
            queryBlock={sampleQueryBlock}
            historyBlock={sampleHistoryBlock}
          />
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
          <div className="border-b border-gray-700 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider">
            출력
          </div>
          <pre className="p-4 text-sm text-gray-300 whitespace-pre-wrap min-h-[80px]">
            {output || '(위에서 입력을 시작하세요...)'}
          </pre>
        </div>
      </div>
    </EventEmitterContext.Provider>
  )
}
