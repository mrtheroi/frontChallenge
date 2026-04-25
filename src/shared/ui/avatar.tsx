import { cn } from '@/shared/lib'

type AvatarProps = React.HTMLAttributes<HTMLDivElement> & {
  name: string
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return (parts[0] ?? '').slice(0, 2).toUpperCase()
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export function Avatar({ name, className, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full bg-blue-100',
        className,
      )}
      aria-label={name}
      {...props}
    >
      <span className="text-xs font-semibold text-blue-700">{initialsFrom(name)}</span>
    </div>
  )
}
