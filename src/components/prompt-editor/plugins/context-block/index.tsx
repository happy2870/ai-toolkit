import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $insertNodes, createCommand, type LexicalCommand } from 'lexical'
import { mergeRegister } from '@lexical/utils'
import { $createContextBlockNode, type Dataset } from './node'

export { ContextBlockNode, $createContextBlockNode, type Dataset } from './node'

export const INSERT_CONTEXT_BLOCK_COMMAND: LexicalCommand<Dataset[]> = createCommand()
export const DELETE_CONTEXT_BLOCK_COMMAND: LexicalCommand<void> = createCommand()

export function ContextBlock() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        INSERT_CONTEXT_BLOCK_COMMAND,
        (datasets: Dataset[]) => {
          const node = $createContextBlockNode(datasets)
          $insertNodes([node])
          return true
        },
        1,
      ),
    )
  }, [editor])

  return null
}

export function ContextBlockReplacementBlock() {
  return null
}
