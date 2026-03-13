import {
  TextNode,
  $createTextNode,
  type NodeKey,
  type EditorConfig,
  type LexicalNode,
  type SerializedTextNode,
} from 'lexical'

export class CustomTextNode extends TextNode {
  static getType(): string {
    return 'custom-text'
  }

  static clone(node: CustomTextNode): CustomTextNode {
    return new CustomTextNode(node.__text, node.__key)
  }

  constructor(text: string, key?: NodeKey) {
    super(text, key)
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config)
    dom.classList.add('align-middle')
    return dom
  }

  isSimpleText(): boolean {
    return this.__mode === 0
  }

  static importJSON(serializedNode: SerializedTextNode): CustomTextNode {
    const node = $createCustomTextNode(serializedNode.text)
    node.setFormat(serializedNode.format)
    node.setDetail(serializedNode.detail)
    node.setMode(serializedNode.mode)
    node.setStyle(serializedNode.style)
    return node
  }

  exportJSON(): SerializedTextNode {
    return {
      ...super.exportJSON(),
      type: 'custom-text',
      version: 1,
    }
  }
}

export function $createCustomTextNode(text: string): CustomTextNode {
  return new CustomTextNode(text)
}

export function $isCustomTextNode(node: LexicalNode | null | undefined): node is CustomTextNode {
  return node instanceof CustomTextNode
}
