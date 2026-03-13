import { useClipboard } from '@/hooks/useClipboard'

interface SVGBtnProps {
  svgContent: string
}

export function SVGBtn({ svgContent }: SVGBtnProps) {
  const { copied, copyToClipboard } = useClipboard()

  return (
    <button
      onClick={() => copyToClipboard(svgContent)}
      className="text-xs text-gray-500 hover:text-gray-300 px-2 py-1 rounded hover:bg-gray-800 transition-colors"
    >
      {copied ? 'Copied!' : 'Copy SVG'}
    </button>
  )
}

interface SVGRendererProps {
  content: string
}

export function SVGRenderer({ content }: SVGRendererProps) {
  return (
    <div className="relative group">
      <div
        className="bg-gray-800/50 rounded-lg p-4 overflow-auto"
        dangerouslySetInnerHTML={{ __html: content }}
      />
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <SVGBtn svgContent={content} />
      </div>
    </div>
  )
}
