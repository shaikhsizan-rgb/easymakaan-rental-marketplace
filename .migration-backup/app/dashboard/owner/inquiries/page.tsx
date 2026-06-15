import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, Inbox, Mail, Phone, User } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Inquiry, Profile, Property } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function OwnerInquiriesPage() {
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
  const properties = (propertyData as Property[]) ?? []
  const propertyMap = new Map(properties.map((p) => [p.id, p]))

  const { data: inquiryData } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
  const inquiries = (inquiryData as Inquiry[]) ?? []

  const renterIds = Array.from(new Set(inquiries.map((i) => i.renter_id)))
  let renterMap = new Map<string, Profile>()
  if (renterIds.length > 0) {
    const { data: renterData } = await supabase
      .from("profiles")
      .select("*")
      .in("id", renterIds)
    renterMap = new Map(((renterData as Profile[]) ?? []).map((r) => [r.id, r]))
  }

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

          {inquiries.length > 0 ? (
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
                      <span className="text-xs text-muted-foreground">
                        {new Date(inq.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <p className="mt-4 rounded-lg bg-secondary/50 p-3 text-sm leading-relaxed text-foreground">
                      {inq.message}
                    </p>

                    {property && (
                      <p className="mt-3 text-sm text-muted-foreground">
                        Regarding:{" "}
                        <Link
                          href={`/properties/${property.id}`}
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {property.title}
                        </Link>
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Inbox className="h-7 w-7" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-foreground">No inquiries yet</h2>
              <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                When renters reach out about your listings, their messages will appear here.
              </p>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
