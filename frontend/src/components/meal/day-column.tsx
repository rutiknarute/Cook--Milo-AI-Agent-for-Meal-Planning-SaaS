import { X } from 'lucide-react'
import type { Meal } from '@/lib/api'
import { cn } from '@/lib/utils'

interface DayColumnProps {
  dayName: string
  dateLabel: string
  meals: Meal[]
  onRemove: (mealId: number) => void
  isToday?: boolean
}

export function DayColumn({ dayName, dateLabel, meals, onRemove, isToday }: DayColumnProps) {
  return (
    <div className="flex w-64 shrink-0 flex-col gap-3 sm:w-full">
      <div
        className={cn(
          'flex items-baseline justify-between border-b-2 pb-2',
          isToday ? 'border-primary' : 'border-border',
        )}
      >
        <span className={cn('eyebrow', isToday ? 'text-primary' : 'text-foreground')}>{dayName}</span>
        <span className="text-xs text-muted-foreground">{dateLabel}</span>
      </div>

      <div className="flex flex-col gap-2.5">
        {meals.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
            No meals yet
          </div>
        )}
        {meals.map((meal) => (
          <div
            key={meal.mealId}
            className="meal-card-enter group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
              <img src={meal.image} alt="" loading="lazy" className="size-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(meal.mealId)}
                aria-label={`Remove ${meal.name}`}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground opacity-0 shadow-sm backdrop-blur-sm transition-opacity hover:bg-destructive hover:text-destructive-foreground focus-visible:opacity-100 group-hover:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <div className="px-2.5 py-2">
              <p className="max-h-9 overflow-hidden text-xs font-medium leading-snug text-card-foreground group-hover:max-h-none group-hover:overflow-visible">
                {meal.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
