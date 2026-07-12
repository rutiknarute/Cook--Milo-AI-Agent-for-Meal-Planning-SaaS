import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { LoaderCircle, Search, SearchX } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { api, type SpoonacularResult } from '@/lib/api'
import type { DAY_NAMES } from '@/lib/week'
import { MealCard } from '@/components/meal/meal-card'
import { AddToDayMenu } from '@/components/meal/add-to-day-menu'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const CURRENT_WEEK = 1

interface ResultsGridProps {
  results: SpoonacularResult[]
  onAdd: (result: SpoonacularResult, day: (typeof DAY_NAMES)[number]) => void
}

// Mounts fresh for each new results array, so useGSAP's simplest mount-only
// path runs — avoiding a dependency-triggered re-run racing React 19
// StrictMode's double-invoke, which left tweens stuck mid-fade.
function ResultsGrid({ results, onAdd }: ResultsGridProps) {
  const resultsRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.from('.search-result-enter', {
        opacity: 0,
        y: 10,
        duration: 0.35,
        stagger: 0.03,
        ease: 'power2.out',
      })
    },
    { scope: resultsRef },
  )

  return (
    <div ref={resultsRef} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {results.map((result) => (
        <div key={result.id} className="search-result-enter">
          <MealCard
            name={result.title}
            image={result.image}
            footer={<AddToDayMenu onSelect={(day) => onAdd(result, day)} />}
          />
        </div>
      ))}
    </div>
  )
}

export function SearchPage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SpoonacularResult[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mealplanId, setMealplanId] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (!user) return
    api
      .getMealPlans(user._id)
      .then((plans) => setMealplanId(plans.find((p) => p.week === CURRENT_WEEK)?._id))
      .catch(() => {})
  }, [user])

  async function handleSearch(event: FormEvent) {
    event.preventDefault()
    if (!user || !query.trim()) return
    setIsSearching(true)
    setError(null)
    try {
      const data = await api.searchMeals(user._id, query.trim())
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setIsSearching(false)
    }
  }

  async function handleAdd(result: SpoonacularResult, day: (typeof DAY_NAMES)[number]) {
    if (!user) return
    try {
      const plan = await api.addMeal({
        userId: user._id,
        week: CURRENT_WEEK,
        mealplanId,
        meal: { mealId: result.id, name: result.title, image: result.image, diets: [], day },
      })
      setMealplanId(plan._id)
      toast.success(`Added "${result.title}" to ${day}`)
    } catch {
      toast.error('Could not add that meal — please try again.')
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow text-accent">Find meals</p>
        <h1 className="mt-2 font-heading text-4xl text-foreground">What sounds good?</h1>
        {user && user.preferences.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            Filtered for
            {user.preferences.map((p) => (
              <Badge key={p} variant="secondary" className="rounded-full font-normal capitalize">
                {p}
              </Badge>
            ))}
            <Link to="/preferences" className="ml-1 text-primary underline-offset-4 hover:underline">
              edit
            </Link>
          </div>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “chicken tacos” or “veggie stir fry”…"
            className="h-12 rounded-full pl-10 text-base"
          />
        </div>
        <Button type="submit" size="lg" className="h-12 rounded-full px-6" disabled={isSearching}>
          {isSearching ? <LoaderCircle className="size-4 animate-spin" /> : 'Search'}
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      {results !== null && results.length === 0 && !isSearching && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <SearchX className="size-8 text-muted-foreground" />
          <p className="font-heading text-xl text-foreground">No matches</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Try a broader search term, or adjust your diet preferences.
          </p>
        </div>
      )}

      {results && results.length > 0 && <ResultsGrid results={results} onAdd={handleAdd} />}
    </div>
  )
}
