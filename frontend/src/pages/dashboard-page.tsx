import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ChefHat, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { api, type Meal, type MealPlan } from '@/lib/api'
import { getCurrentWeekDays, type WeekDay } from '@/lib/week'
import { DayColumn } from '@/components/meal/day-column'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const CURRENT_WEEK = 1

gsap.registerPlugin(useGSAP)

interface WeekGridProps {
  weekDays: WeekDay[]
  mealsByDay: Record<string, Meal[]>
  onRemove: (mealId: number) => void
}

// Mounts fresh exactly once real data exists, so useGSAP's simplest
// mount-only path runs — avoiding a dependency-triggered re-run racing
// React 19 StrictMode's double-invoke, which left tweens stuck mid-fade.
function WeekGrid({ weekDays, mealsByDay, onRemove }: WeekGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.from('.meal-card-enter', {
        opacity: 0,
        y: 12,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power2.out',
      })
    },
    { scope: containerRef },
  )

  return (
    <div
      ref={containerRef}
      className="flex gap-5 overflow-x-auto pb-4 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-7"
    >
      {weekDays.map(({ dayName, dateLabel, isToday }) => (
        <DayColumn
          key={dayName}
          dayName={dayName}
          dateLabel={dateLabel}
          isToday={isToday}
          meals={mealsByDay[dayName]}
          onRemove={onRemove}
        />
      ))}
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const weekDays = useMemo(() => getCurrentWeekDays(), [])

  useEffect(() => {
    if (!user) return
    setIsLoading(true)
    api
      .getMealPlans(user._id)
      .then((plans) => setMealPlan(plans.find((plan) => plan.week === CURRENT_WEEK) ?? null))
      .finally(() => setIsLoading(false))
  }, [user])

  const mealsByDay = useMemo(() => {
    const grouped: Record<string, Meal[]> = {}
    for (const day of weekDays) grouped[day.dayName] = []
    for (const meal of mealPlan?.meals ?? []) {
      const day = meal.day && grouped[meal.day] ? meal.day : weekDays[0].dayName
      grouped[day].push(meal)
    }
    return grouped
  }, [mealPlan, weekDays])

  async function handleRemove(mealId: number) {
    if (!mealPlan) return
    const previous = mealPlan
    setMealPlan({ ...mealPlan, meals: mealPlan.meals.filter((m) => m.mealId !== mealId) })
    try {
      await api.removeMeal(mealPlan._id, mealId)
    } catch {
      setMealPlan(previous)
      toast.error('Could not remove that meal — please try again.')
    }
  }

  const totalMeals = mealPlan?.meals.length ?? 0

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">Next 7 days</p>
          <h1 className="mt-2 font-heading text-4xl text-foreground">Your table</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalMeals > 0 ? `${totalMeals} meal${totalMeals === 1 ? '' : 's'} planned` : 'Nothing planned yet'}
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link to="/search">
            <Plus className="size-4" />
            Add a meal
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : totalMeals === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <ChefHat className="size-8 text-muted-foreground" />
          <p className="font-heading text-xl text-foreground">Your week is a blank plate</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Search for recipes that match your diet and start filling in the days.
          </p>
          <Button asChild className="mt-2">
            <Link to="/search">Find your first meal</Link>
          </Button>
        </div>
      ) : (
        <WeekGrid weekDays={weekDays} mealsByDay={mealsByDay} onRemove={handleRemove} />
      )}
    </div>
  )
}
