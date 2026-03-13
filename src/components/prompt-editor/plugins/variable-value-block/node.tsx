import {
  TextNode,
  type NodeKey,
  type EditorConfig,
  type LexicalNode,
  type SerializedTextNode,
  $applyNodeReplacement,
} from 'lexical'

export class VariableValueBlockNode extends TextNode {
  static getType(): string {
    return 'variable-value-block'
  }

  static clone(node: VariableValueBlockNode): VariableValueBlockNode {
    return new VariableValueBlockNode(node.__text, node.__key)
  }

  constructor(text: string, key?: NodeKey) {
    super(text, key)
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config)
    dom.classList.add('editor-block', 'variable-block')
    return dom
  }

  isTextEntity(): boolean {
    return true
  }

  canInsertTextBefore(): boolean {
    return false
  }

  canInsertTextAfter(): boolean {
    return false
  }

  static importJSON(serializedNode: SerializedTextNode): VariableValueBlockNode {
    return $createVariableValueBlockNode(serializedNode.text)
  }

  exportJSON(): SerializedTextNode {
    return {
      ...super.exportJSON(),
      type: 'variable-value-block',
      version: 1,
    }
  }
}

export function $createVariableValueBlockNode(text: string): VariableValueBlockNode {
  return $applyNodeReplacement(new VariableValueBlockNode(text))
}

export function $isVariableValueBlockNode(node: LexicalNode | null | undefined): node is VariableValueBlockNode {
  return node instanceof VariableValueBlockNode
}
