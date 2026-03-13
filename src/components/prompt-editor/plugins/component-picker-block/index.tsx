import { useCallback, useMemo, useState } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  type MenuTextMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin'
import type { TextNode } from 'lexical'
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

class PickerOption extends MenuOption {
  title: string
  icon: string
  keywords: string[]
  onSelect: () => void

  constructor(
    title: string,
    options: {
      icon: string
      keywords?: string[]
      onSelect: () => void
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

function useTriggerMatch(trigger: string) {
  return useCallback(
    (text: string): MenuTextMatch | null => {
      // Match trigger at end of text, possibly preceded by whitespace or start
      const regex = new RegExp(
        `(^|\\s|\\()([${trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]((?:[^\\s${trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]){0,75}))$`,
      )
      const match = regex.exec(text)
      if (match !== null) {
        const maybeLeadingWhitespace = match[1]
        return {
          leadOffset: match.index + maybeLeadingWhitespace.length,
          matchingString: match[3],
          replaceableString: match[2],
        }
      }
      return null
    },
    [trigger],
  )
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

  const checkForTriggerMatch = useTriggerMatch(triggerString)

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
            editor.dispatchCommand(INSERT_QUERY_BLOCK_COMMAND, undefined as any)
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
            editor.dispatchCommand(
              INSERT_HISTORY_BLOCK_COMMAND,
              historyBlock.history || { user: 'user', assistant: 'assistant' },
            )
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
      nodeToReplace: TextNode | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        if (nodeToReplace) nodeToReplace.remove()
        selectedOption.onSelect()
        closeMenu()
      })
    },
    [editor],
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
      ) => {
        if (!anchorElementRef.current || options.length === 0) return null
        return createPortal(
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
      }}
    />
  )
}
