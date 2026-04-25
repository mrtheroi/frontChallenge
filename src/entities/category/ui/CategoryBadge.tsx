import { cn } from '@/shared/lib'

import { CATEGORY_LABELS, type Category } from '../model/categories'

const styles: Record<Category, string> = {
  sports: 'bg-pink-50 text-pink-700 border-pink-200/60',
  finance: 'bg-amber-50 text-amber-700 border-amber-200/60',
  movies: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
}

type CategoryBadgeProps = {
  category: Category
  className?: string
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        styles[category],
        className,
      )}
    >
      {CATEGORY_LABELS[category]}
    </span>
  )
}
