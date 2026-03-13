import { cn } from '@/utils/cn'

interface PlaceholderProps {
  value?: string
  className?: string
}

export function Placeholder({
  value = 'Type your prompt here. Press "/" to insert blocks or "{" to insert variables.',
  className,
}: PlaceholderProps) {
  return (
    <div
      className={cn(
        'absolute top-3 left-3 text-gray-500 text-sm pointer-events-none select-none',
        className,
      )}
    >
      {value}
    </div>
  )
}
