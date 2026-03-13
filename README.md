# AI Toolkit

AI 기반 애플리케이션 개발을 위한 React 컴포넌트 모음입니다.

## 주요 기능

### 프롬프트 편집기 (`/prompt-editor`)

Lexical 기반의 리치 텍스트 편집기로, 템플릿 변수 블록, 컨텍스트 주입, 자동완성 커맨드를 지원합니다.

- **템플릿 변수** — `{`를 입력하면 `{{tone}}`, `{{language}}` 같은 변수를 삽입
- **블록 삽입** — `/`를 입력하면 컨텍스트, 쿼리, 히스토리 블록을 삽입
- **자동완성 메뉴** — 퍼지 매칭 커맨드 팔레트와 키보드 탐색

### 채팅 렌더러 (`/chat-renderer`)

텍스트를 다양한 형식으로 변환하여 미리보기하는 도구입니다. 좌우 분할 레이아웃으로 입력과 렌더링 결과를 실시간으로 확인할 수 있습니다.

- **마크다운** — GFM(GitHub Flavored Markdown) 지원
- **구문 강조** — 줄번호 + 언어 이름 표시
- **ECharts** — `echarts` 코드 블록으로 차트 렌더링
- **Mermaid** — `mermaid` 코드 블록으로 다이어그램 렌더링 (Diagram/Code 토글)
- **LaTeX** — `\(...\)`, `\[...\]` 형식의 수식 렌더링 (KaTeX)
- **SVG** — `svg` 코드 블록으로 SVG 이미지 렌더링
- **GFM 테이블** — 마크다운 테이블, 체크리스트 지원
- **Video / Audio** — `<video>`, `<audio>` 태그 렌더링
- **보안 필터** — `<script>`, `<iframe>` 등 위험한 태그 차단

### AI 채팅 (`/chat`)

프롬프트 편집기와 채팅을 결합한 실시간 스트리밍 AI 대화입니다.

- **멀티 프로바이더** — Google Gemini, Groq, OpenAI
- **SSE 스트리밍** — Server-Sent Events 기반 실시간 응답
- **시스템 프롬프트** — 프롬프트 편집기로 템플릿 변수가 포함된 시스템 프롬프트 작성
- **기본 시스템 프롬프트** — ECharts, Mermaid, LaTeX 등 렌더링 가능한 형식을 AI가 활용하도록 안내하는 기본 프롬프트가 포함되어 있습니다

> **참고:** AI가 `echarts`, `mermaid` 등 커스텀 코드 블록을 자동으로 사용하지는 않습니다. 시스템 프롬프트에서 해당 형식을 사용하라고 안내해야 AI가 해당 형식으로 응답합니다.

## 기술 스택

- **React 19** + **TypeScript**
- **Vite** — 빌드 도구
- **Tailwind CSS v4** — 스타일링
- **Lexical** — 리치 텍스트 편집기 프레임워크
- **React Router** — 클라이언트 사이드 라우팅
- **react-markdown** — 마크다운 렌더링 (remark-gfm, rehype-katex, rehype-raw)
- **react-syntax-highlighter** — 코드 구문 강조
- **ECharts** (echarts-for-react) — 차트 라이브러리
- **Mermaid** — 다이어그램 렌더링
- **KaTeX** — 수식 렌더링

## 시작하기

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build
```

## 프로젝트 구조

```
src/
├── components/
│   ├── chat-renderer/     # AI 채팅 응답 렌더링
│   ├── markdown/          # 마크다운, Mermaid, SVG, ECharts
│   └── prompt-editor/     # Lexical 프롬프트 편집기
│       └── plugins/       # 편집기 플러그인
├── hooks/                 # 커스텀 훅 (useChat, useClipboard)
├── pages/                 # 페이지 컴포넌트
│   ├── PromptEditorPage   # 프롬프트 편집기 페이지
│   ├── ChatPage           # 채팅 렌더러 페이지
│   └── ChatRendererPage   # AI 채팅 페이지
└── utils/                 # 유틸리티 (SSE, 이벤트 이미터)
```

## License

MIT
