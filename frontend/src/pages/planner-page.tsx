import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bot, Check, ChefHat, ChevronRight, Clock3, Crown, LoaderCircle, MessageCircle, Plus, RotateCcw, Sparkles, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { api, type GeneratedPlan } from '@/lib/api'
import { DIET_OPTIONS } from '@/lib/diets'
import { MEAL_TYPES, MEAL_TYPE_LABELS, type MealType } from '@/lib/meal-types'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function UpgradeGate() {
  return (
    <section className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-primary p-7 text-primary-foreground shadow-soft sm:p-10">
      <div className="absolute -right-20 -top-20 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
      <div className="relative max-w-2xl"><span className="flex size-12 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/15"><Crown className="size-5" /></span><p className="eyebrow mt-6 text-white/65">Planner Plus</p><h2 className="mt-2 text-3xl tracking-[-0.04em]">Your personal planning partner.</h2><p className="mt-3 text-sm leading-relaxed text-white/72 sm:text-base">Create complete weeks with AI, review every breakfast, lunch, and dinner, or add meals that are completely your own.</p><Button asChild className="mt-6 bg-white text-primary hover:bg-white/90"><Link to="/subscription">Explore Planner Plus<ChevronRight className="size-4" /></Link></Button></div>
    </section>
  )
}

function ComingSoonGate() {
  return (
    <section className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-primary p-7 text-primary-foreground shadow-soft sm:p-10">
      <div className="absolute -right-20 -top-20 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
      <div className="relative max-w-2xl">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/15"><Bot className="size-5" /></span>
        <p className="eyebrow mt-6 text-white/65">In development</p>
        <h2 className="mt-2 text-3xl tracking-[-0.04em]">Your smarter planner is on the way.</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/72 sm:text-base">We are building customizable meals and an AI planner that can create a full week for you to review and approve. Planner Plus subscriptions will open when both features are ready.</p>
        <Button asChild className="mt-6 bg-white text-primary hover:bg-white/90"><Link to="/subscription">See what is coming<ChevronRight className="size-4" /></Link></Button>
      </div>
    </section>
  )
}

function selectionKey(day: string, mealType: MealType) {
  return `${day}:${mealType}`
}

