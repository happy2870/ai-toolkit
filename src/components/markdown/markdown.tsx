import { Component, lazy, memo, Suspense, useMemo, useState } from 'react'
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

// Lazy ECharts via React.lazy
const LazyReactECharts = lazy(() => import('echarts-for-react'))

// Language display names
const languageNameMap: Record<string, string> = {
  sql: 'SQL',
  javascript: 'JavaScript',
  java: 'Java',
  typescript: 'TypeScript',
  vbscript: 'VBScript',
  css: 'CSS',
  html: 'HTML',
  xml: 'XML',
  php: 'PHP',
  python: 'Python',
  yaml: 'YAML',
  mermaid: 'Mermaid',
  markdown: 'Markdown',
  makefile: 'Makefile',
  echarts: 'ECharts',
  shell: 'Shell',
  powershell: 'PowerShell',
  json: 'JSON',
  latex: 'LaTeX',
  svg: 'SVG',
  go: 'Go',
  rust: 'Rust',
  kotlin: 'Kotlin',
  swift: 'Swift',
  ruby: 'Ruby',
  csharp: 'C#',
  cpp: 'C++',
  c: 'C',
}

function getLanguageDisplayName(language: string) {
  if (!language) return 'Plain'
  if (language in languageNameMap) return languageNameMap[language]
  return language.charAt(0).toUpperCase() + language.slice(1)
}

// LaTeX preprocessing: convert \[...\] and \(...\) to $$ and $ delimiters
function preprocessLaTeX(content: string) {
  if (typeof content !== 'string') return content
  return content
    .replace(/\\\[(.*?)\\\]/gs, (_, eq) => `$$${eq}$$`)
    .replace(/\\\((.*?)\\\)/gs, (_, eq) => `$${eq}$`)
}

function CodeBlock({
  language,
  children,
}: {
  language: string
  children: string
}) {
  const { copied, copyToClipboard } = useClipboard()
  const [isSVG, setIsSVG] = useState(true)

  // ECharts rendering
  if (language === 'echarts') {
    try {
      const option = JSON.parse(children)
      return <EChartsBlock option={option} />
    } catch {
      // Fall through to regular code block
    }
  }

  // Mermaid rendering (with SVG/Code toggle)
  if (language === 'mermaid') {
    return (
      <div className="my-3">
        <div className="flex items-center justify-between bg-gray-800 px-4 py-2 text-xs rounded-t-lg">
          <span className="text-gray-400">Mermaid</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSVG(!isSVG)}
              className="text-gray-500 hover:text-gray-300 transition-colors"
            >
              {isSVG ? 'Code' : 'Diagram'}
            </button>
            <button
              onClick={() => copyToClipboard(children)}
              className="text-gray-500 hover:text-gray-300 transition-colors"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
        {isSVG ? (
          <Flowchart code={children} />
        ) : (
          <SyntaxHighlighter
            language="text"
            style={atomOneDark}
            customStyle={{
              margin: 0,
              padding: '1rem',
              background: '#1a1b26',
              fontSize: '13px',
              borderRadius: '0 0 8px 8px',
            }}
          >
            {children}
          </SyntaxHighlighter>
        )}
      </div>
    )
  }

  // SVG rendering
  if (language === 'svg' || (language === 'xml' && children.trim().startsWith('<svg'))) {
    return <SVGRenderer content={children} />
  }

  const displayName = getLanguageDisplayName(language)

  return (
    <div className="relative group rounded-lg overflow-hidden my-3">
      <div className="flex items-center justify-between bg-gray-800 px-4 py-2 text-xs">
        <span className="text-gray-400">{displayName}</span>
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
        showLineNumbers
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
  return (
    <Suspense
      fallback={
        <div className="bg-gray-800 rounded-lg p-8 text-center text-gray-500 text-sm">
          Loading chart...
        </div>
      }
    >
      <div className="bg-gray-800/50 rounded-lg p-4 my-3">
        <LazyReactECharts option={option} notMerge={true} style={{ height: '300px' }} />
      </div>
    </Suspense>
  )
}

// Security: rehype plugin to remove dangerous ref attributes
function rehypeRemoveRefs() {
  return (tree: any) => {
    const iterate = (node: any) => {
      if (
        node.type === 'element' &&
        !node.properties?.src &&
        node.properties?.ref &&
        typeof node.properties.ref === 'string' &&
        node.properties.ref.startsWith('{') &&
        node.properties.ref.endsWith('}')
      ) {
        delete node.properties.ref
      }
      if (node.children) node.children.forEach(iterate)
    }
    tree.children.forEach(iterate)
  }
}

interface MarkdownProps {
  content: string
  className?: string
}

export const Markdown = memo(function Markdown({ content, className }: MarkdownProps) {
  const processedContent = useMemo(() => preprocessLaTeX(content), [content])

  return (
    <ErrorBoundary resetKey={content}>
      <div className={className}>
        <ReactMarkdown
          remarkPlugins={[RemarkGfm, RemarkMath, RemarkBreaks]}
          rehypePlugins={[RehypeKatex, RehypeRaw, rehypeRemoveRefs]}
          disallowedElements={['script', 'iframe', 'head', 'html', 'meta', 'link', 'style', 'body']}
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
            a({ href, children, node, ...props }) {
              // abbr link support
              if (href && href.startsWith('abbr:')) {
                const hiddenText = decodeURIComponent(href.split('abbr:')[1])
                return (
                  <abbr
                    className="underline decoration-dashed decoration-blue-500 cursor-pointer"
                    title={hiddenText}
                  >
                    {children}
                  </abbr>
                )
              }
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
            video({ node, ...props }) {
              const srcs = node?.children
                ?.filter((child: any) => 'properties' in child)
                .map((child: any) => child.properties?.src)
                .filter(Boolean) || []
              if (srcs.length === 0) return null
              return (
                <video
                  src={srcs[0]}
                  controls
                  className="max-w-full rounded-lg my-2"
                  {...props}
                />
              )
            },
            audio({ node, ...props }) {
              const srcs = node?.children
                ?.filter((child: any) => 'properties' in child)
                .map((child: any) => child.properties?.src)
                .filter(Boolean) || []
              if (srcs.length === 0) return null
              return (
                <audio
                  src={srcs[0]}
                  controls
                  preload="auto"
                  className="my-2"
                  {...props}
                />
              )
            },
          }}
        >
          {processedContent}
        </ReactMarkdown>
      </div>
    </ErrorBoundary>
  )
})

class ErrorBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; resetKey?: string }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  static getDerivedStateFromProps(
    props: { resetKey?: string },
    state: { hasError: boolean; prevResetKey?: string },
  ) {
    if (props.resetKey !== state.prevResetKey) {
      return { hasError: false, prevResetKey: props.resetKey }
    }
    return null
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
