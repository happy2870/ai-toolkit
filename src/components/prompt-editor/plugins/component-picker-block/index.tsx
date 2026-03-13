import { useCallback, useMemo, useState } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
} from '@lexical/react/LexicalTypeaheadMenuPlugin'
import { createPortal } from 'react-dom'
import { INSERT_CONTEXT_BLOCK_COMMAND } from '../context-block'
import { INSERT_QUERY_BLOCK_COMMAND } from '../query-block'
import { INSERT_HISTORY_BLOCK_COMMAND } from '../history-block'
import { INSERT_VARIABLE_VALUE_BLOCK_COMMAND } from '../variable-block'
import type {
  ContextBlockType,
  HistoryBlockType,
  QueryBlockType,
  VariableBlockType,
} from '../../types'
import { useBasicTypeaheadTriggerMatch } from '../../utils'

class PickerOption extends MenuOption {
  title: string
  icon: string
  keywords: string[]
  onSelect: (queryString: string) => void

  constructor(
    title: string,
    options: {
      icon: string
      keywords?: string[]
      onSelect: (queryString: string) => void
    },
  ) {
    super(title)
    this.title = title
    this.icon = options.icon
    this.keywords = options.keywords || []
    this.onSelect = options.onSelect
  }
}

interface ComponentPickerBlockProps {
  triggerString?: string
  contextBlock?: ContextBlockType
  queryBlock?: QueryBlockType
  historyBlock?: HistoryBlockType
  variableBlock?: VariableBlockType
}

export function ComponentPickerBlock({
  triggerString = '/',
  contextBlock,
  queryBlock,
  historyBlock,
  variableBlock,
}: ComponentPickerBlockProps) {
  const [editor] = useLexicalComposerContext()
  const [queryString, setQueryString] = useState<string | null>(null)

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch(triggerString, {
    minLength: 0,
  })

  const options = useMemo(() => {
    const items: PickerOption[] = []

    if (contextBlock?.show && contextBlock?.selectable) {
      items.push(
        new PickerOption('Context', {
          icon: '📄',
          keywords: ['context', 'data'],
          onSelect: () => {
            editor.dispatchCommand(INSERT_CONTEXT_BLOCK_COMMAND, contextBlock.datasets || [])
            contextBlock.onInsert?.()
          },
        }),
      )
    }

    if (queryBlock?.show && queryBlock?.selectable) {
      items.push(
        new PickerOption('Query', {
          icon: '❓',
          keywords: ['query', 'question', 'input'],
          onSelect: () => {
            editor.dispatchCommand(INSERT_QUERY_BLOCK_COMMAND, undefined)
            queryBlock.onInsert?.()
          },
        }),
      )
    }

    if (historyBlock?.show && historyBlock?.selectable) {
      items.push(
        new PickerOption('History', {
          icon: '💬',
          keywords: ['history', 'conversation', 'chat'],
          onSelect: () => {
            editor.dispatchCommand(INSERT_HISTORY_BLOCK_COMMAND, historyBlock.history || { user: 'user', assistant: 'assistant' })
            historyBlock.onInsert?.()
          },
        }),
      )
    }

    if (variableBlock?.value?.length) {
      variableBlock.value.forEach((v) => {
        items.push(
          new PickerOption(v, {
            icon: '🔤',
            keywords: ['variable', v],
            onSelect: () => {
              editor.dispatchCommand(INSERT_VARIABLE_VALUE_BLOCK_COMMAND, v)
            },
          }),
        )
      })
    }

    if (queryString) {
      return items.filter((item) => {
        const q = queryString.toLowerCase()
        return (
          item.title.toLowerCase().includes(q) ||
          item.keywords.some((k) => k.toLowerCase().includes(q))
        )
      })
    }

    return items
  }, [editor, contextBlock, queryBlock, historyBlock, variableBlock, queryString])

  const onSelectOption = useCallback(
    (
      selectedOption: PickerOption,
      nodeToReplace: ReturnType<typeof import('lexical').$createTextNode> | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        if (nodeToReplace) nodeToReplace.remove()
        selectedOption.onSelect(queryString || '')
        closeMenu()
      })
    },
    [editor, queryString],
  )

  return (
    <LexicalTypeaheadMenuPlugin<PickerOption>
      onQueryChange={setQueryString}
      onSelectOption={onSelectOption}
      triggerFn={checkForTriggerMatch}
      options={options}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
      ) =>
        anchorElementRef.current && options.length
          ? createPortal(
              <div className="typeahead-menu">
                {options.map((option, i) => (
                  <div
                    key={option.key}
                    className={`typeahead-item ${selectedIndex === i ? 'selected' : ''}`}
                    onClick={() => {
                      setHighlightedIndex(i)
                      selectOptionAndCleanUp(option)
                    }}
                    onMouseEnter={() => setHighlightedIndex(i)}
                  >
                    <span>{option.icon}</span>
                    <span>{option.title}</span>
                  </div>
                ))}
              </div>,
              anchorElementRef.current,
            )
          : null
      }
    />
  )
}
