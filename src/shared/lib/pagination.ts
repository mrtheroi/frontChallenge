/**
 * Returns the list of page numbers to render in a paginator with ellipses.
 * Example: getVisiblePages(5, 10) → [1, '...', 4, 5, 6, '...', 10]
 */
export function getVisiblePages(current: number, total: number): Array<number | '...'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: Array<number | '...'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push('...')
  for (let i = start; i <= end; i++) pages.push(i)
  if (end < total - 1) pages.push('...')
  pages.push(total)

  return pages
}
