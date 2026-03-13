import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  BLUR_COMMAND,
  FOCUS_COMMAND,
  KEY_ESCAPE_COMMAND,
  COMMAND_PRIORITY_LOW,
} from 'lexical'
import { mergeRegister } from '@lexical/utils'

interface OnBlurBlockProps {
  onBlur?: () => void
  onFocus?: () => void
}

export function OnBlurBlock({ onBlur, onFocus }: OnBlurBlockProps) {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null

    return mergeRegister(
      editor.registerCommand(
        BLUR_COMMAND,
        () => {
          timeoutId = setTimeout(() => {
            editor.dispatchCommand(KEY_ESCAPE_COMMAND, undefined as any)
            onBlur?.()
          }, 200)
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        FOCUS_COMMAND,
        () => {
          if (timeoutId) {
            clearTimeout(timeoutId)
            timeoutId = null
          }
          onFocus?.()
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
    )
  }, [editor, onBlur, onFocus])

  return null
}