export function PlannerPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [requestText, setRequestText] = useState('')
  const [conversationStep, setConversationStep] = useState<'request' | 'diets'>('request')
  const [diets, setDiets] = useState<string[]>([])
  const [plan, setPlan] = useState<GeneratedPlan | null>(null)
  const [selectedMeals, setSelectedMeals] = useState<Set<string>>(new Set())
  const [isGenerating, setIsGenerating] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customDay, setCustomDay] = useState('Monday')
  const [customMealType, setCustomMealType] = useState<MealType>('breakfast')
  const [customDescription, setCustomDescription] = useState('')
  const [customIngredients, setCustomIngredients] = useState('')
  const [customCalories, setCustomCalories] = useState('')
  const [isSavingCustom, setIsSavingCustom] = useState(false)

  useEffect(() => {
    if (user) setDiets(user.preferences)
  }, [user])

  const selectedCount = selectedMeals.size
  const flattenedMeals = useMemo(() => plan?.days.flatMap((day) => day.meals.map((meal) => ({ ...meal, day: day.day, diets }))) ?? [], [diets, plan])

  if (!user) return null

  function toggleDiet(diet: string) {
    setDiets((current) => current.includes(diet) ? current.filter((item) => item !== diet) : [...current, diet])
  }

  async function generatePlan() {
    setIsGenerating(true)
    try {
      const result = await api.generateMealPlan(user!._id, requestText, diets)
      setPlan(result.plan)
      setSelectedMeals(new Set(result.plan.days.flatMap((day) => day.meals.map((meal) => selectionKey(day.day, meal.mealType)))))
      toast.success('Your seven-day plan is ready to review')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create a meal plan')
    } finally {
      setIsGenerating(false)
    }
  }

  function resetConversation() {
    setPlan(null)
    setConversationStep('request')
    setSelectedMeals(new Set())
  }

  function toggleMeal(day: string, mealType: MealType) {
    const key = selectionKey(day, mealType)
    setSelectedMeals((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function approvePlan() {
    const meals = flattenedMeals.filter((meal) => selectedMeals.has(selectionKey(meal.day, meal.mealType)))
    setIsApproving(true)
    try {
      await api.approveMealPlan(user!._id, meals)
      toast.success(`${meals.length} meals added to your week`)
      navigate('/')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save the selected meals')
    } finally {
      setIsApproving(false)
    }
  }

  async function saveCustomMeal(event: FormEvent) {
    event.preventDefault()
    setIsSavingCustom(true)
    try {
      await api.addCustomMeal(user!._id, {
        name: customName,
        day: customDay,
        mealType: customMealType,
        description: customDescription,
        ingredients: customIngredients.split(',').map((item) => item.trim()).filter(Boolean),
        estimatedCalories: customCalories ? Number(customCalories) : undefined,
        diets,
      })
      toast.success(`${customName} added to ${customDay}`)
      setCustomName('')
      setCustomDescription('')
      setCustomIngredients('')
      setCustomCalories('')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save your meal')
    } finally {
      setIsSavingCustom(false)
    }
  }

  return (
    <div className="page-enter">
      <header className="max-w-3xl"><p className="eyebrow flex items-center gap-2 text-primary"><Sparkles className="size-4" />Smart planner</p><h1 className="mt-3 text-balance text-4xl leading-tight tracking-[-0.045em] sm:text-5xl">Build a week around real life.</h1><p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Talk through what you need, or add a favorite meal from your own kitchen.</p></header>

      {!user.plannerPlusAvailable ? <ComingSoonGate /> : !user.hasPlusAccess ? <UpgradeGate /> : (
        <Tabs defaultValue="ai" className="mt-8">
          <TabsList className="h-12 w-full max-w-md rounded-xl bg-muted p-1">
            <TabsTrigger value="ai" className="h-10 rounded-lg px-4"><Bot className="size-4" />AI weekly plan</TabsTrigger>
            <TabsTrigger value="custom" className="h-10 rounded-lg px-4"><Plus className="size-4" />Custom meal</TabsTrigger>
          </TabsList>

          <TabsContent value="ai" className="mt-5">
            {!plan ? (
              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <section className="rounded-[1.5rem] border border-border bg-card p-4 shadow-card sm:p-6" aria-label="AI meal planner conversation">
                  <div className="flex items-center gap-3 border-b border-border pb-5"><span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Bot className="size-5" /></span><div><h2 className="text-lg">Cook planning assistant</h2><p className="text-xs text-muted-foreground">Powered by Meta Llama 3.3 70B</p></div><Badge variant="secondary" className="ml-auto">Online</Badge></div>
                  <div className="mt-5 space-y-4" aria-live="polite">
                    <div className="flex max-w-2xl items-start gap-2.5"><span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Bot className="size-4" /></span><div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">What would make next week easier? Tell me about your goals, schedule, favorite foods, budget, or anything you want to avoid.</div></div>
                    {conversationStep === 'diets' && <><div className="ml-auto flex max-w-2xl items-start justify-end gap-2.5"><div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">{requestText}</div><span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><UserRound className="size-4" /></span></div><div className="flex max-w-2xl items-start gap-2.5"><span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Bot className="size-4" /></span><div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">Any diet preferences I should follow? I selected the ones already saved in your food profile—adjust them for this week.</div></div></>}
                  </div>

                  {conversationStep === 'request' ? <div className="mt-6"><Label htmlFor="plan-request" className="sr-only">Describe your ideal week</Label><Textarea id="plan-request" value={requestText} onChange={(event) => setRequestText(event.target.value)} maxLength={800} rows={5} className="min-h-32 resize-y rounded-2xl p-4" placeholder="Example: Quick high-protein meals for two people. I work late Tuesday and Thursday, prefer leftovers for lunch, and want to keep the ingredients affordable." /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">{requestText.length}/800</span><Button onClick={() => setConversationStep('diets')} disabled={requestText.trim().length < 10}>Continue<ChevronRight className="size-4" /></Button></div></div> : <div className="mt-6"><fieldset><legend className="text-sm font-semibold">Diet preferences for this plan</legend><div className="mt-3 flex flex-wrap gap-2">{DIET_OPTIONS.map((diet) => <button key={diet} type="button" aria-pressed={diets.includes(diet)} onClick={() => toggleDiet(diet)} className={cn('min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring', diets.includes(diet) ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-primary/30')}>{diets.includes(diet) && <Check className="mr-1.5 inline size-3" />}{diet}</button>)}</div></fieldset><div className="mt-5 flex flex-wrap justify-between gap-3"><Button variant="ghost" onClick={() => setConversationStep('request')}>Back</Button><Button onClick={generatePlan} disabled={isGenerating}>{isGenerating ? <><LoaderCircle className="size-4 animate-spin" />Creating 21 meals</> : <><Sparkles className="size-4" />Create my week</>}</Button></div></div>}
                </section>
                <aside className="rounded-[1.5rem] bg-secondary/70 p-6"><MessageCircle className="size-5 text-primary" /><h2 className="mt-4 text-lg">Good details create better plans</h2><ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground"><li>• How many people are eating</li><li>• Busy nights and prep time</li><li>• Budget or ingredient limits</li><li>• Goals such as protein or variety</li></ul><p className="mt-5 border-t border-primary/10 pt-4 text-xs leading-relaxed text-muted-foreground">AI meal and calorie information is an estimate. Check ingredients for allergies and medical dietary needs.</p></aside>
              </div>
            ) : (
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4"><div><Badge variant="secondary"><Sparkles className="size-3" />Ready to review</Badge><h2 className="mt-3 text-2xl sm:text-3xl">{plan.title}</h2><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{plan.overview}</p></div><Button variant="outline" onClick={resetConversation}><RotateCcw className="size-4" />Start over</Button></div>
                <div className="mt-6 grid gap-4 xl:grid-cols-2">{plan.days.map((day) => <article key={day.day} className="rounded-[1.5rem] border border-border bg-card p-4 shadow-card sm:p-5"><div className="flex items-center justify-between"><h3 className="text-lg">{day.day}</h3><span className="text-xs font-medium text-muted-foreground">{day.meals.filter((meal) => selectedMeals.has(selectionKey(day.day, meal.mealType))).length}/3 selected</span></div><div className="mt-4 space-y-3">{day.meals.map((meal) => { const key = selectionKey(day.day, meal.mealType); const selected = selectedMeals.has(key); return <label key={key} className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors', selected ? 'border-primary/25 bg-secondary/50' : 'border-border bg-background/50')}><Checkbox checked={selected} onCheckedChange={() => toggleMeal(day.day, meal.mealType)} aria-label={`Select ${meal.name} for ${day.day}`} className="mt-1" /><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><Badge variant="outline">{MEAL_TYPE_LABELS[meal.mealType]}</Badge><span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3" />~{meal.estimatedCalories} cal</span></span><span className="mt-2 block text-sm font-semibold">{meal.name}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{meal.description}</span><span className="mt-2 block text-[0.7rem] leading-relaxed text-muted-foreground">{meal.ingredients.join(' · ')}</span></span></label>})}</div></article>)}</div>
                <div className="sticky bottom-24 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-card/95 p-4 shadow-soft backdrop-blur-xl lg:bottom-4"><div><p className="text-sm font-semibold">{selectedCount} of 21 meals selected</p><p className="text-xs text-muted-foreground">Only selected meals will be added.</p></div><Button onClick={approvePlan} disabled={isApproving || selectedCount === 0}>{isApproving ? <><LoaderCircle className="size-4 animate-spin" />Saving meals</> : <><Check className="size-4" />Approve selected meals</>}</Button></div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="custom" className="mt-5">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <form onSubmit={saveCustomMeal} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-card sm:p-7">
                <div className="flex items-center gap-3 border-b border-border pb-5"><span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary"><ChefHat className="size-5" /></span><div><h2 className="text-xl">Add your own meal</h2><p className="mt-0.5 text-xs text-muted-foreground">Save a personal recipe directly into this week.</p></div></div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2"><Label htmlFor="custom-name">Meal name</Label><Input id="custom-name" value={customName} onChange={(event) => setCustomName(event.target.value)} maxLength={120} placeholder="Mom's lentil soup" className="mt-2" required /></div><div><Label htmlFor="custom-day">Day</Label><Select value={customDay} onValueChange={setCustomDay}><SelectTrigger id="custom-day" className="mt-2 h-11 w-full"><SelectValue /></SelectTrigger><SelectContent>{DAYS.map((day) => <SelectItem key={day} value={day}>{day}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="custom-type">Meal time</Label><Select value={customMealType} onValueChange={(value) => setCustomMealType(value as MealType)}><SelectTrigger id="custom-type" className="mt-2 h-11 w-full"><SelectValue /></SelectTrigger><SelectContent>{MEAL_TYPES.map((type) => <SelectItem key={type} value={type}>{MEAL_TYPE_LABELS[type]}</SelectItem>)}</SelectContent></Select></div><div className="sm:col-span-2"><Label htmlFor="custom-description">Description <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="custom-description" value={customDescription} onChange={(event) => setCustomDescription(event.target.value)} maxLength={500} rows={3} className="mt-2" placeholder="A quick, cozy soup with lemon and herbs." /></div><div><Label htmlFor="custom-ingredients">Ingredients <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="custom-ingredients" value={customIngredients} onChange={(event) => setCustomIngredients(event.target.value)} placeholder="lentils, carrots, lemon" className="mt-2" /><p className="mt-1.5 text-xs text-muted-foreground">Separate ingredients with commas.</p></div><div><Label htmlFor="custom-calories">Estimated calories <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="custom-calories" type="number" min="1" max="2500" value={customCalories} onChange={(event) => setCustomCalories(event.target.value)} placeholder="420" className="mt-2" /></div></div>
                <Button type="submit" disabled={isSavingCustom} className="mt-6 w-full sm:w-auto">{isSavingCustom ? <><LoaderCircle className="size-4 animate-spin" />Saving meal</> : <><Plus className="size-4" />Add to meal plan</>}</Button>
              </form>
              <aside className="rounded-[1.5rem] bg-secondary/70 p-6"><ChefHat className="size-5 text-primary" /><h2 className="mt-4 text-lg">Your meals, your way</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Custom meals appear alongside discovered and AI-created options in your weekly planner. Add just a name and slot, or include details for a more useful card.</p></aside>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
