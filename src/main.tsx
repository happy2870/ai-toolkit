import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { App } from './App'
import { PromptEditorPage } from './pages/PromptEditorPage'
import { ChatRendererPage } from './pages/ChatRendererPage'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<HomePage />} />
          <Route path="prompt-editor" element={<PromptEditorPage />} />
          <Route path="chat-renderer" element={<ChatRendererPage />} />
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
        A collection of React components for building AI-powered applications.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <a
          href="/prompt-editor"
          className="block p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-500 transition-colors"
        >
          <h2 className="text-xl font-semibold mb-2">Prompt Editor</h2>
          <p className="text-gray-400">
            Lexical-based rich text editor with template variable blocks,
            context injection, and typeahead commands.
          </p>
        </a>
        <a
          href="/chat-renderer"
          className="block p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-500 transition-colors"
        >
          <h2 className="text-xl font-semibold mb-2">AI Chat Renderer</h2>
          <p className="text-gray-400">
            Intelligent response rendering with markdown, syntax highlighting,
            ECharts, Mermaid diagrams, and agent thought chains.
          </p>
        </a>
      </div>
    </div>
  )
}
