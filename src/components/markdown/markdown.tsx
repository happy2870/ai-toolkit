import { Component, memo, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import RemarkMath from 'remark-math'
import RemarkBreaks from 'remark-breaks'
import RehypeKatex from 'rehype-katex'
import RemarkGfm from 'remark-gfm'
import RehypeRaw from 'rehype-raw'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import 'katex/dist/katex.min.css'
import { useClipboard } from '@/hooks/useClipboard'
import { Flowchart } from './mermaid'
import { SVGRenderer } from './svg'

// Lazy ECharts
let ReactEcharts: any = null

function CodeBlock({
  language,
  children,
}: {
  language: string
  children: string
}) {
  const { copied, copyToClipboard } = useClipboard()

  // ECharts rendering
  if (language === 'echarts') {
    try {
      const option = JSON.parse(children)
      return <EChartsBlock option={option} />
    } catch {
      // Fall through to regular code block
    }
  }

  // Mermaid rendering
  if (language === 'mermaid') {
    return <Flowchart code={children} />
  }

  // SVG rendering
  if (language === 'svg' || (language === 'xml' && children.trim().startsWith('<svg'))) {
    return <SVGRenderer content={children} />
  }

  return (
    <div className="relative group rounded-lg overflow-hidden my-3">
      <div className="flex items-center justify-between bg-gray-800 px-4 py-2 text-xs">
        <span className="text-gray-400">{language || 'text'}</span>
        <button
          onClick={() => copyToClipboard(children)}
          className="text-gray-500 hover:text-gray-300 transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={atomOneDark}
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: '#1a1b26',
          fontSize: '13px',
        }}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  )
}

function EChartsBlock({ option }: { option: any }) {
  const [ECharts, setECharts] = useState<any>(ReactEcharts)

  if (!ECharts) {
    import('echarts-for-react').then((mod) => {
      ReactEcharts = mod.default
      setECharts(() => mod.default)
    })
    return (
      <div className="bg-gray-800 rounded-lg p-8 text-center text-gray-500 text-sm">
        Loading chart...
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-4 my-3">
      <ECharts option={option} style={{ height: '300px' }} />
    </div>
  )
}

interface MarkdownProps {
  content: string
}

export const Markdown = memo(function Markdown({ content }: MarkdownProps) {
  return (
    <ErrorBoundary>
      <ReactMarkdown
        remarkPlugins={[RemarkGfm, RemarkMath, RemarkBreaks]}
        rehypePlugins={[RehypeKatex, RehypeRaw]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const codeStr = String(children).replace(/\n$/, '')

            if (match) {
              return <CodeBlock language={match[1]} children={codeStr} />
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            )
          },
          a({ href, children, ...props }) {
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
              </a>
            )
          },
          img({ src, alt, ...props }) {
            return (
              <img
                src={src}
                alt={alt || ''}
                className="max-w-full rounded-lg"
                loading="lazy"
                {...props}
              />
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </ErrorBoundary>
  )
})

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-red-400 text-sm p-2">
          Failed to render content.
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
