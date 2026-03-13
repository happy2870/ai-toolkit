import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $insertNodes, createCommand, type LexicalCommand } from 'lexical'
import { mergeRegister } from '@lexical/utils'
import { $createHistoryBlockNode, type RoleName } from './node'

export { HistoryBlockNode, $createHistoryBlockNode, type RoleName } from './node'

export const INSERT_HISTORY_BLOCK_COMMAND: LexicalCommand<RoleName> = createCommand()
export const DELETE_HISTORY_BLOCK_COMMAND: LexicalCommand<void> = createCommand()

export function HistoryBlock() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        INSERT_HISTORY_BLOCK_COMMAND,
        (roleName: RoleName) => {
          const node = $createHistoryBlockNode(roleName)
          $insertNodes([node])
          return true
        },
        1,
      ),
    )
  }, [editor])

  return null
}

export function HistoryBlockReplacementBlock() {
  return null
}
