import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { Heart, Home, MessageSquare } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Favorite, Inquiry, Property } from "@/lib/types"
import { formatRent } from "@/lib/constants"
import { DashboardShell, StatCard } from "@/components/dashboard/dashboard-shell"
import { PropertyCard } from "@/components/property-card"

export default function RenterDashboardPage() {
  const [, navigate] = useLocation()
  const [favorites, setFavorites] = useState<Property[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate("/auth/login"); return }
      if (user.user_metadata?.role === "owner") { navigate("/dashboard/owner"); return }

      const [{ data: favData }, { data: inqData }] = await Promise.all([
        supabase.from("favorites").select("*").eq("renter_id", user.id),
        supabase.from("inquiries").select("*").eq("renter_id", user.id).order("created_at", { ascending: false }),
      ])

      const favs = (favData as Favorite[]) ?? []
      const inqs = (inqData as Inquiry[]) ?? []
      setInquiries(inqs)

      if (favs.length > 0) {
        const propertyIds = favs.map((f) => f.property_id)
        const { data: propData } = await supabase.from("properties").select("*").in("id", propertyIds)
        setFavorites((propData as Property[]) ?? [])
      }

      setLoading(false)
    }

    load()
  }, [])

  return (
    <DashboardShell
      title="Your saved homes"
      description="Manage your saved properties and inquiries."
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Saved homes" value={favorites.length} icon={<Heart className="h-5 w-5" />} />
            <StatCard label="Inquiries sent" value={inquiries.length} icon={<MessageSquare className="h-5 w-5" />} />
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-foreground">Saved homes</h2>

            {favorites.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-border bg-card p-12 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Home className="h-7 w-7" />
                </span>
                <h3 className="mt-5 font-semibold text-foreground">No saved homes yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Browse properties and save the ones you like.{" "}
                  <Link href="/properties" className="font-medium text-primary underline-offset-4 hover:underline">
                    Browse now
                  </Link>
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </div>

          {inquiries.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-foreground">Your inquiries</h2>
              <div className="mt-4 flex flex-col gap-3">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="rounded-xl border border-border bg-card p-4">
                    <p className="text-sm text-foreground">{inq.message}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(inq.created_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  )
}
