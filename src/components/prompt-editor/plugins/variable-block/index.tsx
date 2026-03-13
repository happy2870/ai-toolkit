import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $insertNodes, $createTextNode, createCommand, type LexicalCommand } from 'lexical'
import { mergeRegister } from '@lexical/utils'

export const INSERT_VARIABLE_BLOCK_COMMAND: LexicalCommand<void> = createCommand()
export const INSERT_VARIABLE_VALUE_BLOCK_COMMAND: LexicalCommand<string> = createCommand()

export function VariableBlock() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        INSERT_VARIABLE_BLOCK_COMMAND,
        () => {
          const textNode = $createTextNode('{')
          $insertNodes([textNode])
          return true
        },
        1,
      ),
      editor.registerCommand(
        INSERT_VARIABLE_VALUE_BLOCK_COMMAND,
        (value: string) => {
          const textNode = $createTextNode(`{{${value}}}`)
          $insertNodes([textNode])
          return true
        },
        1,
      ),
    )
  }, [editor])

  return null
}
