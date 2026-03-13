export interface VisionFile {
  id: string
  type: string
  url: string
}

export interface AgentThought {
  id: string
  thought: string
  observation: string
  tool?: string
  message_files?: VisionFile[]
}

export interface ChatItem {
  id: string
  isAnswer: boolean
  content: string
  agent_thoughts?: AgentThought[]
}

export interface ChatConfig {
  supportFeedback?: boolean
  supportCitation?: boolean
}

export type Feedback = 'like' | 'dislike' | null
