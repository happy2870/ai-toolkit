import { Link, Outlet } from 'react-router-dom'

export function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-8">
          <Link to="/" className="text-lg font-bold">
            AI Toolkit
          </Link>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link to="/prompt-editor" className="hover:text-white transition-colors">
              Prompt Editor
            </Link>
            <Link to="/chat-renderer" className="hover:text-white transition-colors">
              Chat Renderer
            </Link>
          </div>
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
