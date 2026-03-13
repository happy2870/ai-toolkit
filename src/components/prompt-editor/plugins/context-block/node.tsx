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

export interface Dataset {
  id: string
  name: string
}

export type SerializedContextBlockNode = Spread<
  { datasets: Dataset[] },
  SerializedLexicalNode
>

export class ContextBlockNode extends DecoratorNode<ReactNode> {
  __datasets: Dataset[]

  static getType(): string {
    return 'context-block'
  }

  static clone(node: ContextBlockNode): ContextBlockNode {
    return new ContextBlockNode(node.__datasets, node.__key)
  }

  constructor(datasets: Dataset[], key?: NodeKey) {
    super(key)
    this.__datasets = datasets
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const span = document.createElement('span')
    span.classList.add('editor-block', 'context-block')
    return span
  }

  updateDOM(): boolean {
    return false
  }

  getTextContent(): string {
    return '{{#context#}}'
  }

  decorate(): ReactNode {
    return <span className="editor-block context-block">Context</span>
  }

  isInline(): boolean {
    return true
  }

  static importJSON(serializedNode: SerializedContextBlockNode): ContextBlockNode {
    return $createContextBlockNode(serializedNode.datasets)
  }

  exportJSON(): SerializedContextBlockNode {
    return {
      ...super.exportJSON(),
      datasets: this.__datasets,
      type: 'context-block',
      version: 1,
    }
  }
}

export function $createContextBlockNode(datasets: Dataset[] = []): ContextBlockNode {
  return $applyNodeReplacement(new ContextBlockNode(datasets))
}

export function $isContextBlockNode(node: LexicalNode | null | undefined): node is ContextBlockNode {
  return node instanceof ContextBlockNode
}
