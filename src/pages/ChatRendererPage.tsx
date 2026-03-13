import { Answer } from '@/components/chat-renderer/Answer'
import type { ChatItem } from '@/components/chat-renderer/types'

const simpleResponse: ChatItem = {
  id: '1',
  isAnswer: true,
  content: `## Hello World

This is a **markdown** response with various formatting:

- Bullet point one
- Bullet point two
- Bullet point three

> This is a blockquote with some important information.

Here's an inline \`code snippet\` and a [link](https://github.com).`,
  agent_thoughts: [],
}

const codeResponse: ChatItem = {
  id: '2',
  isAnswer: true,
  content: `Here's a Python function that calculates the Fibonacci sequence:

\`\`\`python
def fibonacci(n: int) -> list[int]:
    """Generate Fibonacci sequence up to n numbers."""
    if n <= 0:
        return []
    if n == 1:
        return [0]

    sequence = [0, 1]
    for _ in range(2, n):
        sequence.append(sequence[-1] + sequence[-2])
    return sequence

# Usage
result = fibonacci(10)
print(result)  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
\`\`\`

The time complexity is **O(n)** and space complexity is **O(n)**.`,
  agent_thoughts: [],
}

const agentResponse: ChatItem = {
  id: '3',
  isAnswer: true,
  content: 'Based on my research, here are the key findings about React Server Components...',
  agent_thoughts: [
    {
      id: 'thought-1',
      thought: 'I need to search for information about React Server Components and their benefits.',
      observation: JSON.stringify({
        result: 'React Server Components allow rendering on the server, reducing client-side JavaScript. They support async/await for data fetching directly in components.',
        citations: [
          'https://react.dev/blog/2023/03/22/react-labs',
          'https://nextjs.org/docs/app/building-your-application/rendering/server-components',
        ],
      }),
      tool: 'web_search',
      message_files: [],
    },
    {
      id: 'thought-2',
      thought: 'Let me compile the key benefits and provide a comprehensive answer.',
      observation: '',
      tool: '',
      message_files: [],
    },
  ],
}

const chartResponse: ChatItem = {
  id: '4',
  isAnswer: true,
  content: `Here's the monthly revenue data visualized:

\`\`\`echarts
{
  "title": { "text": "Monthly Revenue", "textStyle": { "color": "#e5e7eb" } },
  "backgroundColor": "transparent",
  "xAxis": {
    "type": "category",
    "data": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    "axisLabel": { "color": "#9ca3af" }
  },
  "yAxis": {
    "type": "value",
    "axisLabel": { "color": "#9ca3af", "formatter": "${'{value}'}k" }
  },
  "series": [{
    "data": [120, 200, 150, 280, 320, 410],
    "type": "bar",
    "itemStyle": { "color": "#3b82f6", "borderRadius": [4, 4, 0, 0] }
  }],
  "grid": { "left": "10%", "right": "5%", "bottom": "15%" }
}
\`\`\`

Revenue has been steadily increasing, with a **241% growth** from January to June.`,
  agent_thoughts: [],
}

const examples = [
  { title: 'Simple Markdown', item: simpleResponse },
  { title: 'Code Block', item: codeResponse },
  { title: 'Agent with Thoughts & Citations', item: agentResponse },
  { title: 'ECharts Visualization', item: chartResponse },
]

export function ChatRendererPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <h1 className="text-3xl font-bold mb-2">AI Chat Renderer</h1>
      <p className="text-gray-400 mb-8">
        Intelligent response rendering that supports markdown, syntax
        highlighting, ECharts, Mermaid diagrams, LaTeX math, and agent thought
        chains with citations.
      </p>

      <div className="space-y-8">
        {examples.map((example) => (
          <div
            key={example.item.id}
            className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden"
          >
            <div className="border-b border-gray-700 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider">
              {example.title}
            </div>
            <div className="p-6">
              <Answer item={example.item} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
