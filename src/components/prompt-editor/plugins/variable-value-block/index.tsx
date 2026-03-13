import { useEffect } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import type { EntityMatch } from '@lexical/text'
import type { TextNode } from 'lexical'
import { registerLexicalTextEntity } from '../../utils'
import { $createVariableValueBlockNode, VariableValueBlockNode } from './node'

export { VariableValueBlockNode, $createVariableValueBlockNode } from './node'

const VARIABLE_REGEX = /\{\{([a-zA-Z_][\w]{0,29})\}\}/

function getVariableMatch(text: string): EntityMatch | null {
  const match = VARIABLE_REGEX.exec(text)
  if (match === null) return null
  return {
    end: match.index + match[0].length,
    start: match.index,
  }
}

export function VariableValueBlock() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return registerLexicalTextEntity<VariableValueBlockNode>(
      editor,
      getVariableMatch,
      VariableValueBlockNode,
      (textNode: TextNode) => $createVariableValueBlockNode(textNode.getTextContent()),
    ).reduce((prev, cleanup) => {
      return () => {
        prev()
        cleanup()
      }
    }, () => {})
  }, [editor])

  return null
}
