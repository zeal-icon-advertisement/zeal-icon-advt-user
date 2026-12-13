import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PHOTOGRAPHY_CATEGORIES, VIDEOGRAPHY_CATEGORIES } from '../lib/navigation'
import { getYouTubeVideoId } from '../lib/youtube'
import GalleryLightbox from '../components/photography/GalleryLightbox'
import FolderGalleryImage from '../components/photography/FolderGalleryImage'
import CategoryFilter from '../components/ui/CategoryFilter'
import Reveal from '../components/ui/Reveal'
import { getPhotographyFolderImages } from '../lib/photographyImages'

const MEDIA_FILTERS = [
  { name: 'Photos', slug: 'photos' },
  { name: 'Videos', slug: 'videos' },
]

const MEDIA_TYPES = { photos: 'photo', videos: 'video' }

export default function PhotographyPage({ initialMediaType = 'all' }) {
  const [params, setParams] = useSearchParams()
  const isVideography = initialMediaType === 'videos'
  const categories = isVideography ? VIDEOGRAPHY_CATEGORIES : PHOTOGRAPHY_CATEGORIES
  const requestedCategory = params.get('category')
  const initialCategory = categories.some((category) => category.slug === requestedCategory)
    ? requestedCategory
    : categories[0].slug
  const initialCategoryData = categories.find((category) => category.slug === initialCategory)
  const requestedSubItem = params.get('subItem')
  const initialSubItem = initialCategoryData.subItems.some((item) => item.slug === requestedSubItem)
    ? requestedSubItem
    : initialCategoryData.subItems[0].slug
  const [openCategory, setOpenCategory] = useState(null)
  const [activeCategory, setActiveCategory] = useState(initialCategory)
  const [activeSubItem, setActiveSubItem] = useState(initialSubItem)
  const [activeMediaType, setActiveMediaType] = useState(initialMediaType)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const currentCategory =
    categories.find((category) => category.slug === activeCategory) || categories[0]

  const currentSubItem =
    currentCategory.subItems.find((item) => item.slug === activeSubItem) || currentCategory.subItems[0]

  const folderImages = useMemo(
    () => (!isVideography ? getPhotographyFolderImages(currentCategory.slug, currentSubItem.slug) : []),
    [currentCategory.slug, currentSubItem.slug, isVideography],
  )

  const mediaItems = useMemo(
    () => [
      ...(!isVideography
        ? (folderImages.length ? folderImages : currentSubItem.gallery).map((image, index) => {
            const item = typeof image === 'string' ? { src: image, orientation: 'landscape' } : image
            return {
              id: `${currentSubItem.slug}-photo-${index}`,
              type: 'photo',
              src: item.src,
              orientation: item.orientation || currentSubItem.gallery[index]?.orientation || 'landscape',
              title: item.filename || item.alt || `${currentSubItem.name} portfolio image ${index + 1}`,
              alt: item.alt || '',
              attribution: item.attribution,
              isFolderImage: Boolean(folderImages.length),
            }
          })
        : []),
      ...(currentSubItem.videos || []).map((video) => {
        const youtubeId = getYouTubeVideoId(video.videoUrl)
        return {
          ...video,
          thumbnailUrl:
            video.thumbnailUrl ||
            (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : undefined),
        }
      }),
    ],
    [currentSubItem, folderImages, isVideography],
  )

  const visibleMedia = useMemo(
    () =>
      activeMediaType === 'all'
        ? mediaItems
        : mediaItems.filter((item) => item.type === MEDIA_TYPES[activeMediaType]),
    [activeMediaType, mediaItems],
  )

  const galleryRows = useMemo(
    () =>
      ['photo', 'video'].flatMap((type) =>
        ['landscape', 'portrait']
          .map((orientation) => ({
            type,
            orientation,
            items: visibleMedia
              .filter((item) => item.type === type && item.orientation === orientation)
              .map((item) => ({ item, index: visibleMedia.indexOf(item) })),
          }))
          .filter((row) => row.items.length),
      ),
    [visibleMedia],
  )

  function setSelection(categorySlug, subSlug) {
    const next = new URLSearchParams(params)
    next.set('category', categorySlug)
    next.set('subItem', subSlug)
    setParams(next, { replace: true })
    setActiveCategory(categorySlug)
    setActiveSubItem(subSlug)
    setOpenCategory(null)
    setLightboxIndex(null)
  }

  function handleCategoryHover(categorySlug) {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) return
    setOpenCategory(categorySlug)
  }

  return (
    <>
      <section className="container-site py-16 md:py-24">
        <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[0.95] md:text-7xl">
          {isVideography ? 'Videography' : 'Photography & Videography'}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-muted md:text-lg">
          {isVideography
            ? 'Wedding films and behind-the-scenes stories across movies, webseries, and music videos.'
            : 'Weddings & Celebrations, Commercial, Fashion & Lifestyle, Hospitality, Real Estate, Corporate, Podcast, Healthcare, and Education — curated, not catalogued.'}
        </p>

        <div className="mt-10">
          <div className="flex flex-wrap gap-2 md:gap-3">
            {categories.map((category) => {
              const selected = activeCategory === category.slug
              const open = openCategory === category.slug

              return (
                <div
                  key={category.slug}
                  className="relative inline-block pb-2"
                  onMouseEnter={() => {
                    if (!isVideography) handleCategoryHover(category.slug)
                  }}
                  onMouseLeave={(event) => {
                    if (isVideography) return
                    const next = event.relatedTarget
                    if (next instanceof Node && event.currentTarget.contains(next)) return
                    setOpenCategory((value) => (value === category.slug ? null : value))
                  }}
                  onFocus={() => {
                    if (!isVideography) handleCategoryHover(category.slug)
                  }}
                  onBlur={(event) => {
                    if (isVideography) return
                    const next = event.relatedTarget
                    if (next instanceof Node && event.currentTarget.contains(next)) return
                    setOpenCategory((value) => (value === category.slug ? null : value))
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIndex(null)
                      if (isVideography) {
                        if (!selected) {
                          setActiveCategory(category.slug)
                          setActiveSubItem(category.subItems[0].slug)
                        }
                        return
                      }
                      setOpenCategory(open ? null : category.slug)
                      if (!selected) {
                        setActiveCategory(category.slug)
                        setActiveSubItem(category.subItems[0].slug)
                      }
                    }}
                    className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.08em] transition duration-300 ${
                      selected
                        ? 'border-accent bg-accent/8 text-fg'
                        : 'border-line bg-elevated text-muted hover:border-accent/50 hover:text-fg'
                    }`}
                  >
                    {category.name}
                  </button>

                  {open && !isVideography ? (
                    <div className="glass glass-strong absolute left-0 top-full z-30 w-[min(18rem,80vw)] rounded border border-line bg-elevated p-2 shadow-[0_20px_50px_rgba(0,0,0,0.22)] pointer-events-auto" style={{ marginTop: 0 }}>
                      {category.subItems.map((item) => {
                        const isSelected = activeSubItem === item.slug && activeCategory === category.slug
                        return (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => setSelection(category.slug, item.slug)}
                            className={`flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition duration-300 ${
                              isSelected ? 'glass-inner bg-soft text-fg' : 'glass-inner text-muted hover:bg-soft hover:text-fg'
                            }`}
                          >
                            <span>{item.name}</span>
                            <span aria-hidden="true" className="text-subtle">→</span>
                          </button>
                        )
                      })}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="container-site pb-24">
        {isVideography ? (
          <div className="mb-6">
            <CategoryFilter
              categories={currentCategory.subItems}
              active={activeSubItem}
              onChange={(slug) => {
                setActiveSubItem(slug)
                setLightboxIndex(null)
              }}
              label={`${currentCategory.name} sections`}
              includeAll={false}
            />
          </div>
        ) : null}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-subtle">Selected focus</p>
            <h2 className="mt-2 font-display text-3xl leading-none md:text-5xl">
              {currentCategory.name} / {currentSubItem.name}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted md:text-right">
            {isVideography
              ? 'Internet-sourced demo media; creator and license credits are linked with each item.'
              : 'Sample frames for this stream, designed to show the visual language and service depth.'}
          </p>
        </div>

        {!isVideography ? (
          <div className="mb-6">
            <CategoryFilter
              categories={MEDIA_FILTERS}
              active={activeMediaType}
              onChange={(type) => {
                setActiveMediaType(type)
                setLightboxIndex(null)
              }}
              label="Gallery media type"
            />
          </div>
        ) : null}

        {galleryRows.length ? (
          <div className="space-y-4">
            {galleryRows.map((row) => (
              <div
                key={`${row.type}-${row.orientation}`}
                className={
                  row.orientation === 'landscape'
                    ? 'grid grid-cols-1 gap-2 sm:grid-cols-2'
                    : 'flex justify-center'
                }
              >
                {row.items.map(({ item, index }, itemIndex) => (
                  <Reveal
                    key={item.id}
                    className={row.orientation === 'portrait' ? 'w-full max-w-md' : 'min-w-0'}
                    delay={itemIndex * 70}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`Open ${item.type === 'video' ? 'video' : 'photo'}: ${item.title}`}
                      className="glass group relative block w-full overflow-hidden border border-line bg-soft text-left focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {item.type === 'photo' && item.isFolderImage ? (
                        <FolderGalleryImage
                          src={item.src}
                          alt={item.alt}
                          orientation={row.orientation}
                        />
                      ) : (
                        <span
                          className={`glass-inner relative block overflow-hidden bg-soft ${
                            row.orientation === 'landscape' ? 'aspect-3/2' : 'aspect-3/4'
                          }`}
                        >
                          <img
                            src={item.type === 'video' ? item.thumbnailUrl : item.src}
                            alt={item.type === 'video' ? '' : item.alt || ''}
                            loading="lazy"
                            decoding="async"
                            className="photo-zoom block h-full w-full object-contain"
                          />
                        </span>
                      )}
                      {item.type === 'video' ? (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10">
                          <span className="glass-dark flex size-12 items-center justify-center rounded-full border border-white/75 bg-black/40 text-white transition group-hover:scale-110">
                            <span aria-hidden="true" className="ml-1 border-y-[6px] border-y-transparent border-l-[9px] border-l-current" />
                          </span>
                        </span>
                      ) : null}
                    </button>
                    {item.attribution ? (
                      <p className="mt-2 text-xs text-subtle">
                        <a
                          href={item.attribution.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-line underline-offset-2 hover:text-fg"
                        >
                          {item.attribution.author}
                        </a>
                        {' · '}
                        <a
                          href={item.attribution.licenseUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-line underline-offset-2 hover:text-fg"
                        >
                          {item.attribution.license}
                        </a>
                      </p>
                    ) : null}
                  </Reveal>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted">
            {currentCategory.slug === 'behind-the-scenes'
              ? `No ${currentSubItem.name.toLowerCase()} behind-the-scenes videos added yet.`
              : `No ${activeMediaType} in this selection yet.`}
          </p>
        )}
      </section>
      {lightboxIndex !== null ? (
        <GalleryLightbox items={visibleMedia} index={lightboxIndex} setIndex={setLightboxIndex} />
      ) : null}
    </>
  )
}
