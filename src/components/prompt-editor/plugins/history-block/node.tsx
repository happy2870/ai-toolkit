import type { ReactNode } from 'react'
import {
  DecoratorNode,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
  $applyNodeReplacement,
} from 'lexical'

export interface RoleName {
  user: string
  assistant: string
}

export type SerializedHistoryBlockNode = Spread<
  { roleName: RoleName },
  SerializedLexicalNode
>

export class HistoryBlockNode extends DecoratorNode<ReactNode> {
  __roleName: RoleName

  static getType(): string {
    return 'history-block'
  }

  static clone(node: HistoryBlockNode): HistoryBlockNode {
    return new HistoryBlockNode(node.__roleName, node.__key)
  }

  constructor(roleName: RoleName = { user: 'user', assistant: 'assistant' }, key?: NodeKey) {
    super(key)
    this.__roleName = roleName
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const span = document.createElement('span')
    span.classList.add('editor-block', 'history-block')
    return span
  }

  updateDOM(): boolean {
    return false
  }

  getTextContent(): string {
    return '{{#histories#}}'
  }

  decorate(): ReactNode {
    return <span className="editor-block history-block">History</span>
  }

  isInline(): boolean {
    return true
  }

  static importJSON(serializedNode: SerializedHistoryBlockNode): HistoryBlockNode {
    return $createHistoryBlockNode(serializedNode.roleName)
  }

  exportJSON(): SerializedHistoryBlockNode {
    return {
      ...super.exportJSON(),
      roleName: this.__roleName,
      type: 'history-block',
      version: 1,
    }
  }
}

export function $createHistoryBlockNode(roleName?: RoleName): HistoryBlockNode {
  return $applyNodeReplacement(new HistoryBlockNode(roleName))
}

export function $isHistoryBlockNode(node: LexicalNode | null | undefined): node is HistoryBlockNode {
  return node instanceof HistoryBlockNode
}
