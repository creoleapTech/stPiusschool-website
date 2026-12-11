import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from "react"
import { Calendar, Award, X, ChevronLeft, ChevronRight, Trophy } from "lucide-react"
import { useCmsCollection, resolveCmsAssetUrl, type CmsCollectionEntry } from '../../lib/useCmsCollection'

export const Route = createFileRoute('/highlights')({
  component: HighlightsPage,
})

const ACADEMIC_YEAR = "2026-27"
const FALLBACK_IMAGE = "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/culturals.jpg"

/**
 * Default content. Replace image URLs with your real uploads.
 * Once the CMS collection "highlights" has entries, those are shown instead.
 * Optional fields: `badge` (e.g. "State Level", "1st Place") and `featured` ("true").
 */
const highlightItems = [
  {
    id: 1,
    category: "academics",
    title: "100% Result in Board Examinations",
    description:
      "Our Std 10 batch achieved a 100% pass result, with 18 students scoring above 90%. Months of revision classes, mentoring and steady parent support made this possible.",
    date: "May 2027",
    badge: "School Record",
    featured: "true",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-board-results.jpg",
  },
  {
    id: 2,
    category: "sports",
    title: "Inter-School Football Champions",
    description:
      "The under-16 football team won the district championship, beating 14 schools over three weekends and finishing the tournament unbeaten.",
    date: "September 2026",
    badge: "District Champions",
    featured: "",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-football.jpg",
  },
  {
    id: 3,
    category: "olympiads",
    title: "National Science Olympiad Medals",
    description:
      "Six students from Std 8 and 9 earned medals at the national level, with two ranking in the top 50 across the country.",
    date: "December 2026",
    badge: "National Level",
    featured: "",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-olympiad.jpg",
  },
  {
    id: 4,
    category: "arts",
    title: "First Prize in State Music Festival",
    description:
      "Our school choir took first place in the group song category, performing an original arrangement prepared by students and teachers together.",
    date: "November 2026",
    badge: "State Level",
    featured: "",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-music.jpg",
  },
  {
    id: 5,
    category: "community",
    title: "Green Campus Recognition",
    description:
      "The school was recognised for its waste segregation, rainwater harvesting and the 500-sapling plantation drive led by the eco club.",
    date: "January 2027",
    badge: "Certified",
    featured: "",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-green-campus.jpg",
  },
  {
    id: 6,
    category: "sports",
    title: "Gold in Regional Athletics Meet",
    description:
      "Three students won gold in the 100m, long jump and 4x100m relay, and qualified for the state athletics meet.",
    date: "October 2026",
    badge: "Regional Gold",
    featured: "",
    image: "https://schoolpress-cms.creoleaptech.workers.dev/api/assets/st-pius/achievement-athletics.jpg",
  },
]

const categories = [
  { id: "all", label: "All" },
  { id: "academics", label: "Academics" },
  { id: "sports", label: "Sports" },
  { id: "olympiads", label: "Olympiads" },
  { id: "arts", label: "Arts & Culture" },
  { id: "community", label: "Community" },
]

interface HighlightItem {
  id: number | string
  category: string
  title: string
  description: string
  date: string
  badge: string
  featured: string
  image: string
}

