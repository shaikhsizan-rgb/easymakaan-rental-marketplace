import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { ArrowLeft, Bath, BedDouble, Building2, MapPin, Maximize } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Property, Profile } from "@/lib/types"
import { formatRent, labelFor, PROPERTY_TYPES, FURNISHING_OPTIONS } from "@/lib/constants"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PropertyGallery } from "@/components/properties/property-gallery"
import { FavoriteButton } from "@/components/properties/favorite-button"
import { InquiryForm } from "@/components/properties/inquiry-form"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default function PropertyDetailPage({ id }: { id: string }) {
  const [property, setProperty] = useState<Property | null>(null)
  const [owner, setOwner] = useState<Profile | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isRenter, setIsRenter] = useState(false)
  const [isFavorited, setIsFavorited] = useState(false)
  const [loading, setLoading] = useState(true)
  const [, navigate] = useLocation()

  useEffect(() => {
    if (!id) return
    const supabase = createClient()

    async function load() {
      const [{ data: propData }, { data: { user } }] = await Promise.all([
        supabase.from("properties").select("*").eq("id", id).single(),
        supabase.auth.getUser(),
      ])

      if (!propData) {
        navigate("/properties")
        return
      }

      setProperty(propData as Property)

      const ownerRes = await supabase.from("profiles").select("*").eq("id", (propData as Property).owner_id).single()
      setOwner(ownerRes.data as Profile | null)

      if (user) {
        setIsLoggedIn(true)
        const role = user.user_metadata?.role
        setIsRenter(role === "renter")

        const favRes = await supabase.from("favorites").select("id").eq("renter_id", user.id).eq("property_id", id).maybeSingle()
        setIsFavorited(!!favRes.data)
      }

      setLoading(false)
    }

    load()
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1 bg-secondary/20">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="h-10 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-6 h-[400px] animate-pulse rounded-xl bg-muted" />
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (!property) return null

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/properties"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <PropertyGallery images={property.images} title={property.title} />

              <div className="mt-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{labelFor(PROPERTY_TYPES, property.property_type)}</Badge>
                      {property.status === "rented" && <Badge variant="destructive">Rented</Badge>}
                    </div>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                      {property.title}
                    </h1>
                    <p className="mt-1 flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      {property.address ? `${property.address}, ${property.city}` : property.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">{formatRent(property.rent_amount)}</p>
                    <p className="text-sm text-muted-foreground">/month</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-6 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <BedDouble className="h-4 w-4 text-primary" />
                    {property.bedrooms} Bedrooms
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Bath className="h-4 w-4 text-primary" />
                    {property.bathrooms} Bathrooms
                  </span>
                  {property.area_sqft && (
                    <span className="flex items-center gap-1.5">
                      <Maximize className="h-4 w-4 text-primary" />
                      {property.area_sqft} sq ft
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-primary" />
                    {labelFor(FURNISHING_OPTIONS, property.furnishing)}
                  </span>
                </div>

                {property.description && (
                  <>
                    <Separator className="my-6" />
                    <div>
                      <h2 className="font-semibold text-foreground">About this property</h2>
                      <p className="mt-3 leading-relaxed text-muted-foreground whitespace-pre-line">
                        {property.description}
                      </p>
                    </div>
                  </>
                )}

                {owner && (
                  <>
                    <Separator className="my-6" />
                    <div>
                      <h2 className="font-semibold text-foreground">Listed by</h2>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          {owner.full_name?.charAt(0) || "U"}
                        </span>
                        <div>
                          <p className="font-medium text-foreground">{owner.full_name}</p>
                          {owner.phone && <p className="text-sm text-muted-foreground">{owner.phone}</p>}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="sticky top-24 flex flex-col gap-4">
                <div className="rounded-xl border border-border bg-card p-5">
                  <h2 className="font-semibold text-foreground">Contact owner</h2>
                  <div className="mt-4">
                    <InquiryForm
                      propertyId={property.id}
                      propertyTitle={property.title}
                      propertyCity={property.city}
                      isLoggedIn={isLoggedIn}
                      isRenter={isRenter}
                    />
                  </div>
                </div>

                {isRenter && (
                  <FavoriteButton
                    propertyId={property.id}
                    initialFavorited={isFavorited}
                    isLoggedIn={isLoggedIn}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
