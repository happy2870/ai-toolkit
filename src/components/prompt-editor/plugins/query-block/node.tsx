import type { ReactNode } from 'react'
import {
  DecoratorNode,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  $applyNodeReplacement,
} from 'lexical'

export class QueryBlockNode extends DecoratorNode<ReactNode> {
  static getType(): string {
    return 'query-block'
  }

  static clone(node: QueryBlockNode): QueryBlockNode {
    return new QueryBlockNode(node.__key)
  }

  constructor(key?: NodeKey) {
    super(key)
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const span = document.createElement('span')
    span.classList.add('editor-block', 'query-block')
    return span
  }

  updateDOM(): boolean {
    return false
  }

  getTextContent(): string {
    return '{{#query#}}'
  }

  decorate(): ReactNode {
    return <span className="editor-block query-block">Query</span>
  }

  isInline(): boolean {
    return true
  }

  static importJSON(_serializedNode: SerializedLexicalNode): QueryBlockNode {
    return $createQueryBlockNode()
  }

  exportJSON(): SerializedLexicalNode {
    return {
      ...super.exportJSON(),
      type: 'query-block',
      version: 1,
    }
  }
}

export function $createQueryBlockNode(): QueryBlockNode {
  return $applyNodeReplacement(new QueryBlockNode())
}

export function $isQueryBlockNode(node: LexicalNode | null | undefined): node is QueryBlockNode {
  return node instanceof QueryBlockNode
}
