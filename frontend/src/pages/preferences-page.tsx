import { useEffect, useState } from 'react'
import { LoaderCircle, Save } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { api } from '@/lib/api'
import { DIET_OPTIONS } from '@/lib/diets'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function PreferencesPage() {
  const { user, refreshUser } = useAuth()
  const [preferences, setPreferences] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (user) setPreferences(user.preferences)
  }, [user])

  function toggleDiet(diet: string) {
    setPreferences((prev) => (prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]))
  }

  async function handleSave() {
    if (!user) return
    setIsSaving(true)
    try {
      await api.updatePreferences(user._id, preferences)
      await refreshUser()
      toast.success('Preferences saved')
    } catch {
      toast.error('Could not save preferences — please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const isDirty = user ? JSON.stringify([...preferences].sort()) !== JSON.stringify([...user.preferences].sort()) : false

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div>
        <p className="eyebrow text-accent">Your diet</p>
        <h1 className="mt-2 font-heading text-4xl text-foreground">Preferences</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Every search you run is filtered against these tags. Toggle what fits.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {DIET_OPTIONS.map((diet) => {
          const selected = preferences.includes(diet)
          return (
            <button
              key={diet}
              type="button"
              onClick={() => toggleDiet(diet)}
              aria-pressed={selected}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition-all',
                selected
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
              )}
            >
              {diet}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-6">
        <Button onClick={handleSave} disabled={!isDirty || isSaving} className="gap-2">
          {isSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
        {!isDirty && <span className="text-sm text-muted-foreground">Up to date</span>}
      </div>
    </div>
  )
}
