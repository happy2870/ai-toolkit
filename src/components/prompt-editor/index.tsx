import { type FC, useEffect, useRef, useState } from 'react'
import { CodeNode } from '@lexical/code'
import { type InitialConfigType, LexicalComposer } from '@lexical/react/LexicalComposer'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import {
  $getRoot,
  COMMAND_PRIORITY_HIGH,
  KEY_DOWN_COMMAND,
  TextNode,
  type EditorState,
} from 'lexical'
import { CustomTextNode } from './plugins/custom-text/node'
import { ContextBlock, ContextBlockNode } from './plugins/context-block'
import { QueryBlock, QueryBlockNode } from './plugins/query-block'
import { HistoryBlock, HistoryBlockNode } from './plugins/history-block'
import { VariableBlock } from './plugins/variable-block'
import { VariableValueBlock } from './plugins/variable-value-block'
import { VariableValueBlockNode } from './plugins/variable-value-block/node'
import { ComponentPickerBlock } from './plugins/component-picker-block'
import { OnBlurBlock } from './plugins/on-blur-or-focus-block'
import { Placeholder } from './plugins/placeholder'
import { UpdateBlock } from './plugins/update-block'
import type {
  ContextBlockType,
  HistoryBlockType,
  QueryBlockType,
  VariableBlockType,
} from './types'
import { textToEditorState } from './utils'

export interface PromptEditorProps {
  value?: string
  onChange?: (text: string) => void
  onBlur?: () => void
  onFocus?: () => void
  placeholder?: string
  disabled?: boolean
  contextBlock?: ContextBlockType
  queryBlock?: QueryBlockType
  historyBlock?: HistoryBlockType
  variableBlock?: VariableBlockType
  disabledTextPatterns?: (string | RegExp)[]
}

const editorTheme = {
  paragraph: 'my-1',
}

function EditorContent({
  onChange,
  onBlur,
  onFocus,
  placeholder,
  disabled,
  contextBlock,
  queryBlock,
  historyBlock,
  variableBlock,
  disabledTextPatterns,
}: Omit<PromptEditorProps, 'value'>) {
  const [editor] = useLexicalComposerContext()
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (disabled) {
      editor.setEditable(false)
    } else {
      editor.setEditable(true)
    }
  }, [editor, disabled])

  // Block certain character patterns
  useEffect(() => {
    if (!disabledTextPatterns?.length) return

    return editor.registerCommand(
      KEY_DOWN_COMMAND,
      (event: KeyboardEvent) => {
        const char = event.key
        if (char.length !== 1) return false

        for (const pattern of disabledTextPatterns) {
          if (typeof pattern === 'string') {
            if (char === pattern) {
              event.preventDefault()
              return true
            }
          } else if (pattern.test(char)) {
            event.preventDefault()
            return true
          }
        }
        return false
      },
      COMMAND_PRIORITY_HIGH,
    )
  }, [editor, disabledTextPatterns])

  const handleChange = (editorState: EditorState) => {
    editorState.read(() => {
      const root = $getRoot()
      const text = root.getTextContent()
      onChange?.(text)
    })
  }

  return (
    <div className="relative">
      <RichTextPlugin
        contentEditable={
          <ContentEditable className="prompt-editor text-white outline-none" />
        }
        placeholder={!isFocused ? <Placeholder value={placeholder} /> : null}
        ErrorBoundary={LexicalErrorBoundary}
      />
      <HistoryPlugin />
      <OnChangePlugin onChange={handleChange} />
      <OnBlurBlock
        onBlur={() => {
          setIsFocused(false)
          onBlur?.()
        }}
        onFocus={() => {
          setIsFocused(true)
          onFocus?.()
        }}
      />
      <UpdateBlock />
      <ContextBlock />
      <QueryBlock />
      <HistoryBlock />
      <VariableBlock />
      <VariableValueBlock />
      <ComponentPickerBlock
        triggerString="/"
        contextBlock={contextBlock}
        queryBlock={queryBlock}
        historyBlock={historyBlock}
        variableBlock={variableBlock}
      />
      <ComponentPickerBlock
        triggerString="{"
        variableBlock={variableBlock}
      />
    </div>
  )
}

const PromptEditor: FC<PromptEditorProps> = (props) => {
  const { value = '' } = props

  const initialConfig: InitialConfigType = {
    namespace: 'prompt-editor',
    theme: editorTheme,
    nodes: [
      CustomTextNode,
      {
        replace: TextNode,
        with: (node: TextNode) => new CustomTextNode(node.__text),
      },
      CodeNode,
      ContextBlockNode,
      QueryBlockNode,
      HistoryBlockNode,
      VariableValueBlockNode,
    ],
    editorState: value ? textToEditorState(value) : undefined,
    onError: (error: Error) => {
      console.error('PromptEditor error:', error)
    },
  }

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <EditorContent {...props} />
    </LexicalComposer>
  )
}

export default PromptEditor
