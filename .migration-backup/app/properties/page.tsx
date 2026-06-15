import { SearchX } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Property } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PropertyFilters } from "@/components/properties/property-filters"
import { PropertyCard } from "@/components/property-card"

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{
    city?: string
    type?: string
    furnishing?: string
    bedrooms?: string
    minRent?: string
    maxRent?: string
  }>
}) {
  const sp = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from("properties")
    .select("*")
    .eq("status", "available")
    .order("created_at", { ascending: false })

  if (sp.city) query = query.ilike("city", `%${sp.city}%`)
  if (sp.type) query = query.eq("property_type", sp.type)
  if (sp.furnishing) query = query.eq("furnishing", sp.furnishing)
  if (sp.bedrooms) query = query.gte("bedrooms", Number(sp.bedrooms))
  if (sp.minRent) query = query.gte("rent_amount", Number(sp.minRent))
  if (sp.maxRent) query = query.lte("rent_amount", Number(sp.maxRent))

  const { data } = await query
  const properties = (data as Property[]) ?? []

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {sp.city ? `Rentals in ${sp.city}` : "Browse rentals"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {properties.length} {properties.length === 1 ? "home" : "homes"} available
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="lg:sticky lg:top-20 lg:self-start">
              <PropertyFilters />
            </aside>

            <div>
              {properties.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-16 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <SearchX className="h-7 w-7" />
                  </span>
                  <h2 className="mt-5 text-lg font-semibold text-foreground">No homes found</h2>
                  <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                    Try adjusting your filters or searching a different city to see more results.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
