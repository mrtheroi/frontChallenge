export const CATEGORIES = ['sports', 'finance', 'movies'] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  sports: 'Sports',
  finance: 'Finance',
  movies: 'Movies',
}

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value)
}
