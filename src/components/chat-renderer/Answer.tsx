import { memo } from 'react'
import type { ChatItem } from './types'
import { AgentContent } from './AgentContent'
import { BasicContent } from './BasicContent'
import { LoadingAnim } from './LoadingAnim'

interface AnswerProps {
  item: ChatItem
  loading?: boolean
}

export const Answer = memo(function Answer({ item, loading }: AnswerProps) {
  if (loading) {
    return <LoadingAnim />
  }

  const hasAgentThoughts =
    item.agent_thoughts && item.agent_thoughts.length > 0 &&
    item.agent_thoughts.some((t) => t.thought || t.observation || t.tool)

  if (hasAgentThoughts) {
    return <AgentContent item={item} />
  }

  return <BasicContent item={item} />
})
