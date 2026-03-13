import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical'
import { useEventEmitterContext } from '@/utils/event-emitter'
import { PROMPT_EDITOR_UPDATE_VALUE, PROMPT_EDITOR_INSERT_QUICKLY } from '../constants'

export function UpdateBlock() {
  const [editor] = useLexicalComposerContext()
  const eventEmitter = useEventEmitterContext()

  useEffect(() => {
    const unsubUpdate = eventEmitter.on(PROMPT_EDITOR_UPDATE_VALUE, (value: string) => {
      editor.update(() => {
        const root = $getRoot()
        root.clear()
        const paragraph = $createParagraphNode()
        paragraph.append($createTextNode(value))
        root.append(paragraph)
      })
    })

    const unsubInsert = eventEmitter.on(PROMPT_EDITOR_INSERT_QUICKLY, () => {
      editor.update(() => {
        const root = $getRoot()
        const lastChild = root.getLastChild()
        if (lastChild && 'append' in lastChild) {
          (lastChild as any).append($createTextNode('/'))
        }
      })
      editor.focus()
    })

    return () => {
      unsubUpdate()
      unsubInsert()
    }
  }, [editor, eventEmitter])

  return null
}
