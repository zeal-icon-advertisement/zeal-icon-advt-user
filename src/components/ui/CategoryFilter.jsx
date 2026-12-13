export default function CategoryFilter({
  categories,
  active,
  onChange,
  label = 'Photography categories',
  includeAll = true,
}) {
  const items = includeAll ? [{ name: 'All', slug: 'all' }, ...categories] : categories

  return (
    <div
      className="category-filter-scroll scrollbar-none flex min-w-0 gap-2 overflow-x-auto border-b border-line pb-3 sm:gap-3"
      role="group"
      aria-label={label}
    >
      {items.map((item) => {
        const selected = active === item.slug
        return (
          <button
            key={item.slug}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(item.slug)}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-2 text-left text-[0.68rem] font-semibold uppercase tracking-[0.06em] transition duration-300 sm:text-[0.72rem] ${
              selected
                ? 'border-accent text-fg'
                : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {item.name}
          </button>
        )
      })}
    </div>
  )
}
