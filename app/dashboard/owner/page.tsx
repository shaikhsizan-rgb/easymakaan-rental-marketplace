import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import { Building2, Eye, Home, Inbox, MessageSquare, Pencil, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Inquiry, Property } from "@/lib/types"
import { formatRent } from "@/lib/constants"
import { DashboardShell, StatCard } from "@/components/dashboard/dashboard-shell"
import { DeletePropertyButton } from "@/components/dashboard/delete-property-button"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default async function OwnerDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  if (user.user_metadata?.role !== "owner") redirect("/dashboard/renter")

  const { data: propertyData } = await supabase
    .from("properties")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
  const properties = (propertyData as Property[]) ?? []

  const { data: inquiryData } = await supabase
    .from("inquiries")
    .select("*")
  const inquiries = (inquiryData as Inquiry[]) ?? []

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
              View inquiries
            </Link>
          </Button>
        </div>

        {properties.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3">
            {properties.map((p) => {
              const count = inquiries.filter((i) => i.property_id === p.id).length
              return (
                <div
                  key={p.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-28">
                    {p.images?.[0] ? (
                      <Image src={p.images[0] || "/placeholder.svg"} alt={p.title} fill sizes="120px" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-medium text-foreground">{p.title}</h3>
                      <Badge variant={p.status === "available" ? "secondary" : "destructive"}>
                        {p.status === "available" ? "Available" : "Rented"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{p.city}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{formatRent(p.rent_amount)}/mo</span>
                      <span>{p.bedrooms} BHK</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {count} {count === 1 ? "inquiry" : "inquiries"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button asChild variant="ghost" size="icon" aria-label="View listing">
                      <Link href={`/properties/${p.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="icon" aria-label="Edit listing">
                      <Link href={`/dashboard/owner/${p.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <DeletePropertyButton propertyId={p.id} title={p.title} />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Building2 className="h-7 w-7" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-foreground">No listings yet</h3>
            <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
              Create your first listing to start receiving inquiries from renters.
            </p>
            <Button asChild className="mt-6">
              <Link href="/dashboard/owner/new">
                <Plus className="h-4 w-4" />
                List your first property
              </Link>
            </Button>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}
