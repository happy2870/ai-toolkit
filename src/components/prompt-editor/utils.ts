import { $isAtNodeEnd } from '@lexical/selection'
import type { EntityMatch } from '@lexical/text'
import {
  $createTextNode,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  type ElementNode,
  type Klass,
  type LexicalEditor,
  type LexicalNode,
  type RangeSelection,
  type TextNode,
} from 'lexical'
import { CustomTextNode } from './plugins/custom-text/node'
import type { MenuTextMatch } from './types'

export function getSelectedNode(selection: RangeSelection): TextNode | ElementNode {
  const anchor = selection.anchor
  const focus = selection.focus
  const anchorNode = selection.anchor.getNode()
  const focusNode = selection.focus.getNode()
  if (anchorNode === focusNode)
    return anchorNode as TextNode

  const isBackward = selection.isBackward()
  if (isBackward)
    return $isAtNodeEnd(focus) ? anchorNode as TextNode : focusNode as TextNode

  return $isAtNodeEnd(anchor) ? focusNode as TextNode : anchorNode as TextNode
}

export function registerLexicalTextEntity<T extends TextNode>(
  editor: LexicalEditor,
  getMatch: (text: string) => EntityMatch | null,
  targetNode: Klass<T>,
  createNode: (textNode: TextNode) => T,
): Array<() => void> {
  const isTargetNode = (node: LexicalNode | null | undefined): node is T => {
    return node instanceof targetNode
  }

  const replaceWithSimpleText = (node: T): void => {
    const textNode = $createTextNode(node.getTextContent())
    node.replace(textNode)
  }

  const getMode = (node: TextNode): number => {
    return node.getLatest().__mode
  }

  const textNodeTransform = (node: TextNode) => {
    if (!node.isSimpleText()) return

    const prevSibling = node.getPreviousSibling()
    let text = node.getTextContent()
    let currentNode = node
    let match: ReturnType<typeof getMatch>

    if ($isTextNode(prevSibling)) {
      const previousText = prevSibling.getTextContent()
      const combinedText = previousText + text
      const prevMatch = getMatch(combinedText)
      if (isTargetNode(prevSibling)) {
        if (prevMatch === null || getMode(prevSibling) !== 0) {
          replaceWithSimpleText(prevSibling)
          return
        }
        const diff = prevMatch.end - previousText.length
        if (diff > 0) {
          const concatText = text.slice(0, diff)
          const newText = previousText + concatText
          prevSibling.select()
          prevSibling.setTextContent(newText)
          if (diff === text.length) {
            node.remove()
          } else {
            const remainingText = text.slice(diff)
            node.setTextContent(remainingText)
          }
          return
        }
      }
    }

    // eslint-disable-next-line no-constant-condition
    while (true) {
      match = getMatch(text)
      let nextText = match === null ? '' : text.slice(match.end)
      text = nextText
      if (match === null) return
      if (match.start === 0 && $isTextNode(prevSibling) && prevSibling.isTextEntity()) return

      let nodeToReplace: TextNode
      if (match.start === 0) {
        ;[nodeToReplace, currentNode] = currentNode.splitText(match.end)
      } else {
        ;[, nodeToReplace, currentNode] = currentNode.splitText(match.start, match.end)
      }
      const replacementNode = createNode(nodeToReplace)
      nodeToReplace.replace(replacementNode)
      if (currentNode == null) return
    }
  }

  const reverseNodeTransform = (node: T) => {
    const text = node.getTextContent()
    const match = getMatch(text)
    if (match === null || match.start !== 0) {
      replaceWithSimpleText(node)
      return
    }
  }

  const removePlainTextTransform = editor.registerNodeTransform(CustomTextNode, textNodeTransform)
  const removeReverseNodeTransform = editor.registerNodeTransform(targetNode, reverseNodeTransform)

  return [removePlainTextTransform, removeReverseNodeTransform]
}

export function $splitNodeContainingQuery(match: MenuTextMatch): TextNode | null {
  const selection = $getSelection()
  if (!$isRangeSelection(selection) || !selection.isCollapsed()) return null

  const anchor = selection.anchor
  if (anchor.type !== 'text') return null

  const anchorNode = anchor.getNode()
  if (!anchorNode.isSimpleText()) return null

  const selectionOffset = anchor.offset
  const textContent = anchorNode.getTextContent().slice(0, selectionOffset)
  const characterOffset = match.replaceableString.length
  const queryOffset = getFullMatchOffset(textContent, match.matchingString, characterOffset)
  const startOffset = selectionOffset - queryOffset
  if (startOffset < 0) return null

  let newNode
  if (startOffset === 0) {
    ;[newNode] = anchorNode.splitText(selectionOffset)
  } else {
    ;[, newNode] = anchorNode.splitText(startOffset, selectionOffset)
  }

  return newNode
}

function getFullMatchOffset(documentText: string, entryText: string, offset: number): number {
  let triggerOffset = offset
  for (let i = triggerOffset; i <= entryText.length; i++) {
    if (documentText.endsWith(entryText.slice(0, i)))
      triggerOffset = i
  }
  return triggerOffset
}

export function textToEditorState(text: string) {
  const paragraph = text.split('\n')
  return JSON.stringify({
    root: {
      children: paragraph.map((p) => ({
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: p,
            type: 'custom-text',
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
      })),
      direction: 'ltr',
      format: '',
      indent: 0,
      type: 'root',
      version: 1,
    },
  })
}

export function useBasicTypeaheadTriggerMatch(
  trigger: string,
  { minLength = 1, maxLength = 75 }: { minLength?: number; maxLength?: number } = {},
) {
  return (text: string): MenuTextMatch | null => {
    const validChars = '[^' + trigger + '\\s]'
    const TypeaheadTriggerRegex = new RegExp(
      '(^|\\s|\\()([' + trigger + ']' + '((?:' + validChars + '){0,' + maxLength + '})' + ')$',
    )
    const match = TypeaheadTriggerRegex.exec(text)
    if (match !== null) {
      const maybeLeadingWhitespace = match[1]
      const matchingString = match[3]
      if (matchingString.length >= minLength) {
        return {
          leadOffset: match.index + maybeLeadingWhitespace.length,
          matchingString,
          replaceableString: match[2],
        }
      }
    }
    return null
  }
}
