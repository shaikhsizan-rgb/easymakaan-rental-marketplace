import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { ArrowLeft, Inbox, Mail, Phone, User } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Inquiry, Profile, Property } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default function OwnerInquiriesPage() {
  const [, navigate] = useLocation()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [propertyMap, setPropertyMap] = useState<Map<string, Property>>(new Map())
  const [renterMap, setRenterMap] = useState<Map<string, Profile>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate("/auth/login"); return }
      if (user.user_metadata?.role !== "owner") { navigate("/dashboard/renter"); return }

      const { data: propertyData } = await supabase.from("properties").select("*").eq("owner_id", user.id)
      const properties = (propertyData as Property[]) ?? []
      setPropertyMap(new Map(properties.map((p) => [p.id, p])))

      const { data: inquiryData } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false })
      const inqs = (inquiryData as Inquiry[]) ?? []
      setInquiries(inqs)

      const renterIds = Array.from(new Set(inqs.map((i) => i.renter_id)))
      if (renterIds.length > 0) {
        const { data: renterData } = await supabase.from("profiles").select("*").in("id", renterIds)
        setRenterMap(new Map(((renterData as Profile[]) ?? []).map((r) => [r.id, r])))
      }

      setLoading(false)
    }

    load()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/dashboard/owner"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Renter inquiries
          </h1>
          <p className="mt-1 text-muted-foreground">
            Messages from renters interested in your properties.
          </p>

          {loading ? (
            <div className="mt-8 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : inquiries.length > 0 ? (
            <div className="mt-8 flex flex-col gap-4">
              {inquiries.map((inq) => {
                const property = propertyMap.get(inq.property_id)
                const renter = renterMap.get(inq.renter_id)
                return (
                  <div key={inq.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="flex items-center gap-2 font-medium text-foreground">
                          <User className="h-4 w-4 text-primary" />
                          {renter?.full_name || "A renter"}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          {renter?.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5" />
                              {renter.email}
                            </span>
                          )}
                          {renter?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5" />
                              {renter.phone}
                            </span>
                          )}
                        </div>
                      </div>
                      {property && (
                        <Link
                          href={`/properties/${property.id}`}
                          className="text-sm font-medium text-primary hover:underline underline-offset-4"
                        >
                          {property.title}
                        </Link>
                      )}
                    </div>
                    <p className="mt-3 rounded-lg bg-secondary/40 p-3 text-sm text-foreground">
                      {inq.message}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(inq.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Inbox className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-semibold text-foreground">No inquiries yet</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                When renters message you about your properties, they'll appear here.
              </p>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
