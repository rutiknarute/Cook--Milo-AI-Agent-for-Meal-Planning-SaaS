import { Plus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DAY_NAMES } from '@/lib/week'
import { Button } from '@/components/ui/button'

interface AddToDayMenuProps {
  onSelect: (day: (typeof DAY_NAMES)[number]) => void
  disabled?: boolean
}

export function AddToDayMenu({ onSelect, disabled }: AddToDayMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm" disabled={disabled} className="w-full gap-1.5">
          <Plus className="size-3.5" />
          Add to day
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {DAY_NAMES.map((day) => (
          <DropdownMenuItem key={day} onClick={() => onSelect(day)}>
            {day}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
