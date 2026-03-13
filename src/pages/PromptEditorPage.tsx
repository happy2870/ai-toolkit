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
        <h1 className="text-3xl font-bold mb-2">Prompt Editor</h1>
        <p className="text-gray-400 mb-8">
          A Lexical-based rich text editor with template variable blocks. Type{' '}
          <code className="bg-gray-800 px-2 py-0.5 rounded text-sm">/</code> to
          insert blocks or{' '}
          <code className="bg-gray-800 px-2 py-0.5 rounded text-sm">{'{'}</code>{' '}
          to insert variables.
        </p>

        <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden mb-6">
          <div className="border-b border-gray-700 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider">
            Editor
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
            Output
          </div>
          <pre className="p-4 text-sm text-gray-300 whitespace-pre-wrap min-h-[80px]">
            {output || '(Start typing above...)'}
          </pre>
        </div>
      </div>
    </EventEmitterContext.Provider>
  )
}
