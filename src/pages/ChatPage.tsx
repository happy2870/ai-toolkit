import { useState } from 'react'
import { Answer } from '@/components/chat-renderer/Answer'
import type { ChatItem } from '@/components/chat-renderer/types'

const exampleLabels = [
  '마크다운',
  '코드 (줄번호)',
  'ECharts 차트',
  'Mermaid 다이어그램',
  'LaTeX 수식',
  'SVG 렌더링',
  'GFM 테이블',
  '전체 기능 데모',
]

const exampleTexts = [
  // 마크다운
  `# Hello World

This is **bold** and *italic* text. Also ~~strikethrough~~.

> 인용문도 지원됩니다.

- Item 1
- Item 2
  - Nested item
- Item 3

1. Ordered item
2. Another item

---

[링크 예시](https://example.com) and inline \`code\` here.`,

  // 코드 (줄번호)
  `\`\`\`python
def fibonacci(n):
    """피보나치 수열을 계산합니다."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")
\`\`\`

\`\`\`typescript
interface User {
  id: number;
  name: string;
  email: string;
}

async function fetchUser(id: number): Promise<User> {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error("User not found");
  return res.json();
}
\`\`\``,

  // ECharts 차트
  `\`\`\`echarts
{
  "title": { "text": "월별 매출 현황", "left": "center", "textStyle": { "color": "#ccc" } },
  "tooltip": { "trigger": "axis" },
  "legend": { "data": ["매출", "비용"], "bottom": 0, "textStyle": { "color": "#999" } },
  "xAxis": { "type": "category", "data": ["1월","2월","3월","4월","5월","6월"] },
  "yAxis": { "type": "value" },
  "series": [
    { "name": "매출", "data": [820, 932, 901, 1234, 1290, 1530], "type": "line", "smooth": true },
    { "name": "비용", "data": [620, 732, 701, 834, 890, 1030], "type": "bar" }
  ]
}
\`\`\``,

  // Mermaid 다이어그램
  `\`\`\`mermaid
graph TD
    A[사용자 요청] --> B{인증 확인}
    B -->|성공| C[API 처리]
    B -->|실패| D[로그인 페이지]
    C --> E{데이터 유효?}
    E -->|Yes| F[DB 저장]
    E -->|No| G[에러 응답]
    F --> H[성공 응답]
\`\`\`

\`\`\`mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as Database
    C->>S: POST /api/data
    S->>DB: INSERT query
    DB-->>S: OK
    S-->>C: 201 Created
\`\`\``,

  // LaTeX 수식
  `## LaTeX 수식 렌더링

인라인 수식: \\(E = mc^2\\) 그리고 \\(a^2 + b^2 = c^2\\)

블록 수식:

\\[
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
\\]

\\[
f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n
\\]

이차방정식의 근의 공식: \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\)`,

  // SVG 렌더링
  `\`\`\`svg
<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="80" fill="url(#grad)" />
  <text x="100" y="105" text-anchor="middle" fill="white" font-size="20" font-weight="bold">SVG</text>
</svg>
\`\`\``,

  // GFM 테이블
  `## GFM 테이블

| 기능 | 상태 | 설명 |
|------|:----:|------|
| 마크다운 | ✅ | 기본 마크다운 렌더링 |
| 코드 강조 | ✅ | 줄번호 + 언어 표시 |
| ECharts | ✅ | 차트 렌더링 |
| Mermaid | ✅ | 다이어그램 렌더링 |
| LaTeX | ✅ | 수식 렌더링 |
| SVG | ✅ | SVG 이미지 렌더링 |
| Video | ✅ | 비디오 재생 |
| Audio | ✅ | 오디오 재생 |

### 체크리스트

- [x] 마크다운 렌더링
- [x] 코드 구문 강조
- [x] 차트 & 다이어그램
- [ ] 추가 기능 개발 중`,

  // 전체 기능 데모
  `# AI Toolkit 채팅 렌더러 데모

**모든 기능**을 한눈에 확인할 수 있는 데모입니다.

---

## 1. 코드 블록

\`\`\`javascript
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet("World"));
\`\`\`

## 2. 수식

이차방정식: \\(ax^2 + bx + c = 0\\)

\\[
x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}
\\]

## 3. 차트

\`\`\`echarts
{
  "xAxis": { "type": "category", "data": ["A","B","C","D","E"] },
  "yAxis": { "type": "value" },
  "series": [{ "data": [40, 80, 60, 120, 90], "type": "bar", "itemStyle": { "color": "#3b82f6" } }]
}
\`\`\`

## 4. 다이어그램

\`\`\`mermaid
graph LR
    A[Input] --> B[Markdown]
    A --> C[ECharts]
    A --> D[Mermaid]
    A --> E[LaTeX]
    B --> F[Rendered Output]
    C --> F
    D --> F
    E --> F
\`\`\`

## 5. 테이블

| 언어 | 표시 이름 |
|------|-----------|
| javascript | JavaScript |
| typescript | TypeScript |
| python | Python |

> 모든 기능이 정상적으로 동작하는지 확인해 보세요! 🎉`,
]

export function ChatRendererOnlyPage() {
  const [input, setInput] = useState('')

  const chatItem: ChatItem = {
    id: 'preview',
    isAnswer: true,
    content: input,
    agent_thoughts: [],
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 h-[calc(100vh-64px)] flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold mb-1">채팅 렌더러</h1>
        <p className="text-gray-400 text-sm">
          텍스트를 입력하면 마크다운, 구문 강조, ECharts, Mermaid 등으로 변환하여 보여줍니다.
        </p>
      </div>

      {/* Examples */}
      {!input.trim() && (
        <div className="mb-4">
          <p className="text-gray-500 text-xs mb-2">예시를 클릭해 보세요:</p>
          <div className="flex gap-2 flex-wrap">
            {exampleLabels.map((label, i) => (
              <button
                key={label}
                onClick={() => setInput(exampleTexts[i])}
                className="text-xs text-gray-400 bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 hover:border-gray-600 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-h-0 grid grid-cols-2 gap-4">
        {/* Input */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 font-medium">입력</span>
            {input.trim() && (
              <button
                onClick={() => setInput('')}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                초기화
              </button>
            )}
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="마크다운, 코드 블록, ECharts, Mermaid 등을 입력하세요..."
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        {/* Preview */}
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 font-medium mb-2">미리보기</span>
          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-5 py-4 overflow-y-auto">
            {input.trim() ? (
              <Answer item={chatItem} />
            ) : (
              <p className="text-gray-600 text-sm">왼쪽에 텍스트를 입력하면 여기에 렌더링됩니다.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
