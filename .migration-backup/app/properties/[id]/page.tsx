import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Bath, BedDouble, CalendarDays, MapPin, Maximize, Phone, Sofa, User } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Profile, Property } from "@/lib/types"
import { formatRent, labelFor, PROPERTY_TYPES, FURNISHING_OPTIONS } from "@/lib/constants"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PropertyGallery } from "@/components/properties/property-gallery"
import { FavoriteButton } from "@/components/properties/favorite-button"
import { InquiryForm } from "@/components/properties/inquiry-form"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .single()

  if (!property) notFound()
  const p = property as Property

  const { data: ownerData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", p.owner_id)
    .single()
  const owner = ownerData as Profile | null

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isFavorited = false
  let role: string | undefined
  if (user) {
    role = user.user_metadata?.role
    const { data: fav } = await supabase
      .from("favorites")
      .select("id")
      .eq("renter_id", user.id)
      .eq("property_id", id)
      .maybeSingle()
    isFavorited = !!fav
  }

  const facts = [
    { icon: BedDouble, label: "Bedrooms", value: `${p.bedrooms} BHK` },
    { icon: Bath, label: "Bathrooms", value: `${p.bathrooms}` },
    { icon: Maximize, label: "Area", value: p.area_sqft ? `${p.area_sqft} sqft` : "—" },
    { icon: Sofa, label: "Furnishing", value: labelFor(FURNISHING_OPTIONS, p.furnishing) },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/properties"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="flex flex-col gap-8">
              <PropertyGallery images={p.images} title={p.title} />

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{labelFor(PROPERTY_TYPES, p.property_type)}</Badge>
                  {p.status === "rented" && <Badge variant="destructive">Rented</Badge>}
                </div>
                <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground">
                  {p.title}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {p.address ? `${p.address}, ${p.city}` : p.city}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {facts.map((f) => (
                  <div key={f.label} className="rounded-lg border border-border bg-card p-4">
                    <f.icon className="h-5 w-5 text-primary" />
                    <p className="mt-2 text-xs text-muted-foreground">{f.label}</p>
                    <p className="font-medium text-foreground">{f.value}</p>
                  </div>
                ))}
              </div>

              <div>
                <h2 className="text-lg font-semibold text-foreground">About this home</h2>
                <p className="mt-3 whitespace-pre-line text-pretty leading-relaxed text-muted-foreground">
                  {p.description || "The owner has not added a description for this property yet."}
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-20 lg:self-start">
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-foreground">
                    {formatRent(p.rent_amount)}
                  </span>
                  <span className="text-muted-foreground">/month</span>
                </div>

                <div className="mt-5">
                  <FavoriteButton
                    propertyId={p.id}
                    initialFavorited={isFavorited}
                    isLoggedIn={!!user}
                  />
                </div>

                <Separator className="my-6" />

                <h3 className="font-semibold text-foreground">Contact owner</h3>
                {owner && (
                  <div className="mt-3 flex flex-col gap-2 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" />
                      {owner.full_name || "Property owner"}
                    </p>
                    {owner.phone && (
                      <p className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        {owner.phone}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  <InquiryForm
                    propertyId={p.id}
                    isLoggedIn={!!user}
                    isRenter={role !== "owner"}
                  />
                </div>

                <Separator className="my-6" />

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Listed on{" "}
                  {new Date(p.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
