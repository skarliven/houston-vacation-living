import { createFileRoute } from '@tanstack/react-router'
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react'

export const Route = createFileRoute('/')({
  component: AtlasGuide,
})

// ─── Types ────────────────────────────────────────────────────────────────────

type CheckItem = { id: string; text: string; note?: string }
type CheckCategory = { title: string; emoji: string; items: CheckItem[] }
type TableCol = { header: string; key: string }
type TableRow = Record<string, ReactNode>

// ─── Floral SVG Accents ───────────────────────────────────────────────────────

function Flower({
  className = '',
  size = 80,
}: {
  className?: string
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="40"
          cy="22"
          rx="7"
          ry="15"
          fill="currentColor"
          opacity="0.35"
          transform={`rotate(${deg} 40 40)`}
        />
      ))}
      <circle cx="40" cy="40" r="9" fill="currentColor" opacity="0.6" />
      <circle cx="40" cy="40" r="5" fill="currentColor" opacity="0.85" />
    </svg>
  )
}

function LeafAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      width="120"
      height="60"
      viewBox="0 0 120 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M10 50 Q30 5 60 10 Q90 15 110 50"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        opacity="0.3"
      />
      <path
        d="M30 45 Q45 20 60 10"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        opacity="0.2"
      />
      <path
        d="M90 45 Q75 20 60 10"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        opacity="0.2"
      />
    </svg>
  )
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])

  return { ref, visible }
}

// ─── Layout Primitives ────────────────────────────────────────────────────────

