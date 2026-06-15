import { useEffect, useState } from "react"
import { Link } from "wouter"
import { ArrowRight, Building2, KeyRound, ShieldCheck, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Property } from "@/lib/types"
import { POPULAR_CITIES } from "@/lib/constants"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { HeroSearch } from "@/components/home/hero-search"
import { PropertyCard } from "@/components/property-card"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const [featured, setFeatured] = useState<Property[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from("properties")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => setFeatured((data as Property[]) ?? []))
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/hero-home.png"
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-foreground/60" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-background/15 px-3 py-1 text-sm font-medium text-background backdrop-blur">
                <Sparkles className="h-4 w-4" />
                Thousands of verified homes
              </span>
              <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-background sm:text-5xl lg:text-6xl">
                Find a place you'll love to call home
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-background/85">
                Browse rentals from trusted owners, connect directly, and move in with confidence.
                No brokers, no hassle.
              </p>
            </div>

            <div className="mt-8 max-w-3xl">
              <HeroSearch />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-background/80">
              <span>Popular:</span>
              {POPULAR_CITIES.slice(0, 5).map((city) => (
                <Link
                  key={city}
                  href={`/properties?city=${encodeURIComponent(city)}`}
                  className="underline-offset-4 hover:text-background hover:underline"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Featured homes
              </h2>
              <p className="mt-2 text-muted-foreground">
                Freshly listed properties ready for their next tenant.
              </p>
            </div>
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <Link href="/properties">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {featured.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <p className="text-muted-foreground">
                No listings yet. Be the first to{" "}
                <Link href="/auth/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
                  list a property
                </Link>
                .
              </p>
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Button asChild variant="outline">
              <Link href="/properties">
                View all listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-secondary/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How EasyMakaan works
            </h2>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Building2,
                  title: "Discover homes",
                  body: "Search by city, budget, and property type to find rentals that fit your needs.",
                },
                {
                  icon: KeyRound,
                  title: "Connect directly",
                  body: "Message owners directly and schedule visits — no middlemen, no extra fees.",
                },
                {
                  icon: ShieldCheck,
                  title: "Move in confidently",
                  body: "Save your favorites, compare options, and rent the home you love.",
                },
              ].map((step) => (
                <div key={step.title} className="flex flex-col items-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <step.icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 max-w-xs text-pretty leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Owner CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl bg-primary px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="text-balance text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
              Own a property? List it for free.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-primary-foreground/85">
              Reach thousands of renters looking for their next home. Create your listing in minutes
              and manage everything from one dashboard.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-8">
              <Link href="/auth/sign-up">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
