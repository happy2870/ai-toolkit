export const CONTEXT_PLACEHOLDER_TEXT = 'Insert context data here'
export const HISTORY_PLACEHOLDER_TEXT = 'Conversation history will be inserted here'
export const QUERY_PLACEHOLDER_TEXT = 'User query will be inserted here'
export const PRE_PROMPT_PLACEHOLDER_TEXT = 'Type your prompt here. Press "/" to insert blocks or "{" to insert variables.'

export const UPDATE_DATASETS_EVENT_EMITTER = 'update-datasets'
export const UPDATE_HISTORY_EVENT_EMITTER = 'update-history'

export const PROMPT_EDITOR_UPDATE_VALUE = 'prompt-editor-update-value'
export const PROMPT_EDITOR_INSERT_QUICKLY = 'prompt-editor-insert-quickly'

export function checkHasContextBlock(text: string) {
  return text.includes('{{#context#}}')
}

export function checkHasHistoryBlock(text: string) {
  return text.includes('{{#histories#}}')
}

export function checkHasQueryBlock(text: string) {
  return text.includes('{{#query#}}')
}

export function getInputVars(text: string): string[] {
  const regex = /\{\{([a-zA-Z_][\w]{0,29})\}\}/g
  const vars: string[] = []
  let match
  while ((match = regex.exec(text)) !== null) {
    if (!vars.includes(match[1])) {
      vars.push(match[1])
    }
  }
  return vars
}