function RevealDiv({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const { ref, visible } = useReveal()
  return (
    <div
      ref={ref}
      className={`${visible ? 'reveal-visible' : 'reveal-hidden'} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  )
}

function SectionCard({
  id,
  children,
  className = '',
}: {
  id: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`mb-16 scroll-mt-20 ${className}`}>
      {children}
    </section>
  )
}

function SectionHeader({
  icon,
  title,
  subtitle,
  color = 'sage',
}: {
  icon: string
  title: string
  subtitle?: string
  color?: 'sage' | 'sky' | 'gold'
}) {
  const bg = {
    sage: 'bg-sage-100 text-sage-700',
    sky: 'bg-sky-100 text-sky-700',
    gold: 'bg-gold-100 text-gold-700',
  }[color]

  return (
    <RevealDiv className="mb-8">
      <div className="flex items-center gap-4 mb-3">
        <div className={`text-3xl w-14 h-14 flex items-center justify-center rounded-2xl ${bg} shadow-sm`}>
          {icon}
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 leading-tight">
            {title}
          </h2>
          {subtitle && <p className="text-gray-500 mt-0.5 text-sm">{subtitle}</p>}
        </div>
      </div>
      <div className={`h-1 w-20 rounded-full ${color === 'sage' ? 'bg-sage-300' : color === 'sky' ? 'bg-sky-300' : 'bg-gold-300'}`} />
    </RevealDiv>
  )
}

// ─── Encouraging Note ─────────────────────────────────────────────────────────

function EncouragingNote({
  emoji,
  title,
  body,
  color = 'sage',
}: {
  emoji: string
  title: string
  body: string
  color?: 'sage' | 'sky' | 'gold'
}) {
  const palette = {
    sage: 'bg-sage-50 border-sage-200 text-sage-800',
    sky: 'bg-sky-50 border-sky-200 text-sky-800',
    gold: 'bg-gold-50 border-gold-200 text-gold-800',
  }[color]

  return (
    <RevealDiv>
      <div className={`rounded-2xl border-2 p-5 my-8 relative overflow-hidden ${palette}`}>
        <Flower
          className={`absolute -right-4 -bottom-4 opacity-10 ${color === 'sage' ? 'text-sage-600' : color === 'sky' ? 'text-sky-600' : 'text-gold-600'}`}
          size={90}
        />
        <p className="text-2xl mb-2">{emoji}</p>
        <p className="font-semibold text-base mb-1">{title}</p>
        <p className="text-sm leading-relaxed opacity-90">{body}</p>
      </div>
    </RevealDiv>
  )
}

// ─── Interactive Checklist ────────────────────────────────────────────────────

function InteractiveChecklist({ categories }: { categories: CheckCategory[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set())

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const allItems = categories.flatMap((c) => c.items)
  const total = allItems.length
  const done = checked.size
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div>
      {/* Progress bar */}
      <div className="mb-6 p-4 bg-white rounded-2xl border border-sage-100 shadow-sm">
        <div className="flex justify-between text-sm font-medium text-sage-700 mb-2">
          <span>
            {done} of {total} completed
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-3 bg-sage-100 rounded-full overflow-hidden">
          <div
            className="h-3 bg-sage-400 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        {done === total && total > 0 && (
          <p className="mt-2 text-sage-600 text-sm font-medium text-center animate-fade-up">
            🎉 All done — you've got this!
          </p>
        )}
      </div>

      {categories.map((cat) => (
        <RevealDiv key={cat.title} className="mb-6">
          <div className="bg-white rounded-2xl border border-sage-100 shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-sage-50 border-b border-sage-100 flex items-center gap-2">
              <span>{cat.emoji}</span>
              <h3 className="font-semibold text-sage-800 text-sm">{cat.title}</h3>
            </div>
            <div className="p-4 space-y-3">
              {cat.items.map((item) => (
                <label
                  key={item.id}
                  className="checklist-item flex items-start gap-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={checked.has(item.id)}
                    onChange={() => toggle(item.id)}
                    className="mt-0.5"
                  />
                  <div
                    className={`transition-all duration-200 ${checked.has(item.id) ? 'line-through text-gray-400' : 'text-gray-700'}`}
                  >
                    <span className="text-sm">{item.text}</span>
                    {item.note && (
                      <p className="text-xs text-gray-400 mt-0.5">{item.note}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </RevealDiv>
      ))}
    </div>
  )
}

// ─── Copyable Template ────────────────────────────────────────────────────────

function CopyableTemplate({
  title,
  description,
  template,
  color = 'sky',
}: {
  title: string
  description?: string
  template: string
  color?: 'sky' | 'sage' | 'gold'
}) {
  const [copied, setCopied] = useState(false)

  const palette = {
    sky: {
      wrap: 'bg-sky-50 border-sky-200',
      header: 'bg-sky-100 border-sky-200',
      title: 'text-sky-800',
      btn: 'bg-sky-500 hover:bg-sky-600',
      pre: 'text-sky-900',
    },
    sage: {
      wrap: 'bg-sage-50 border-sage-200',
      header: 'bg-sage-100 border-sage-200',
      title: 'text-sage-800',
      btn: 'bg-sage-500 hover:bg-sage-600',
      pre: 'text-sage-900',
    },
    gold: {
      wrap: 'bg-gold-50 border-gold-200',
      header: 'bg-gold-100 border-gold-200',
      title: 'text-gold-800',
      btn: 'bg-gold-500 hover:bg-gold-600',
      pre: 'text-gold-900',
    },
  }[color]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(template)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // fallback: select text
    }
  }

  return (
    <RevealDiv>
      <div className={`rounded-2xl border overflow-hidden my-4 ${palette.wrap}`}>
        <div
          className={`px-5 py-3 border-b flex items-start justify-between gap-4 ${palette.header}`}
        >
          <div>
            <h4 className={`font-semibold text-sm ${palette.title}`}>{title}</h4>
            {description && (
              <p className="text-xs text-gray-500 mt-0.5">{description}</p>
            )}
          </div>
          <button
            onClick={handleCopy}
            className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg text-white transition-all duration-200 ${copied ? 'bg-sage-500' : palette.btn}`}
          >
            {copied ? '✓ Copied!' : 'Copy template'}
          </button>
        </div>
        <pre
          className={`px-5 py-4 text-xs leading-relaxed whitespace-pre-wrap font-sans ${palette.pre} overflow-x-auto`}
        >
          {template}
        </pre>
      </div>
    </RevealDiv>
  )
}

// ─── Comparison Table ─────────────────────────────────────────────────────────

function ComparisonTable({
  columns,
  rows,
  caption,
}: {
  columns: TableCol[]
  rows: TableRow[]
  caption?: string
}) {
  return (
    <RevealDiv>
      <div className="overflow-x-auto rounded-2xl border border-sage-100 shadow-sm my-4">
        <table className="w-full text-sm">
          {caption && (
            <caption className="text-left text-xs text-gray-400 px-4 pt-3 pb-1 caption-top">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="bg-sage-100">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="text-left px-4 py-3 font-semibold text-sage-800 whitespace-nowrap first:rounded-tl-2xl last:rounded-tr-2xl"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-t border-sage-50 ${i % 2 === 0 ? 'bg-white' : 'bg-sage-50/50'} hover:bg-sage-50 transition-colors`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-gray-700 align-top"
                  >
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </RevealDiv>
  )
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

function Tabs({
  tabs,
  color = 'gold',
}: {
  tabs: Array<{ label: string; icon?: string; content: ReactNode }>
  color?: 'gold' | 'sage' | 'sky'
}) {
  const [active, setActive] = useState(0)

  const activeStyle = {
    gold: 'bg-gold-400 text-white shadow-md',
    sage: 'bg-sage-500 text-white shadow-md',
    sky: 'bg-sky-500 text-white shadow-md',
  }[color]

  const inactiveStyle = {
    gold: 'bg-gold-100 text-gold-700 hover:bg-gold-200',
    sage: 'bg-sage-100 text-sage-700 hover:bg-sage-200',
    sky: 'bg-sky-100 text-sky-700 hover:bg-sky-200',
  }[color]

  const borderStyle = {
    gold: 'border-gold-100',
    sage: 'border-sage-100',
    sky: 'border-sky-100',
  }[color]

  return (
    <div>
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 -mx-1 px-1">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-medium whitespace-nowrap text-sm transition-all duration-200 ${
              active === i ? activeStyle : inactiveStyle
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className={`bg-white rounded-2xl p-6 border shadow-sm ${borderStyle}`}
      >
        {tabs[active].content}
      </div>
    </div>
  )
}

// ─── Sticky Nav ───────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '📋' },
  { id: 'medical', label: 'Medical', icon: '🏥' },
  { id: 'schools', label: 'Schools', icon: '🏫' },
  { id: 'insurance', label: 'Insurance', icon: '🛡️' },
  { id: 'neighborhoods', label: 'Neighborhoods', icon: '🏡' },
  { id: 'itinerary', label: 'Itinerary', icon: '🗓️' },
  { id: 'renting', label: 'Renting', icon: '🏢' },
]

function StickyNav({ active }: { active: string }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-sage-100 shadow-sm">
      <div className="max-w-5xl mx-auto px-4">
        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1 py-2 overflow-x-auto">
          <span className="text-sage-600 font-bold text-sm mr-3 whitespace-nowrap">
            🌿 Atlas's Guide
          </span>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                active === item.id
                  ? 'bg-sage-500 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-sage-50 hover:text-sage-700'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center justify-between py-3">
          <span className="text-sage-600 font-bold text-sm">
            🌿 Atlas's Guide
          </span>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="text-sage-600 text-xl"
            aria-label="Toggle menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden pb-3 grid grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-xl text-xs font-medium transition-all ${
                  active === item.id
                    ? 'bg-sage-500 text-white'
                    : 'bg-sage-50 text-sage-700'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}

// ─── Hero Section ─────────────────────────────────────────────────────────────

const CHIPS = [
  { label: 'Houston Bound 🏠', cls: 'chip-appear-1' },
  { label: 'Allergy Ready 🌿', cls: 'chip-appear-2' },
  { label: 'New Schools 🏫', cls: 'chip-appear-3' },
  { label: 'Expert Doctors 🩺', cls: 'chip-appear-4' },
  { label: 'Dream Neighborhood 🌳', cls: 'chip-appear-5' },
]

function Hero() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-sage-100 via-sage-50 to-sky-50 pt-12 pb-16">
      {/* Decorative flowers */}
      <Flower
        className="absolute top-6 left-6 text-sage-300 animate-petal opacity-50"
        size={70}
      />
      <Flower
        className="absolute bottom-6 right-8 text-gold-300 animate-float opacity-60"
        size={55}
      />
      <Flower
        className="absolute top-8 right-24 text-sky-300 opacity-40"
        size={45}
      />
      <LeafAccent className="absolute bottom-0 left-1/4 text-sage-300 opacity-30" />

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <div className="animate-fade-up">
          <p className="text-sage-500 font-medium text-sm mb-3 tracking-widest uppercase">
            A Family Resource for
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4 leading-tight">
            Houston Relocation &<br />
            <span className="text-sage-600">Allergy Planning Guide</span>
          </h1>
          <p className="text-gray-500 text-lg mb-2 max-w-xl mx-auto">
            Designed for{' '}
            <span className="font-semibold text-sage-600">Atlas</span> and
            family — a calm, step-by-step path through your Houston move.
          </p>
          <div className="mb-8" />
        </div>

        {/* Animated chips */}
        <div className="flex flex-wrap justify-center gap-2">
          {CHIPS.map((chip) => (
            <span
              key={chip.label}
              className={`${chip.cls} px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-sage-200 text-sage-700 text-sm font-medium shadow-sm`}
            >
              {chip.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Section 1: Overview ──────────────────────────────────────────────────────

const OVERVIEW_CATEGORIES: CheckCategory[] = [
  {
    title: 'Before You Leave',
    emoji: '📦',
    items: [
      {
        id: 'ov-1',
        text: 'Request complete medical records from all current providers',
        note: "Ask for paper + digital copies; include Atlas's full allergy history",
      },
      {
        id: 'ov-2',
        text: 'Get 90-day supply of all medications before moving',
        note: 'EpiPens, antihistamines, inhalers, nasal sprays',
      },
      {
        id: 'ov-3',
        text: 'Ask current allergist for a written Allergy Action Plan',
        note: 'Houston allergists will want this on the first visit',
      },
      {
        id: 'ov-4',
        text: 'Confirm insurance coverage continuity or research Texas plans',
      },
      {
        id: 'ov-5',
        text: 'Research and pre-book Houston allergist consultation',
        note: 'Texas Children\'s, Houston Methodist — book 4–6 weeks in advance',
      },
      {
        id: 'ov-6',
        text: 'Notify current school; request records forwarded to new school',
        note: 'Include 504 Plan, IEP, or any accommodations documents',
      },
      {
        id: 'ov-7',
        text: 'Research Houston neighborhoods with good air quality + green space',
      },
    ],
  },
  {
    title: 'First Week in Houston',
    emoji: '🏠',
    items: [
      { id: 'fw-1', text: 'Locate nearest emergency room and urgent care to new home' },
      {
        id: 'fw-2',
        text: 'Find a Walgreens, CVS, or HEB pharmacy near you',
        note: 'HEB has a great pharmacy and is a Houston staple',
      },
      { id: 'fw-3', text: 'Transfer prescriptions to new local pharmacy' },
      { id: 'fw-4', text: 'Complete new patient paperwork at allergist office' },
      {
        id: 'fw-5',
        text: 'Enroll Atlas in school; submit health records + allergy action plan',
      },
      { id: 'fw-6', text: 'Meet with school nurse to introduce Atlas\'s allergy profile' },
      { id: 'fw-7', text: 'Locate nearest children\'s hospital', note: 'Texas Children\'s is consistently ranked in the top 5 in the US' },
    ],
  },
  {
    title: 'First Month',
    emoji: '📅',
    items: [
      { id: 'fm-1', text: 'Attend first allergist appointment; establish care plan' },
      {
        id: 'fm-2',
        text: 'Consider allergy testing update',
        note: 'Houston allergens differ — mountain cedar, gulf coast grasses, mold spores',
      },
      { id: 'fm-3', text: 'Establish care with a Houston pediatrician' },
      { id: 'fm-4', text: 'Set up MyChart or patient portal with new providers' },
      { id: 'fm-5', text: 'Review health insurance deductible resets and coverage' },
      {
        id: 'fm-6',
        text: 'Join a local Houston allergy or parenting community (Facebook groups, Nextdoor)',
      },
      {
        id: 'fm-7',
        text: 'Identify Atlas\'s new "safe" restaurants and grocery stores',
      },
    ],
  },
]

function OverviewSection() {
  return (
    <SectionCard id="overview">
      <SectionHeader
        icon="📋"
        title="Master Relocation Checklist"
        subtitle="Track every milestone from packing to settling in"
        color="sage"
      />
      <EncouragingNote
        emoji="💚"
        title="You're already ahead of the game."
        body="Planning this carefully means Atlas is going to be set up for success in Houston. Take each item one at a time."
        color="sage"
      />
      <InteractiveChecklist categories={OVERVIEW_CATEGORIES} />
    </SectionCard>
  )
}

// ─── Section 2: Medical & Allergy ─────────────────────────────────────────────

const MEDICAL_CHECKLIST: CheckCategory[] = [
  {
    title: 'Records & Documentation',
    emoji: '📁',
    items: [
      {
        id: 'med-1',
        text: 'Complete allergy test history (IgE panel, skin prick results)',
      },
      {
        id: 'med-2',
        text: 'Written Emergency Action Plan (EAP / Anaphylaxis Action Plan)',
      },
      { id: 'med-3', text: 'Immunotherapy records (if applicable)', note: 'Vials, schedule, reactions' },
      { id: 'med-4', text: 'Current medication list with dosages' },
      { id: 'med-5', text: 'Record of past reactions and hospitalizations' },
      { id: 'med-6', text: 'Pediatrician general wellness records (growth, vaccines)' },
    ],
  },
  {
    title: 'Houston-Specific Allergy Prep',
    emoji: '🌾',
    items: [
      {
        id: 'hou-1',
        text: 'Discuss mountain cedar season with allergist (peaks Dec–Feb)',
        note: 'Often mistaken for a cold.',
      },
      {
        id: 'hou-2',
        text: 'Prepare for oak pollen (March–April) and ragweed (Sept–Oct)',
      },
      {
        id: 'hou-3',
        text: 'Ask about gulf coast grass pollen and year-round mold spores',
        note: "Houston's humidity means high mold counts year-round",
      },
      {
        id: 'hou-4',
        text: "Consider HEPA air purifier for Atlas's bedroom",
      },
      {
        id: 'hou-5',
        text: 'Check Houston air quality via AirNow.gov before outdoor activities',
      },
    ],
  },
  {
    title: 'First Appointments',
    emoji: '📬',
    items: [
      {
        id: 'appt-1',
        text: 'Book new patient allergist appointment',
        note: 'Request early and ask about the waitlist',
      },
      {
        id: 'appt-2',
        text: 'Book new patient pediatrician appointment',
      },
      {
        id: 'appt-3',
        text: 'Bring complete records to first allergist visit',
      },
      {
        id: 'appt-4',
        text: 'Set up MyChart or patient portal at new practice',
      },
    ],
  },
]

const ALLERGY_PROVIDERS = [
  {
    icon: '🏥',
    name: "Texas Children's Hospital — Allergy and Immunology",
    note: 'One of the top pediatric allergy programs in the US. texaschildrens.org',
  },
  {
    icon: '🏥',
    name: 'Houston Methodist Hospital — Allergy and Immunology',
    note: 'Adult and pediatric care, multiple locations',
  },
  {
    icon: '🏥',
    name: 'Allergy and ENT Associates',
    note: 'Large Houston-area practice with many providers, multiple locations',
  },
  {
    icon: '🔬',
    name: 'Center for Immunology and Allergy Research at UTHealth Houston',
    note: 'Academic medical center with advanced treatment programs',
  },
]

const ALLERGY_SEASONS = [
  { key: 'season', header: 'Season' },
  { key: 'months', header: 'Months' },
  { key: 'triggers', header: 'Main Triggers' },
  { key: 'severity', header: 'Severity' },
  { key: 'tips', header: 'Prep Tips' },
]

const ALLERGY_SEASON_ROWS = [
  {
    season: '❄️ Winter',
    months: 'Dec – Feb',
    triggers: 'Mountain Cedar (Cedar Fever)',
    severity: 'Very High',
    tips: 'HEPA filter, limit outdoor time, pre-medicate',
  },
  {
    season: '🌸 Spring',
    months: 'Mar – May',
    triggers: 'Oak, Pecan, Elm pollen',
    severity: 'High',
    tips: 'Close windows, rinse hair at night',
  },
  {
    season: '☀️ Summer',
    months: 'Jun – Aug',
    triggers: 'Bermuda & Gulf grasses, mold',
    severity: 'Moderate',
    tips: 'Shower after outdoor play, check pollen daily',
  },
  {
    season: '🍂 Fall',
    months: 'Sep – Nov',
    triggers: 'Ragweed, mold, dust mites',
    severity: 'High',
    tips: 'Start antihistamines 2 weeks early, avoid leaf piles',
  },
]

function MedicalSection() {
  return (
    <SectionCard id="medical">
      <SectionHeader
        icon="🏥"
        title="Allergy Care & Medical Transitions"
        subtitle="Building Atlas's Houston healthcare team"
        color="sky"
      />

      <EncouragingNote
        emoji="🩺"
        title="Houston has world-class allergy care."
        body="Texas Children's Hospital is consistently ranked among the top 5 children's hospitals in the US. Houston's Medical Center is the largest in the world."
        color="sky"
      />

      <InteractiveChecklist categories={MEDICAL_CHECKLIST} />

      <RevealDiv className="mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-3">
          🏥 Houston Allergy Providers
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {ALLERGY_PROVIDERS.map((provider) => (
            <div
              key={provider.name}
              className="p-4 bg-white border border-sky-100 rounded-2xl shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">{provider.icon}</span>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{provider.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{provider.note}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </RevealDiv>

      <RevealDiv className="mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-3">
          🌡️ Houston Allergy Season Calendar
        </h3>
        <ComparisonTable columns={ALLERGY_SEASONS} rows={ALLERGY_SEASON_ROWS} />
      </RevealDiv>

      {/* Doctor Visit Toolkit */}
      <RevealDiv className="mt-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center text-xl">
            📬
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Doctor Visit Toolkit
            </h3>
            <p className="text-sm text-gray-400">
              Copy, personalize, and send these message templates
            </p>
          </div>
        </div>

        <CopyableTemplate
          title="New Allergist Introduction"
          description="Send before or at your first Houston appointment"
          color="sky"
          template={`Subject: New Patient – Atlas [Last Name] – Allergy & Immunology

Hello,

My name is [Parent Name] and I am scheduling an appointment for my child, Atlas [Last Name], age [X]. We are relocating to Houston from [City, State] and are seeking to establish care with a new allergist.

Atlas has a confirmed history of [list main allergies] and has been under the care of Dr. [Previous Allergist] at [Previous Practice]. I will be bringing complete medical records, including:
  • Full allergy test results (IgE panel and skin prick)
  • Emergency Action Plan
  • Current medication list (EpiPen x2, [other medications])
  • Immunotherapy records (if applicable)

Our goals for the first visit:
  1. Review Atlas's allergy history and update care plan
  2. Discuss Houston-specific allergen exposures
  3. Confirm medication plan and refill prescriptions
  4. Establish emergency protocols for school

Please let me know what additional paperwork or records you need in advance.

Thank you,
[Parent Name]
[Phone] | [Email]`}
        />

        <CopyableTemplate
          title="Records Transfer Request"
          description="Send to Atlas's current doctor before moving"
          color="sage"
          template={`Subject: Medical Records Release – Atlas [Last Name]

Dear [Dr. Name / Records Department],

I am writing to request the complete medical records for my child, Atlas [Last Name], DOB [Date]. Our family will be relocating to Houston, TX and I need to transfer care to new providers.

Please send the following records:
  • All allergy testing results and reports
  • Emergency Action Plan / Anaphylaxis Action Plan
  • Immunotherapy records (current vials, schedule, past reactions)
  • Medication history and current prescriptions
  • Any specialist notes and treatment summaries
  • Immunization records

Please provide both a digital copy (PDF) and a printed copy. I also need a signed copy of the Allergy Action Plan on office letterhead for Atlas's new school.

I am happy to sign any required release forms.

Best regards,
[Parent Name]
[Phone] | [Email]`}
        />

        <CopyableTemplate
          title="School Nurse Introduction"
          description="Send before Atlas's first day of school"
          color="sky"
          template={`Subject: Student Health Alert – Atlas [Last Name] – Allergies & EpiPen

Dear [School Nurse Name],

My name is [Parent Name] and my child Atlas [Last Name] will be joining [School Name] in [Grade] starting [Date].

Atlas has a diagnosed allergy to: [list allergens]
Severity: [Mild / Moderate / Severe / Anaphylaxis risk]

Medications kept at school:
  • EpiPen x2 (nurse's office + 1 carried by Atlas if permitted)
  • Antihistamine: [Benadryl / Zyrtec – dosage and instructions]

I will bring:
  • Signed Emergency Action Plan on physician's letterhead
  • Extra EpiPens for the nurse's office
  • Written consent for self-carry (if applicable)

I would love to schedule a 15-minute meeting before school starts.

Warmly,
[Parent Name]
[Phone] | [Email]`}
        />

        <CopyableTemplate
          title="Houston Allergist Waitlist Request"
          description="For when the first-choice practice has a wait"
          color="gold"
          template={`Subject: Waitlist Request – New Patient Pediatric Allergy – Atlas [Last Name]

Hello,

I am reaching out to be placed on your waitlist for a new patient appointment with a pediatric allergist. My child, Atlas [Last Name], age [X], has a history of [main allergies] and we are relocating to Houston from [City] in [Month].

We are flexible on timing and can accommodate any opening. Our relocation is scheduled for [date range], so any appointment after [arrival date] works well.

If a cancellation becomes available, please call me at [phone]. I am happy to take any opening on short notice.

Thank you,
[Parent Name]
[Phone] | [Email]`}
        />
      </RevealDiv>
    </SectionCard>
  )
}

// ─── Section 3: Schools ───────────────────────────────────────────────────────

const SCHOOL_DISTRICTS_COLS: TableCol[] = [
  { key: 'district', header: 'District' },
  { key: 'area', header: 'Area' },
  { key: 'rating', header: 'Rating' },
  { key: 'allergy', header: 'Allergy Policy' },
  { key: 'notes', header: 'Notes' },
]

const SCHOOL_DISTRICTS_ROWS: TableRow[] = [
  {
    district: (
      <span className="font-semibold text-sage-700">Katy ISD</span>
    ),
    area: 'Katy / West Houston',
    rating: '⭐⭐⭐⭐⭐',
    allergy: '✅ Strong 504 support, nurse in every school',
    notes: 'Very family-friendly, large community, award-winning',
  },
  {
    district: (
      <span className="font-semibold text-sage-700">Fort Bend ISD</span>
    ),
    area: 'Sugar Land / Missouri City',
    rating: '⭐⭐⭐⭐⭐',
    allergy: '✅ Excellent health services, allergen-aware cafeterias',
    notes: 'Highly diverse, top academic programs, growing area',
  },
  {
    district: (
      <span className="font-semibold text-sage-700">Spring Branch ISD</span>
    ),
    area: 'West Houston',
    rating: '⭐⭐⭐⭐',
    allergy: '✅ Individual Health Plans (IHP) standard',
    notes: 'Closer to Medical Center, established programs',
  },
  {
    district: (
      <span className="font-semibold text-sage-700">Clear Creek ISD</span>
    ),
    area: 'Friendswood / Clear Lake',
    rating: '⭐⭐⭐⭐⭐',
    allergy: '✅ Strong nurse corps, proactive allergy mgmt',
    notes: 'Space-industry community, excellent science programs',
  },
  {
    district: (
      <span className="font-semibold text-sage-700">Conroe ISD</span>
    ),
    area: 'The Woodlands',
    rating: '⭐⭐⭐⭐⭐',
    allergy: '✅ Peanut-free classrooms available on request',
    notes: 'Massive district, high-performing schools, green campus',
  },
]

const SCHOOL_QUESTIONS: CheckCategory[] = [
  {
    title: 'Questions to Ask Every School',
    emoji: '❓',
    items: [
      { id: 'sq-1', text: 'Do you have a full-time nurse on campus every day?' },
      {
        id: 'sq-2',
        text: 'Where are EpiPens stored, and who is trained to use them?',
      },
      {
        id: 'sq-3',
        text: 'What is your cafeteria allergy protocol? Are labels verified?',
      },
      {
        id: 'sq-4',
        text: 'How do you handle class parties and food-related events?',
      },
      { id: 'sq-5', text: 'Can Atlas carry a self-administered EpiPen?' },
      {
        id: 'sq-6',
        text: 'Do you have a 504 Plan coordinator? What does the process look like?',
      },
      {
        id: 'sq-7',
        text: 'How do teachers communicate with the nurse about allergy emergencies?',
      },
      {
        id: 'sq-8',
        text: 'Has the staff had anaphylaxis response training recently?',
      },
    ],
  },
  {
    title: 'Documents to Bring to Enrollment',
    emoji: '📄',
    items: [
      { id: 'se-1', text: 'Birth certificate or passport' },
      { id: 'se-2', text: 'Proof of residency (lease, utility bill)' },
      { id: 'se-3', text: 'Immunization records (Texas requires specific vaccines)' },
      { id: 'se-4', text: 'Previous school transcripts / report cards' },
      {
        id: 'se-5',
        text: 'Signed Emergency Action Plan on physician letterhead',
      },
      { id: 'se-6', text: 'EpiPen prescription and extra auto-injectors' },
      {
        id: 'se-7',
        text: 'Any 504 Plan or IEP documentation from previous school',
      },
      { id: 'se-8', text: 'List of current medications with dosing instructions' },
    ],
  },
]

function SchoolsSection() {
  return (
    <SectionCard id="schools">
      <SectionHeader
        icon="🏫"
        title="School Selection Guide"
        subtitle="Finding the right academic home for Atlas"
        color="gold"
      />

      <EncouragingNote
        emoji="📚"
        title="Finding the right academic home for Atlas."
        body="Houston has some of the most diverse, well-funded school districts in Texas. Many schools have dedicated allergen protocols and nurses every day."
        color="gold"
      />

      <RevealDiv>
        <h3 className="text-lg font-bold text-gray-800 mb-3">
          🏛️ Houston Area School Districts at a Glance
        </h3>
        <ComparisonTable
          columns={SCHOOL_DISTRICTS_COLS}
          rows={SCHOOL_DISTRICTS_ROWS}
          caption="Ratings based on GreatSchools.org and Texas Education Agency (TEA) data"
        />
      </RevealDiv>

      <RevealDiv className="mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          ✅ School Visit Checklist
        </h3>
        <InteractiveChecklist categories={SCHOOL_QUESTIONS} />
      </RevealDiv>

      <CopyableTemplate
        title="Teacher Allergy Introduction Letter"
        description="Give to each of Atlas's teachers at the start of the year"
        color="gold"
        template={`Dear [Teacher Name],

I am [Parent Name], parent of Atlas [Last Name] in your [Subject/Grade] class. I want to share some important health information about Atlas.

Atlas has a diagnosed allergy to [allergens]. This allergy can be life-threatening and requires immediate attention if Atlas is exposed.

What this means for your classroom:
  • Please avoid [specific foods/items] in classroom activities or celebrations
  • Atlas carries an EpiPen in [describe case color/location]
  • In an emergency, Atlas may need to self-administer medication before you call 911
  • The school nurse and you have a copy of Atlas's Emergency Action Plan

Symptoms to watch for: hives, throat tightening, difficulty breathing, vomiting, pale or flushed skin

What to do if Atlas reports symptoms:
  1. Take it seriously immediately
  2. Call the school nurse right away
  3. If Atlas uses an EpiPen, call 911 immediately after

I am always available to answer questions.

With gratitude,
[Parent Name]
[Phone] | [Email]`}
      />
    </SectionCard>
  )
}

// ─── Section 4: Insurance ─────────────────────────────────────────────────────

const INSURANCE_COLS: TableCol[] = [
  { key: 'option', header: 'Option' },
  { key: 'best', header: 'Best For' },
  { key: 'cost', header: 'Typical Cost' },
  { key: 'pros', header: 'Pros' },
  { key: 'cons', header: 'Cons' },
]

const INSURANCE_ROWS: TableRow[] = [
  {
    option: <span className="font-semibold">New Employer Plan</span>,
    best: 'If new job in Houston',
    cost: '$200–600/mo family',
    pros: 'Usually best coverage, employer subsidizes premium',
    cons: '30–90 day waiting period possible',
  },
  {
    option: <span className="font-semibold">COBRA</span>,
    best: 'Short-term bridge (≤18 mo)',
    cost: '$1,200–2,000/mo family',
    pros: 'Same coverage, no new deductible, immediate',
    cons: 'Very expensive, temporary solution',
  },
  {
    option: <span className="font-semibold">TX Marketplace (ACA)</span>,
    best: 'Self-employed or gap period',
    cost: '$400–900/mo (subsidized)',
    pros: 'Wide plan options, can start quickly, subsidy eligible',
    cons: 'Network may differ, need to verify allergist is in-network',
  },
  {
    option: <span className="font-semibold">CHIP (Texas)</span>,
    best: "Children's coverage only",
    cost: '$0–50/mo per child',
    pros: 'Excellent pediatric coverage, low cost',
    cons: 'Income limits apply, adults not covered',
  },
]

const INSURANCE_CHECKLIST: CheckCategory[] = [
  {
    title: 'Insurance Transition Checklist',
    emoji: '📋',
    items: [
      {
        id: 'ins-1',
        text: 'Contact current insurer — notify of address change (Texas)',
      },
      {
        id: 'ins-2',
        text: 'Ask HR at new employer about Special Enrollment Period',
        note: 'Moving qualifies you for a 60-day Special Enrollment Period',
      },
      {
        id: 'ins-3',
        text: 'Verify new plan covers: allergist, EpiPen, immunotherapy',
        note: "EpiPen costs vary wildly by plan — verify before switching",
      },
      {
        id: 'ins-4',
        text: 'Check that Texas Children\'s Hospital and preferred allergist are in-network',
      },
      {
        id: 'ins-5',
        text: 'Understand deductible reset — plan for out-of-pocket costs in Jan',
      },
      {
        id: 'ins-6',
        text: 'Request prior authorization for immunotherapy at new provider',
        note: 'This can take 1–3 weeks — start early',
      },
      {
        id: 'ins-7',
        text: 'Apply for GoodRx or manufacturer EpiPen savings card',
        note: 'Can reduce EpiPen cost to $0–35 at most pharmacies',
      },
      {
        id: 'ins-8',
        text: 'Keep 30 days of COBRA as backup while new coverage activates',
      },
    ],
  },
]

function InsuranceSection() {
  return (
    <SectionCard id="insurance">
      <SectionHeader
        icon="🛡️"
        title="Health Insurance Guide"
        subtitle="Navigating coverage during your Texas transition"
        color="sky"
      />

      <EncouragingNote
        emoji="💛"
        title="Moving to Texas qualifies you for a Special Enrollment Period."
        body="You have 60 days from your move date to enroll in new coverage without penalty."
        color="sky"
      />

      <ComparisonTable columns={INSURANCE_COLS} rows={INSURANCE_ROWS} />

      <RevealDiv className="mt-6 p-5 bg-gold-50 border border-gold-200 rounded-2xl">
        <h4 className="font-bold text-gold-800 mb-2">
          ⏱️ Insurance Timeline After Move
        </h4>
        <ol className="space-y-2 text-sm text-gold-700">
          {[
            'Day 1: Notify current insurer of Texas address change',
            'Day 1–7: Decide between COBRA continuation vs. new plan',
            'Day 1–30: Research TX Marketplace plans at healthcare.gov',
            'Day 30: Enroll in new employer plan OR marketplace plan',
            'Day 60: Deadline for Special Enrollment Period — don\'t miss this',
            'Ongoing: Verify all providers are in-network before appointments',
          ].map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="w-6 h-6 flex-shrink-0 bg-gold-200 text-gold-700 rounded-full flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </RevealDiv>

      <div className="mt-6">
        <InteractiveChecklist categories={INSURANCE_CHECKLIST} />
      </div>
    </SectionCard>
  )
}

// ─── Section 5: Neighborhoods ─────────────────────────────────────────────────

// Neighborhoods now use card layout (see NeighborhoodsSection)

function NeighborhoodsSection() {
  return (
    <SectionCard id="neighborhoods">
      <SectionHeader
        icon="🏡"
        title="Houston Neighborhood Guide"
        subtitle="Finding the right community for your family"
        color="sage"
      />

      <EncouragingNote
        emoji="🌳"
        title="Houston has a neighborhood for every family."
        body="Whether you want a quiet suburb with award-winning schools, a green planned community, or close proximity to the Texas Medical Center — Houston has it. Consider allergy triggers (tree cover, bayou proximity), school ratings, and commute as you narrow down."
        color="sage"
      />

      {/* Neighborhood Cards */}
      <div className="space-y-4">
        {[
          {
            name: 'The Woodlands',
            area: 'North Houston',
            tag: '⚠️ Higher pollen',
            tagColor: 'bg-amber-100 text-amber-700',
            vibe: 'Green, planned, resort-feel',
            schools: 'Conroe ISD ⭐⭐⭐⭐⭐',
            allergy: 'High tree cover but newer HEPA-friendly homes',
            medCenter: '~40–50 min',
            cost: '$$$',
          },
          {
            name: 'Sugar Land',
            area: 'SW Houston',
            tag: '✅ Lower allergy risk',
            tagColor: 'bg-sage-100 text-sage-700',
            vibe: 'Upscale suburban, family-oriented',
            schools: 'Fort Bend ISD ⭐⭐⭐⭐⭐',
            allergy: 'Lower tree density, newer construction',
            medCenter: '~30–40 min',
            cost: '$$$',
          },
          {
            name: 'Katy',
            area: 'West Houston',
            tag: '✅ Lower mold risk',
            tagColor: 'bg-sage-100 text-sage-700',
            vibe: 'Classic family suburb, big community feel',
            schools: 'Katy ISD ⭐⭐⭐⭐⭐',
            allergy: 'Newer homes. Watch grass pollen in summer.',
            medCenter: '~35–50 min',
            cost: '$$–$$$',
          },
          {
            name: 'Friendswood',
            area: 'SE Houston',
            tag: '⚠️ Higher mold near bayous',
            tagColor: 'bg-amber-100 text-amber-700',
            vibe: 'Quiet, tight-knit community',
            schools: 'Clear Creek ISD ⭐⭐⭐⭐⭐',
            allergy: 'Near bayous — pick elevated areas',
            medCenter: '~30–35 min',
            cost: '$$',
          },
          {
            name: 'West University Place',
            area: 'Inner Loop',
            tag: "🌿 High pollen, close to Texas Children's",
            tagColor: 'bg-sky-100 text-sky-700',
            vibe: 'Walkable, urban-suburban',
            schools: 'HISD West U Elem ⭐⭐⭐⭐',
            allergy: "Mature trees but 10 min to Texas Children's",
            medCenter: '~10–15 min',
            cost: '$$$$',
          },
        ].map((hood) => (
          <RevealDiv key={hood.name}>
            <div className="bg-white border border-sage-100 rounded-2xl shadow-sm p-5">
              <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                <div>
                  <h4 className="font-bold text-gray-800">{hood.name}</h4>
                  <p className="text-xs text-gray-400">{hood.area}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${hood.tagColor}`}>
                  {hood.tag}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div><span className="text-gray-400">Vibe:</span> <span className="text-gray-700">{hood.vibe}</span></div>
                <div><span className="text-gray-400">Schools:</span> <span className="text-gray-700">{hood.schools}</span></div>
                <div><span className="text-gray-400">Allergy:</span> <span className="text-gray-700">{hood.allergy}</span></div>
                <div><span className="text-gray-400">Med Center:</span> <span className="text-gray-700">{hood.medCenter}</span></div>
                <div><span className="text-gray-400">Cost:</span> <span className="text-gray-700">{hood.cost}</span></div>
              </div>
            </div>
          </RevealDiv>
        ))}
      </div>

      <RevealDiv className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="p-5 bg-sage-50 border border-sage-200 rounded-2xl">
          <h4 className="font-bold text-sage-800 mb-3">
            🏠 What to Look For (Allergy Lens)
          </h4>
          <ul className="space-y-2 text-sm text-sage-700">
            {[
              'Newer construction (2010+) — better insulation, less mold',
              'Check flood zone maps (FEMA) — flooding causes mold',
              'Less dense tree canopy if high pollen triggers Atlas',
              'Good HVAC systems — ask about filter type',
              'Distance from bayous and golf courses (grass pollen)',
              'HOA communities typically maintain landscaping better',
            ].map((tip, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-sage-400">✅</span> {tip}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 bg-sky-50 border border-sky-200 rounded-2xl">
          <h4 className="font-bold text-sky-800 mb-3">
            🩺 Proximity to Allergy Resources
          </h4>
          <ul className="space-y-2 text-sm text-sky-700">
            {[
              "Texas Children's Hospital — Medical Center (Fannin St)",
              "Texas Children's West Campus — Katy / West Houston",
              "Texas Children's Sugar Land Campus — Fort Bend area",
              'Houston Methodist — Multiple suburban locations',
              'Allergy and ENT Associates — 15+ Houston locations',
              "Children's Memorial Hermann — Medical Center",
            ].map((loc, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-sky-400">📍</span> {loc}
              </li>
            ))}
          </ul>
        </div>
      </RevealDiv>
    </SectionCard>
  )
}

// ─── Section 6: 5-Day Itinerary ───────────────────────────────────────────────

type ItineraryEvent = {
  time: string
  title: string
  detail: string
  tag?: string
  tagColor?: 'sage' | 'sky' | 'gold'
}

function DayTimeline({ events }: { events: ItineraryEvent[] }) {
  const tagStyle = {
    sage: 'bg-sage-100 text-sage-700',
    sky: 'bg-sky-100 text-sky-700',
    gold: 'bg-gold-100 text-gold-700',
  }
  return (
    <div className="space-y-4">
      {events.map((ev, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-sage-100 flex items-center justify-center text-xs font-bold text-sage-600 flex-shrink-0">
              {ev.time}
            </div>
            {i < events.length - 1 && (
              <div className="w-0.5 flex-1 bg-sage-100 my-1" />
            )}
          </div>
          <div className="pb-4">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-semibold text-gray-800 text-sm">
                {ev.title}
              </span>
              {ev.tag && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${tagStyle[ev.tagColor ?? 'sage']}`}
                >
                  {ev.tag}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">{ev.detail}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

const ITINERARY_DAYS = [
  {
    label: 'Day 1',
    icon: '✈️',
    content: (
      <DayTimeline
        events={[
          {
            time: '9am',
            title: 'Arrive in Houston',
            detail: 'Check into hotel. Recommended areas: Sugar Land or Katy for easy suburb access. Look for extended-stay suites.',
            tag: 'Logistics',
            tagColor: 'sky',
          },
          {
            time: '11am',
            title: 'River Oaks & West University Drive-Through',
            detail: 'Get a feel for inner loop neighborhoods. West U is walkable and close to the Medical Center. Note tree cover and green space.',
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
          {
            time: '1pm',
            title: 'Lunch at an Allergy-Friendly Spot',
            detail: 'Try Flower Child (allergy-conscious menu) or True Food Kitchen. Good protein, kid-friendly, transparent ingredients.',
            tag: 'Family',
            tagColor: 'gold',
          },
          {
            time: '3pm',
            title: 'Sugar Land / Missouri City Drive',
            detail: 'Tour Riverstone or First Colony. Note the master-planned feel, newer construction, and Fort Bend ISD schools nearby.',
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
          {
            time: '6pm',
            title: 'Family Debrief & Dinner',
            detail: 'Settle in, let Atlas decompress. Review first impressions over dinner. Pace yourselves.',
            tag: 'Rest',
            tagColor: 'gold',
          },
        ]}
      />
    ),
  },
  {
    label: 'Day 2',
    icon: '🏥',
    content: (
      <DayTimeline
        events={[
          {
            time: '9am',
            title: "Texas Children's Hospital Tour",
            detail: "Visit the Medical Center campus. Note the location relative to the neighborhoods you're considering.",
            tag: 'Medical',
            tagColor: 'sky',
          },
          {
            time: '11am',
            title: 'Allergist Consultation (if pre-booked)',
            detail: 'Bring all records. Use the New Allergist Introduction template to set the tone for the visit.',
            tag: 'Medical',
            tagColor: 'sky',
          },
          {
            time: '2pm',
            title: 'Katy Neighborhood Drive',
            detail: "Tour the Cinco Ranch and LaCenterra areas. Visit a Texas Children's West Campus location nearby.",
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
          {
            time: '5pm',
            title: 'HEB Grocery Run',
            detail: 'Stock up on allergy-safe foods. HEB is a Houston institution with clear allergen labeling and a strong pharmacy.',
            tag: 'Family',
            tagColor: 'gold',
          },
        ]}
      />
    ),
  },
  {
    label: 'Day 3',
    icon: '🏫',
    content: (
      <DayTimeline
        events={[
          {
            time: '9am',
            title: 'School Tours (Katy ISD or Fort Bend ISD)',
            detail: 'Pre-book two tours. Bring your school questions checklist. Ask to meet the campus nurse.',
            tag: 'Schools',
            tagColor: 'gold',
          },
          {
            time: '12pm',
            title: 'Lunch & Notes Review',
            detail: "Debrief after school visits. Write down Atlas's impressions too — they matter.",
            tag: 'Family',
            tagColor: 'sage',
          },
          {
            time: '2pm',
            title: 'Second School Tour',
            detail: 'Visit a second campus in a different neighborhood. Compare nurse staffing, cafeteria protocol, and general feel.',
            tag: 'Schools',
            tagColor: 'gold',
          },
          {
            time: '5pm',
            title: 'Friendswood or Clear Lake Drive',
            detail: 'Quieter and more affordable. Note bayou proximity if mold is a concern.',
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
        ]}
      />
    ),
  },
  {
    label: 'Day 4',
    icon: '🌳',
    content: (
      <DayTimeline
        events={[
          {
            time: '9am',
            title: 'The Woodlands Drive',
            detail: 'Explore this master-planned community. Beautiful green spaces, but high tree pollen. Check newer neighborhoods for better HVAC.',
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
          {
            time: '11am',
            title: 'Conroe ISD School Visit',
            detail: 'Top-rated district. Peanut-free classrooms available. Note the commute distance to Medical Center.',
            tag: 'Schools',
            tagColor: 'gold',
          },
          {
            time: '2pm',
            title: 'Outdoor Time with Atlas',
            detail: "Visit a local park. Watch how Atlas reacts to Houston's outdoor environment — useful data for your allergist.",
            tag: 'Family',
            tagColor: 'gold',
          },
          {
            time: '6pm',
            title: 'Neighborhood Shortlist Discussion',
            detail: 'Narrow down to your top two neighborhoods. Compare allergy risk, commute, school rating, and cost.',
            tag: 'Planning',
            tagColor: 'sage',
          },
        ]}
      />
    ),
  },
  {
    label: 'Day 5',
    icon: '🗺️',
    content: (
      <DayTimeline
        events={[
          {
            time: '9am',
            title: 'Final Neighborhood Drive-Through',
            detail: 'Return to your top choice. Walk around if possible. Confirm the feel is right for your family.',
            tag: 'Neighborhoods',
            tagColor: 'sage',
          },
          {
            time: '11am',
            title: 'Pediatrician Search Calls',
            detail: 'Call 2–3 pediatricians in your top neighborhood to check availability and ask about allergy protocols.',
            tag: 'Medical',
            tagColor: 'sky',
          },
          {
            time: '1pm',
            title: 'Farewell Houston Lunch',
            detail: 'Celebrate a productive trip with Atlas. Acknowledge the big decisions made this week.',
            tag: 'Family',
            tagColor: 'gold',
          },
          {
            time: '3pm',
            title: 'Head Home with a Plan',
            detail: 'You have a neighborhood shortlist, a school shortlist, and an allergist contact. That is everything you came for.',
            tag: 'Planning',
            tagColor: 'sage',
          },
        ]}
      />
    ),
  },
]

function ItinerarySection() {
  return (
    <SectionCard id="itinerary">
      <SectionHeader
        icon="🗓️"
        title="5-Day Houston Scouting Itinerary"
        subtitle="A day-by-day guide for your family's discovery trip"
        color="gold"
      />

      <EncouragingNote
        emoji="🗺️"
        title="Five days is enough to make a clear decision."
        body="Go home with a first-choice neighborhood, an established allergist, and a school shortlist. Trust your instincts and trust Atlas's."
        color="gold"
      />

      <Tabs color="gold" tabs={ITINERARY_DAYS} />

      <RevealDiv className="mt-8 p-5 bg-sage-50 border border-sage-200 rounded-2xl">
        <h4 className="font-bold text-sage-800 mb-3">
          🧳 Packing for the Scouting Trip
        </h4>
        <div className="grid sm:grid-cols-2 gap-3 text-sm text-sage-700">
          {[
            'EpiPens x4 (2 in bag, 2 in carry-on)',
            'Current antihistamines + any daily medications',
            'Copy of Emergency Action Plan (paper)',
            'Insurance cards (current coverage)',
            'Medical records folder (digital backup too)',
            'Allergy-safe snacks for Atlas',
            'Notebook or app for neighborhood notes',
            'Questions list for allergist appointment',
            'School tour questions printed',
            'List of restaurants to research in advance',
          ].map((item, i) => (
            <div key={i} className="flex gap-2 items-start">
              <span className="text-sage-400 mt-0.5">✓</span> {item}
            </div>
          ))}
        </div>
      </RevealDiv>
    </SectionCard>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────────

// ─── Section 7: Renting (Apartment Comparison) ──────────────────────────────

const APARTMENT_COLS: TableCol[] = [
  { key: 'factor', header: 'Factor' },
  { key: 'mio', header: 'Mio District West' },
  { key: 'alta', header: 'Alta Cypress Springs' },
  { key: 'braxton', header: 'Braxton at Tamarron' },
  { key: 'allora', header: 'Allora Cinco Ranch' },
  { key: 'waterstone', header: 'Waterstone at Cinco Ranch' },
]

const APARTMENT_ROWS: TableRow[] = [
  {
    factor: <span className="font-semibold">Year Built</span>,
    mio: '2024–2025',
    alta: '~2024',
    braxton: '~2020',
    allora: 'New build',
    waterstone: '2013',
  },
  {
    factor: <span className="font-semibold">2 Bed Price</span>,
    mio: '$1,500–$1,700',
    alta: '$1,400–$1,700',
    braxton: '$1,600–$1,800',
    allora: '$1,423–$1,699',
    waterstone: '$1,300–$1,600',
  },
  {
    factor: <span className="font-semibold">3 Bed Option</span>,
    mio: 'Yes (higher $)',
    alta: 'Yes (higher $)',
    braxton: 'Yes (expensive)',
    allora: 'Limited',
    waterstone: 'Yes (budget-friendly)',
  },
  {
    factor: <span className="font-semibold">Mold Risk</span>,
    mio: '🟢 Very Low',
    alta: '🟢 Very Low',
    braxton: '🟢 Low',
    allora: '🟢 Low',
    waterstone: '🟡 Medium',
  },
  {
    factor: <span className="font-semibold">Allergy Risk (air quality)</span>,
    mio: '🟢 Best',
    alta: '🟢 Very Good',
    braxton: '🟢 Good',
    allora: '🟢 Good',
    waterstone: '🟡 Medium',
  },
  {
    factor: <span className="font-semibold">Smoking Exposure Risk</span>,
    mio: '🟢 Low',
    alta: '🟢 Low–Medium',
    braxton: '🟡 Medium',
    allora: '🟡 Medium',
    waterstone: '🟡 Medium',
  },
  {
    factor: <span className="font-semibold">Safety / Family Feel</span>,
    mio: '🟢 Excellent',
    alta: '🟢 Excellent',
    braxton: '🟢 Excellent',
    allora: '🟢 Excellent',
    waterstone: '🟢 Good',
  },
  {
    factor: <span className="font-semibold">Overall Cleanliness</span>,
    mio: '🟢 Highest',
    alta: '🟢 Very High',
    braxton: '🟢 High',
    allora: '🟢 High',
    waterstone: '🟡 Medium',
  },
  {
    factor: <span className="font-semibold">Best For</span>,
    mio: 'Health + peace of mind',
    alta: 'Budget + new build',
    braxton: 'Balanced option',
    allora: 'Calm + location',
    waterstone: 'Space on budget',
  },
]

const VISIT_CHECKLIST: CheckCategory[] = [
  {
    title: 'On-Site Visit Checklist',
    emoji: '📋',
    items: [
      {
        id: 'visit-1',
        text: 'Smell the air when you first walk in the front door',
        note: 'Musty or stale air is a red flag even in newer buildings',
      },
      {
        id: 'visit-2',
        text: 'Check vents and bathroom ceilings for dark spots or discoloration',
        note: 'Mold often starts in bathrooms and HVAC vents',
      },
      {
        id: 'visit-3',
        text: 'Open a closet and smell inside',
        note: 'Closets trap humidity and reveal hidden moisture issues',
      },
      {
        id: 'visit-4',
        text: 'Ask: "Is this a smoke-free building?"',
        note: 'Get the answer in writing if possible',
      },
      {
        id: 'visit-5',
        text: 'Visit in the evening to check noise level',
        note: 'Daytime visits hide how loud neighbors and parking areas get',
      },
      {
        id: 'visit-6',
        text: 'Ask about the HVAC filter — when was it last changed?',
        note: 'A dirty filter circulates dust and allergens throughout the unit',
      },
      {
        id: 'visit-7',
        text: 'Check window seals for gaps or condensation stains',
        note: 'Gaps let humidity and outside allergens in',
      },
      {
        id: 'visit-8',
        text: 'Ask: "Has this unit had any water damage or repairs in the past two years?"',
        note: 'Past water events can mean hidden mold even in newer units',
      },
    ],
  },
]

function RentingSection() {
  return (
    <SectionCard id="renting">
      <SectionHeader
        icon="🏢"
        title="Apartment Comparison Guide"
        subtitle="Top Katy-area options filtered for mold risk, air quality, and Atlas's health"
        color="sage"
      />

      <EncouragingNote
        emoji="🧠"
        title="What this comparison really means for you"
        body="You are not looking for more options. You are choosing between the two best ones. Focus on mold risk and air quality first, then budget. The table below makes that decision easy."
        color="sage"
      />

      <ComparisonTable columns={APARTMENT_COLS} rows={APARTMENT_ROWS} />

      {/* Recommendation cards */}
      <RevealDiv className="mt-6 grid md:grid-cols-3 gap-4">
        <div className="p-5 bg-sage-50 border-2 border-sage-300 rounded-2xl">
          <p className="text-lg font-bold text-sage-800 mb-2">🥇 Best Overall</p>
          <p className="font-semibold text-sage-700 mb-3">Mio District West</p>
          <ul className="space-y-1.5 text-sm text-sage-700">
            <li>✓ Newest build of all five</li>
            <li>✓ Lowest mold and allergen risk</li>
            <li>✓ Often smoke-restricted building</li>
            <li>✓ Best starting point for Atlas's air quality</li>
          </ul>
          <p className="mt-3 text-xs font-semibold text-sage-600">Best for health and peace of mind</p>
        </div>
        <div className="p-5 bg-sky-50 border-2 border-sky-200 rounded-2xl">
          <p className="text-lg font-bold text-sky-800 mb-2">🥈 Best Value</p>
          <p className="font-semibold text-sky-700 mb-3">Alta Cypress Springs</p>
          <ul className="space-y-1.5 text-sm text-sky-700">
            <li>✓ Also brand new construction</li>
            <li>✓ Slightly cheaper than Mio</li>
            <li>✓ Very strong mold and air quality profile</li>
            <li>✓ Strong balance of price and safety</li>
          </ul>
          <p className="mt-3 text-xs font-semibold text-sky-600">Best if budget is the priority</p>
        </div>
        <div className="p-5 bg-gold-50 border-2 border-gold-200 rounded-2xl">
          <p className="text-lg font-bold text-gold-800 mb-2">🥉 Safe Backup</p>
          <p className="font-semibold text-gold-700 mb-3">Braxton at Tamarron</p>
          <ul className="space-y-1.5 text-sm text-gold-700">
            <li>✓ Still a good allergy profile</li>
            <li>✓ Newer construction (~2020)</li>
            <li>⚠ May stretch the budget at 2-bed</li>
            <li>⚠ Medium smoking exposure risk</li>
          </ul>
          <p className="mt-3 text-xs font-semibold text-gold-600">Use only if top two are unavailable</p>
        </div>
      </RevealDiv>

      {/* Avoid warning */}
      <RevealDiv className="mt-6 p-5 bg-amber-50 border border-amber-200 rounded-2xl">
        <p className="font-bold text-amber-800 mb-2">⚠️ What to avoid — based on Atlas's needs</p>
        <p className="text-sm text-amber-700">
          <span className="font-semibold">Waterstone at Cinco Ranch (2013)</span> — older construction means higher humidity buildup over time, more chance of mold, lingering smells, and maintenance gaps. The lower price reflects the age. It is not worth the health trade-off for your family.
        </p>
      </RevealDiv>

      <div className="mt-6">
        <InteractiveChecklist categories={VISIT_CHECKLIST} />
      </div>

      {/* Next Steps */}
      <RevealDiv className="mt-6 p-5 bg-sage-50 border border-sage-200 rounded-2xl">
        <h4 className="font-bold text-sage-800 mb-3">🏠 Next Steps</h4>
        <ol className="space-y-2 text-sm text-sage-700">
          {[
            'Book tours at Mio District West and Alta Cypress Springs. Visit both before deciding — the in-person smell and feel matters more than any table.',
            'Use the visit checklist above at both properties. Take photos of vents, bathrooms, and window seals.',
            'Ask for a smoke-free policy in writing before signing the lease.',
            'Choose the one that smells cleanest and feels calmest. Your instincts on this visit are data too.',
          ].map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="w-6 h-6 flex-shrink-0 bg-sage-200 text-sage-700 rounded-full flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </RevealDiv>
    </SectionCard>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-sage-100 to-sky-50 border-t border-sage-200 py-16 text-center">
      <Flower
        className="absolute left-8 top-4 text-sage-300 opacity-40 animate-float"
        size={60}
      />
      <Flower
        className="absolute right-10 bottom-4 text-gold-300 opacity-40"
        size={50}
      />
      <div className="relative max-w-2xl mx-auto px-4">
        <p className="text-4xl mb-4">🌿</p>
        <h2 className="text-2xl font-bold text-sage-800 mb-3">
          You've got this, family.
        </h2>
        <p className="text-gray-500 text-base leading-relaxed mb-6">
          Every good parent doing this amount of research is giving their child
          an incredible gift. Atlas is lucky — and Houston is going to be a
          wonderful chapter for your whole family.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          {['🏡 New Home', '🌿 Fresh Air', '🩺 Expert Care', '📚 Great School', '💛 New Friends'].map(
            (chip) => (
              <span
                key={chip}
                className="px-4 py-1.5 bg-white/80 border border-sage-200 rounded-full text-sage-700 text-sm font-medium"
              >
                {chip}
              </span>
            ),
          )}
        </div>
        <p className="mt-8 text-xs text-gray-400">
          Atlas's Houston Guide · Made with care for your family's journey
        </p>
      </div>
    </footer>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

function AtlasGuide() {
  const [activeSection, setActiveSection] = useState('overview')

  useEffect(() => {
    const ids = NAV_ITEMS.map((n) => n.id)
    const observers: IntersectionObserver[] = []

    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id)
        },
        { rootMargin: '-30% 0px -60% 0px' },
      )
      obs.observe(el)
      observers.push(obs)
    })

    return () => observers.forEach((o) => o.disconnect())
  }, [])

  return (
    <div className="min-h-screen bg-sage-50">
      <StickyNav active={activeSection} />
      <Hero />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <OverviewSection />
        <MedicalSection />
        <SchoolsSection />
        <InsuranceSection />
        <NeighborhoodsSection />
        <ItinerarySection />
        <RentingSection />
      </main>
      <Footer />
    </div>
  )
}