function HighlightsPage() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [showFloatingBar, setShowFloatingBar] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)

  const rawCmsItems = useCmsCollection<HighlightItem>(
    'highlights',
    highlightItems as HighlightItem[],
    (entry: CmsCollectionEntry) => ({
      id: entry.id,
      category: (entry.data.category || entry.data.category_id || '').trim().toLowerCase(),
      title: entry.data.title || entry.data.album || 'Untitled Highlight',
      description: entry.data.description || '',
      date: entry.data.date || '',
      badge: entry.data.badge || '',
      featured: entry.data.featured || '',
      image: resolveCmsAssetUrl(entry.data.image) || FALLBACK_IMAGE,
    })
  )

  const cmsItems = rawCmsItems.length > 0 ? rawCmsItems : (highlightItems as HighlightItem[])
  const usingFallback = rawCmsItems.length === 0

  // Add any category created in the CMS that isn't in the default list
  const allCategories = [...categories]
  const known = new Set(allCategories.map((c) => c.id))
  cmsItems.forEach((item) => {
    if (item.category && !known.has(item.category)) {
      known.add(item.category)
      const formattedLabel = item.category
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
      allCategories.push({ id: item.category, label: formattedLabel })
    }
  })

  const filteredItems =
    activeCategory === "all" ? cmsItems : cmsItems.filter((i) => i.category === activeCategory)

  // Featured highlight is only pulled out on the "All" view
  const featured =
    activeCategory === "all"
      ? cmsItems.find((i) => String(i.featured).trim().toLowerCase() === "true")
      : undefined
  const gridItems = featured ? filteredItems.filter((i) => i.id !== featured.id) : filteredItems

  const openItem = (item: HighlightItem) => {
    const idx = filteredItems.findIndex((i) => i.id === item.id)
    if (idx >= 0) setSelectedIndex(idx)
  }

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setSelectedIndex((p) => (p === null || p === 0 ? filteredItems.length - 1 : p - 1))
  }
  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setSelectedIndex((p) => (p === null || p === filteredItems.length - 1 ? 0 : p + 1))
  }
  const handleClose = () => setSelectedIndex(null)

  // Lock body scroll while the lightbox is open
  useEffect(() => {
    document.body.style.overflow = selectedIndex !== null ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [selectedIndex])

  // Keyboard controls
  useEffect(() => {
    if (selectedIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose()
      if (e.key === "ArrowLeft") handlePrev()
      if (e.key === "ArrowRight") handleNext()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedIndex, filteredItems.length])

  // Show floating filter bar once the main filters scroll away
  useEffect(() => {
    const node = filterRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowFloatingBar(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-80px 0px 0px 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const selected = selectedIndex !== null ? filteredItems[selectedIndex] : null

  const FilterButtons = ({ floating }: { floating?: boolean }) => (
    <>
      {allCategories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => {
            setActiveCategory(cat.id)
            setSelectedIndex(null)
          }}
          data-cms={`highlights:category_${cat.id}:label`}
          data-cms-label={`Category: ${cat.label}`}
          className={
            floating
              ? `shrink-0 snap-center whitespace-nowrap px-4 py-1.5 sm:px-5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                  activeCategory === cat.id
                    ? "bg-indigo-700 text-white shadow-md shadow-indigo-500/25 scale-105"
                    : "bg-white/50 text-gray-700 hover:bg-white/80 hover:text-indigo-700 border border-gray-200/50"
                }`
              : `shrink-0 whitespace-nowrap px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-sm md:text-base font-medium transition-all duration-300 ${
                  activeCategory === cat.id
                    ? "bg-indigo-700 text-white shadow-md scale-105"
                    : "bg-transparent text-gray-700 hover:bg-gray-100 hover:text-indigo-700"
                }`
          }
        >
          {cat.label}
        </button>
      ))}
    </>
  )

  return (
    <div className="min-h-screen bg-gray-50/70 relative" data-cms-page="highlights">
      {/* Floating filter bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-[90] transition-all duration-500 ease-out ${
          showFloatingBar ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-full bg-white/60 backdrop-blur-xl border-b border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide snap-x snap-mandatory">
              <FilterButtons floating />
            </div>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-950 via-indigo-950 to-blue-900 text-white py-16 md:py-20 pt-28 md:pt-36 overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          {/* Icon stays outside the editable span so CMS edits never overwrite it */}
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-sm font-medium text-blue-100 mb-6">
            <Trophy size={16} className="text-amber-300" />
            <span data-cms="highlights:year" data-cms-label="Academic Year Badge">
              {`Academic Year ${ACADEMIC_YEAR}`}
            </span>
          </span>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-5">
            <span
              className="bg-gradient-to-r from-blue-200 via-white to-cyan-200 bg-clip-text text-transparent"
              data-cms="highlights:title"
              data-cms-label="Hero Title"
            >
              Highlights
            </span>
          </h1>
          <p
            className="text-xl md:text-2xl text-blue-200/90 max-w-4xl mx-auto font-light"
            data-cms="highlights:subtitle"
            data-cms-label="Hero Subtitle / Description"
          >
            Celebrating the wins, milestones and hard work of our students and teachers at St. Pius X High School
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          {/* Filters */}
          <div ref={filterRef} className="flex justify-center mb-12 md:mb-16 w-full px-2 sm:px-0">
            <div className="flex flex-wrap justify-center gap-2 md:gap-3 p-1.5 sm:p-2 bg-white/80 backdrop-blur-md rounded-[2rem] shadow-lg border border-slate-200/50 w-full max-w-fit">
              <FilterButtons />
            </div>
          </div>

          {/* Featured highlight */}
          {featured && (
            <article
              onClick={() => openItem(featured)}
              className="group grid md:grid-cols-2 mb-10 md:mb-14 overflow-hidden rounded-3xl bg-white shadow-xl border border-slate-200/60 cursor-pointer"
            >
              <div className="relative bg-black aspect-[4/3] md:aspect-auto md:min-h-[360px] overflow-hidden">
                <img src={featured.image} alt="" className="absolute inset-0 w-full h-full object-cover blur-xl opacity-50 scale-110" />
                <img
                  src={featured.image}
                  alt={featured.title}
                  data-cms-src={usingFallback ? `highlights:item_${featured.id}:image` : undefined}
                  data-cms-label={usingFallback ? `Featured Image (${featured.title})` : undefined}
                  className="relative z-10 w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-7 sm:p-10">
                {featured.badge && (
                  <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-sm font-semibold">
                    <Award size={15} />
                    <span
                      data-cms={usingFallback ? `highlights:item_${featured.id}:badge` : undefined}
                      data-cms-label={usingFallback ? `Featured Badge` : undefined}
                    >
                      {featured.badge}
                    </span>
                  </span>
                )}
                <h2
                  className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight"
                  data-cms={usingFallback ? `highlights:item_${featured.id}:title` : undefined}
                  data-cms-label={usingFallback ? `Featured Title` : undefined}
                >
                  {featured.title}
                </h2>
                <p
                  className="text-base md:text-lg text-slate-600 leading-relaxed"
                  data-cms={usingFallback ? `highlights:item_${featured.id}:description` : undefined}
                  data-cms-type={usingFallback ? "textarea" : undefined}
                  data-cms-label={usingFallback ? `Featured Description` : undefined}
                >
                  {featured.description}
                </p>
                {featured.date && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Calendar size={15} />
                    <span
                      data-cms={usingFallback ? `highlights:item_${featured.id}:date` : undefined}
                      data-cms-label={usingFallback ? `Featured Date` : undefined}
                    >
                      {featured.date}
                    </span>
                  </div>
                )}
              </div>
            </article>
          )}

          {/* Highlight cards: image, title and description always visible */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {gridItems.map((item) => (
              <article
                key={item.id}
                onClick={() => openItem(item)}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg border border-slate-200/60 cursor-pointer hover:shadow-xl transition-shadow duration-300"
              >
                <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
                  <img src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover blur-xl opacity-50 scale-110" />
                  <img
                    src={item.image}
                    alt={item.title}
                    data-cms-src={usingFallback ? `highlights:item_${item.id}:image` : undefined}
                    data-cms-label={usingFallback ? `Highlight ${item.id} Image` : undefined}
                    className="relative z-10 w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                  {item.badge && (
                    <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-indigo-800 text-xs font-semibold shadow">
                      <Award size={13} />
                      <span
                        data-cms={usingFallback ? `highlights:item_${item.id}:badge` : undefined}
                        data-cms-label={usingFallback ? `Highlight ${item.id} Badge` : undefined}
                      >
                        {item.badge}
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2.5 p-5 sm:p-6 flex-1">
                  <h3
                    className="text-xl font-bold text-slate-900 leading-snug"
                    data-cms={usingFallback ? `highlights:item_${item.id}:title` : undefined}
                    data-cms-label={usingFallback ? `Highlight ${item.id} Title` : undefined}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="text-slate-600 text-[15px] leading-relaxed line-clamp-3"
                    data-cms={usingFallback ? `highlights:item_${item.id}:description` : undefined}
                    data-cms-type={usingFallback ? "textarea" : undefined}
                    data-cms-label={usingFallback ? `Highlight ${item.id} Description` : undefined}
                  >
                    {item.description}
                  </p>
                  {item.date && (
                    <div className="mt-auto pt-3 flex items-center gap-1.5 text-sm text-slate-500">
                      <Calendar size={14} />
                      <span
                        data-cms={usingFallback ? `highlights:item_${item.id}:date` : undefined}
                        data-cms-label={usingFallback ? `Highlight ${item.id} Date` : undefined}
                      >
                        {item.date}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <p className="text-xl">No highlights added in this category yet.</p>
              <p className="mt-2">Try selecting another category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-xl select-none" onClick={handleClose}>
          <div
            className="flex-shrink-0 flex items-center justify-between px-4 sm:px-8 py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              {selected.badge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/15 text-amber-200 border border-amber-300/20">
                  <Award size={13} />
                  {selected.badge}
                </span>
              )}
              {filteredItems.length > 1 && (
                <span className="text-xs sm:text-sm font-medium text-gray-400">
                  {(selectedIndex as number) + 1} of {filteredItems.length}
                </span>
              )}
            </div>
            <button
              onClick={handleClose}
              className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white border border-white/15 transition-all active:scale-95"
              title="Close (Esc)"
              aria-label="Close"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {filteredItems.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="fixed left-2 sm:left-4 md:left-6 top-1/2 -translate-y-1/2 z-40 p-2.5 sm:p-3.5 rounded-full bg-black/60 hover:bg-black/85 text-white/70 hover:text-white border border-white/15 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
                aria-label="Previous"
              >
                <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>
              <button
                onClick={handleNext}
                className="fixed right-2 sm:right-4 md:right-6 top-1/2 -translate-y-1/2 z-40 p-2.5 sm:p-3.5 rounded-full bg-black/60 hover:bg-black/85 text-white/70 hover:text-white border border-white/15 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
                aria-label="Next"
              >
                <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>
            </>
          )}

          <div className="flex-1 w-full overflow-y-auto px-4 sm:px-12 md:px-20 py-2 sm:py-6" onClick={handleClose}>
            <div
              className="w-full max-w-4xl mx-auto flex flex-col items-center pb-12"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selected.image}
                alt={selected.title}
                className="max-w-full max-h-[55vh] sm:max-h-[62vh] object-contain rounded-2xl shadow-2xl ring-1 ring-white/10"
              />
              <div className="w-full mt-6 flex flex-col items-center text-center gap-3">
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight">{selected.title}</h3>
                {selected.date && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 border border-white/10 text-xs sm:text-sm">
                    <Calendar size={14} className="text-blue-400" />
                    <span>{selected.date}</span>
                  </div>
                )}
                {selected.description && (
                  <div className="w-full bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 text-left shadow-lg mt-2">
                    <p className="text-sm sm:text-base md:text-lg text-gray-200 leading-relaxed whitespace-pre-line select-text">
                      {selected.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}