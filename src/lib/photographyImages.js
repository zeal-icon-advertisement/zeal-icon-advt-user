const imageModules = import.meta.glob('../assets/photography/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function toPhotographySlug(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function naturalCompare([firstPath], [secondPath]) {
  return firstPath.localeCompare(secondPath, undefined, { numeric: true, sensitivity: 'base' })
}

export function getPhotographyFolderImages(category, subCategory) {
  const folder = `../assets/photography/${toPhotographySlug(category)}/${toPhotographySlug(subCategory)}/`

  return Object.entries(imageModules)
    .filter(([path]) => path.startsWith(folder))
    .sort(naturalCompare)
    .map(([path, src], index) => ({
      id: `folder-${path}`,
      src,
      filename: path.split('/').at(-1),
      index,
    }))
}
