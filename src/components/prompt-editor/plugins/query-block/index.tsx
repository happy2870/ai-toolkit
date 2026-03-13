import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $insertNodes, createCommand, type LexicalCommand } from 'lexical'
import { mergeRegister } from '@lexical/utils'
import { $createQueryBlockNode } from './node'

export { QueryBlockNode, $createQueryBlockNode } from './node'

export const INSERT_QUERY_BLOCK_COMMAND: LexicalCommand<void> = createCommand()
export const DELETE_QUERY_BLOCK_COMMAND: LexicalCommand<void> = createCommand()

export function QueryBlock() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        INSERT_QUERY_BLOCK_COMMAND,
        () => {
          const node = $createQueryBlockNode()
          $insertNodes([node])
          return true
        },
        1,
      ),
    )
  }, [editor])

  return null
}

export function QueryBlockReplacementBlock() {
  return null
}
