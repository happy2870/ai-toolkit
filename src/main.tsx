import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { App } from './App'
import { PromptEditorPage } from './pages/PromptEditorPage'
import { ChatRendererOnlyPage } from './pages/ChatPage'
import { ChatRendererPage } from './pages/ChatRendererPage'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<HomePage />} />
          <Route path="prompt-editor" element={<PromptEditorPage />} />
          <Route path="chat-renderer" element={<ChatRendererOnlyPage />} />
          <Route path="chat" element={<ChatRendererPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

function HomePage() {
  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <h1 className="text-5xl font-bold mb-4">AI Toolkit</h1>
      <p className="text-gray-400 text-xl mb-12">
        AI 기반 애플리케이션 개발을 위한 React 컴포넌트 모음입니다.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="/prompt-editor"
          className="block p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-500 transition-colors"
        >
          <h2 className="text-xl font-semibold mb-2">프롬프트 편집기</h2>
          <p className="text-gray-400">
            Lexical 기반 리치 텍스트 편집기 — 템플릿 변수 블록,
            컨텍스트 삽입, 자동완성 명령을 지원합니다.
          </p>
        </a>
        <a
          href="/chat-renderer"
          className="block p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-500 transition-colors"
        >
          <h2 className="text-xl font-semibold mb-2">채팅 렌더러</h2>
          <p className="text-gray-400">
            텍스트를 마크다운, 구문 강조, ECharts, Mermaid 다이어그램 등으로
            변환하여 미리보기합니다.
          </p>
        </a>
        <a
          href="/chat"
          className="block p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-500 transition-colors"
        >
          <h2 className="text-xl font-semibold mb-2">AI 채팅</h2>
          <p className="text-gray-400">
            프롬프트 편집기와 채팅을 결합한 실시간 스트리밍 AI 대화 —
            시스템 프롬프트 템플릿을 지원합니다.
          </p>
        </a>
      </div>
    </div>
  )
}
