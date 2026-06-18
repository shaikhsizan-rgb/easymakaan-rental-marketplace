import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { Building2, Eye, Home, Inbox, MessageSquare, Pencil, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Inquiry, Property } from "@/lib/types"
import { formatRent } from "@/lib/constants"
import { DashboardShell, StatCard } from "@/components/dashboard/dashboard-shell"
import { DeletePropertyButton } from "@/components/dashboard/delete-property-button"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function OwnerDashboardPage() {
  const [, navigate] = useLocation()
  const [properties, setProperties] = useState<Property[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate("/auth/login"); return }
      if (user.email === "easymakaan@gmail.com") { navigate("/dashboard/admin"); return }
      if (user.user_metadata?.role !== "owner") { navigate("/dashboard/renter"); return }

      const [{ data: propData }, { data: inqData }] = await Promise.all([
        supabase.from("properties").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
        supabase.from("inquiries").select("*"),
      ])

      setProperties((propData as Property[]) ?? [])
      setInquiries((inqData as Inquiry[]) ?? [])
      setLoading(false)
    }

    load()
  }, [])

  const availableCount = properties.filter((p) => p.status === "available").length

  return (
    <DashboardShell
      title="Owner dashboard"
      description="Manage your listings and view renter inquiries."
      action={
        <Button asChild>
          <Link href="/dashboard/owner/new">
            <Plus className="h-4 w-4" />
            List property
          </Link>
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total listings" value={properties.length} icon={<Building2 className="h-5 w-5" />} />
            <StatCard label="Available now" value={availableCount} icon={<Home className="h-5 w-5" />} />
            <StatCard label="Total inquiries" value={inquiries.length} icon={<MessageSquare className="h-5 w-5" />} />
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Your listings</h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/owner/inquiries">
                  <Inbox className="h-4 w-4" />
                  All inquiries
                </Link>
              </Button>
            </div>

            {properties.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-border bg-card p-12 text-center">
                <p className="text-muted-foreground">
                  You haven't listed any properties yet.{" "}
                  <Link href="/dashboard/owner/new" className="font-medium text-primary underline-offset-4 hover:underline">
                    Create your first listing
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {properties.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{p.title}</p>
                        <p className="text-sm text-muted-foreground">{p.city} · {formatRent(p.rent_amount)}/mo</p>
                        <Badge variant={p.status === "available" ? "default" : "secondary"} className="mt-1 text-xs">
                          {p.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button asChild variant="ghost" size="icon" aria-label="View">
                        <Link href={`/properties/${p.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="icon" aria-label="Edit">
                        <Link href={`/dashboard/owner/${p.id}`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <DeletePropertyButton propertyId={p.id} title={p.title} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  )
}
