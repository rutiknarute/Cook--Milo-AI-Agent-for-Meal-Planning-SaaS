import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, LoaderCircle, LockKeyhole, UserRound } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { AuthLayout } from '@/components/layout/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DIET_OPTIONS } from '@/lib/diets'
import { cn } from '@/lib/utils'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [preferences, setPreferences] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function toggleDiet(diet: string) {
    setPreferences((current) =>
      current.includes(diet) ? current.filter((item) => item !== diet) : [...current, diet],
    )
  }

  async function createAccount(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await register(username, password, preferences)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <p className="eyebrow text-primary">Create your account</p>
      <h2 className="mt-2 text-3xl tracking-[-0.04em] sm:text-4xl">Start planning simply</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Get started with just a personal username and password.
      </p>

      <form onSubmit={createAccount} className="mt-7 flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="username"
                autoComplete="username"
                minLength={3}
                maxLength={30}
                placeholder="Choose your username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="pl-11"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'register-error username-help' : 'username-help'}
                required
              />
            </div>
            <p id="username-help" className="text-xs text-muted-foreground">Use 3–30 characters. You will use this to sign in.</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                maxLength={72}
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pl-11"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'register-error password-help' : 'password-help'}
                required
              />
            </div>
            <p id="password-help" className="text-xs text-muted-foreground">Use at least 8 characters.</p>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-foreground">
            Dietary preferences <span className="font-normal text-muted-foreground">(optional)</span>
          </legend>
          <p className="mt-1 text-xs text-muted-foreground">You can change these later in your food profile.</p>
          <div className="mt-3 flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
            {DIET_OPTIONS.map((diet) => {
              const selected = preferences.includes(diet)
              return (
                <button
                  key={diet}
                  type="button"
                  onClick={() => toggleDiet(diet)}
                  aria-pressed={selected}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground',
                  )}
                >
                  {selected && <Check className="size-3.5" aria-hidden="true" />}
                  {diet}
                </button>
              )
            })}
          </div>
        </fieldset>

        {error && (
          <p id="register-error" role="alert" className="rounded-xl border border-destructive/20 bg-destructive/8 px-3.5 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <><LoaderCircle className="size-4 animate-spin" />Creating account</> : <>Create account<ArrowRight className="size-4" /></>}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="inline-flex min-h-10 items-center font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
