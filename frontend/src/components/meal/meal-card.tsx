import type { ReactNode } from 'react'
import { UtensilsCrossed } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface MealCardProps {
  name: string
  image?: string
  diets?: string[]
  footer?: ReactNode
  className?: string
}

export function MealCard({ name, image, diets = [], footer, className }: MealCardProps) {
  return (
    <div
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            width={312}
            height={231}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <UtensilsCrossed className="size-8" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="font-heading text-base leading-snug text-card-foreground">{name}</h3>

        {diets.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {diets.slice(0, 3).map((diet) => (
              <Badge key={diet} variant="secondary" className="rounded-full font-normal capitalize">
                {diet}
              </Badge>
            ))}
          </div>
        )}

        {footer && <div className="mt-auto pt-1">{footer}</div>}
      </div>
    </div>
  )
}
