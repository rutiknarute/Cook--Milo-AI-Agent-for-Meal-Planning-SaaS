import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const ROTATING_WORDS = ['ketogenic.', 'vegan.', 'gluten-free.', 'pescetarian.', 'your rules.']

function RotatingWord() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let index = 0
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1 })
      ROTATING_WORDS.forEach(() => {
        tl.to(el, { yPercent: -100, duration: 0.5, ease: 'power3.inOut', delay: 1.4 })
      })
    })

    const interval = setInterval(() => {
      index = (index + 1) % ROTATING_WORDS.length
      if (index === 0) {
        gsap.set(el, { yPercent: 0 })
      }
    }, 1900)

    return () => {
      ctx.revert()
      clearInterval(interval)
    }
  }, [])

  return (
    <span className="relative inline-block h-[1.2em] overflow-hidden align-bottom">
      <span ref={ref} className="flex flex-col">
        {ROTATING_WORDS.map((word) => (
          <span key={word} className="h-[1.2em] leading-[1.2em]">
            {word}
          </span>
        ))}
      </span>
    </span>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <span className="font-heading text-2xl italic">cook</span>

        <div className="max-w-md">
          <p className="eyebrow text-primary-foreground/70">Weekly meal planning</p>
          <h1 className="mt-3 font-heading text-5xl leading-[1.05] italic">
            Eat well,
            <br />
            <RotatingWord />
          </h1>
        </div>

        <p className="max-w-sm text-sm text-primary-foreground/70">
          Search real recipes, filter by diet, and build your week — one plate at a time.
        </p>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(transparent, transparent 39px, rgba(255,255,255,0.06) 40px)',
          }}
        />
      </div>

      <div className="flex items-center justify-center bg-background px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="font-heading text-2xl italic text-primary">cook</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
