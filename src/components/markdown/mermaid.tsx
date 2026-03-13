import { useEffect, useRef, useState } from 'react'

let mermaidInstance: typeof import('mermaid') | null = null

async function getMermaid() {
  if (!mermaidInstance) {
    mermaidInstance = await import('mermaid')
    mermaidInstance.default.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
    })
  }
  return mermaidInstance.default
}

interface FlowchartProps {
  code: string
}

export function Flowchart({ code }: FlowchartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    let cancelled = false

    async function render() {
      try {
        const mermaid = await getMermaid()
        const id = `mermaid-${Date.now()}-${Math.random().toString(36).slice(2)}`
        const { svg: rendered } = await mermaid.render(id, code)
        if (!cancelled) {
          setSvg(rendered)
          setError('')
        }
      } catch (e) {
        if (!cancelled) {
          setError((e as Error).message || 'Failed to render diagram')
        }
      }
    }

    render()
    return () => { cancelled = true }
  }, [code])

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-sm text-red-400">
        <p className="font-medium mb-1">Mermaid Error</p>
        <pre className="text-xs overflow-auto">{code}</pre>
      </div>
    )
  }

  if (!svg) {
    return (
      <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-500 animate-pulse">
        Rendering diagram...
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="bg-gray-800/50 rounded-lg p-4 overflow-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
