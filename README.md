# AI Toolkit

A collection of React components for building AI-powered applications.
AI 기반 애플리케이션을 구축하기 위한 React 컴포넌트 모음입니다.

## Features / 주요 기능

### Prompt Editor / 프롬프트 에디터

A Lexical-based rich text editor with template variable blocks, context injection, and typeahead commands.
Lexical 기반의 리치 텍스트 에디터로, 템플릿 변수 블록, 컨텍스트 주입, 자동완성 커맨드를 지원합니다.

- **Template Variables** — Type `{` to insert variables like `{{tone}}`, `{{language}}`
  `{`를 입력하면 `{{tone}}`, `{{language}}` 같은 템플릿 변수를 삽입할 수 있습니다
- **Block Insertion** — Type `/` to insert context, query, and history blocks
  `/`를 입력하면 컨텍스트, 쿼리, 히스토리 블록을 삽입할 수 있습니다
- **Typeahead Menu** — Fuzzy-match command palette with keyboard navigation
  퍼지 매칭 커맨드 팔레트와 키보드 탐색을 지원합니다

### AI Chat Renderer / AI 채팅 렌더러

Real-time streaming chat with intelligent response rendering.
실시간 스트리밍 채팅과 지능형 응답 렌더링을 제공합니다.

- **Multi-Provider Support** — Google Gemini, Groq, OpenAI
  Google Gemini, Groq, OpenAI 등 멀티 프로바이더를 지원합니다
- **SSE Streaming** — Server-Sent Events based real-time response streaming
  Server-Sent Events 기반의 실시간 응답 스트리밍을 제공합니다
- **System Prompt with Prompt Editor** — Use the Prompt Editor to create system prompt templates with variables, then fill in values before chatting
  프롬프트 에디터를 활용해 변수가 포함된 시스템 프롬프트 템플릿을 작성하고, 채팅 전 변수 값을 설정할 수 있습니다
- **Markdown** — Full markdown rendering with GFM support
  GFM을 포함한 마크다운 렌더링을 지원합니다
- **Syntax Highlighting** — Code blocks with language detection
  언어 감지를 포함한 코드 블록 구문 강조를 제공합니다
- **ECharts** — Render charts from \`\`\`echarts code blocks
  \`\`\`echarts 코드 블록으로 차트를 렌더링할 수 있습니다
- **Mermaid Diagrams** — Render diagrams from \`\`\`mermaid code blocks
  \`\`\`mermaid 코드 블록으로 다이어그램을 렌더링할 수 있습니다
- **Math (KaTeX)** — LaTeX math expression rendering
  LaTeX 수식 렌더링을 지원합니다

## Tech Stack / 기술 스택

- **React 19** + **TypeScript**
- **Vite** — Build tool
- **Tailwind CSS v4** — Styling
- **Lexical** — Rich text editor framework
- **React Router** — Client-side routing
- **react-markdown** — Markdown rendering (remark-gfm, rehype-katex, rehype-raw)
- **react-syntax-highlighter** — Code syntax highlighting
- **ECharts** — Charting library
- **Mermaid** — Diagram rendering
- **KaTeX** — Math typesetting

## Getting Started / 시작하기

```bash
# Install dependencies / 의존성 설치
npm install

# Start dev server / 개발 서버 실행
npm run dev

# Build for production / 프로덕션 빌드
npm run build
```

## Project Structure / 프로젝트 구조

```
src/
├── components/
│   ├── chat-renderer/     # AI chat response rendering / AI 채팅 응답 렌더링
│   ├── markdown/          # Markdown, Mermaid, SVG / 마크다운, Mermaid, SVG
│   └── prompt-editor/     # Lexical prompt editor / Lexical 프롬프트 에디터
│       └── plugins/       # Editor plugins / 에디터 플러그인
├── hooks/                 # Custom hooks (useChat, useClipboard)
├── pages/                 # Page components / 페이지 컴포넌트
└── utils/                 # Utilities (SSE, event emitter) / 유틸리티
```

## License

MIT
