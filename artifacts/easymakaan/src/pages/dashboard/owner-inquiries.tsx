import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, Inbox, Mail, Phone, Send, User } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import type { Inquiry, Profile, Property } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

export default function OwnerInquiriesPage() {
  const [, navigate] = useLocation()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [propertyMap, setPropertyMap] = useState<Map<string, Property>>(new Map())
  const [renterMap, setRenterMap] = useState<Map<string, Profile>>(new Map())
  const [ownerProfile, setOwnerProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState<Record<string, string>>({})
  const [sending, setSending] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate("/auth/login"); return }
      if (user.user_metadata?.role !== "owner") { navigate("/dashboard/renter"); return }

      const [{ data: profileData }, { data: propertyData }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("properties").select("*").eq("owner_id", user.id),
      ])
      setOwnerProfile(profileData as Profile ?? null)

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

  async function handleSendReply(inq: Inquiry) {
    const reply = (replyText[inq.id] ?? "").trim()
    if (!reply) return

    const renter = renterMap.get(inq.renter_id)
    const property = propertyMap.get(inq.property_id)
    if (!renter || !property) return

    setSending(inq.id)
    try {
      const supabase = createClient()

      const { error: dbError } = await supabase
        .from("inquiries")
        .update({ owner_reply: reply, replied_at: new Date().toISOString(), status: "responded" })
        .eq("id", inq.id)

      if (dbError) throw dbError

      await fetch("/api-notify/notify/inquiry-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          renterEmail: renter.email,
          renterName: renter.full_name,
          ownerName: ownerProfile?.full_name,
          propertyTitle: property.title,
          propertyCity: property.city,
          reply,
        }),
      })

      setInquiries((prev) =>
        prev.map((i) =>
          i.id === inq.id
            ? { ...i, owner_reply: reply, replied_at: new Date().toISOString(), status: "responded" }
            : i
        )
      )
      setReplyText((prev) => ({ ...prev, [inq.id]: "" }))
      setExpandedId(null)
      toast.success("Reply sent to renter's email")
    } catch {
      toast.error("Failed to send reply. Please try again.")
    } finally {
      setSending(null)
    }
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
                const isExpanded = expandedId === inq.id
                const replied = inq.status === "responded"

                return (
                  <div key={inq.id} className="rounded-xl border border-border bg-card p-5">
                    {/* Header row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="flex items-center gap-2 font-medium text-foreground">
                            <User className="h-4 w-4 text-primary" />
                            {renter?.full_name || "A renter"}
                          </p>
                          {replied ? (
                            <Badge variant="secondary" className="text-[11px] text-emerald-700 bg-emerald-50 border-emerald-200">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Replied
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[11px]">
                              Pending
                            </Badge>
                          )}
                        </div>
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

                    {/* Renter message */}
                    <p className="mt-3 rounded-lg bg-secondary/40 p-3 text-sm text-foreground">
                      {inq.message}
                    </p>

                    {/* Existing reply */}
                    {replied && inq.owner_reply && !isExpanded && (
                      <div className="mt-3 rounded-lg border-l-2 border-primary bg-primary/5 px-3 py-2">
                        <p className="mb-1 text-xs font-medium text-primary">Your reply</p>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{inq.owner_reply}</p>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        {new Date(inq.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-xs"
                        onClick={() => setExpandedId(isExpanded ? null : inq.id)}
                      >
                        {isExpanded ? (
                          <><ChevronUp className="h-3.5 w-3.5" /> Cancel</>
                        ) : replied ? (
                          <><ChevronDown className="h-3.5 w-3.5" /> Edit reply</>
                        ) : (
                          <><Send className="h-3.5 w-3.5" /> Reply</>
                        )}
                      </Button>
                    </div>

                    {/* Inline reply form */}
                    {isExpanded && (
                      <div className="mt-3 space-y-2 border-t border-border pt-3">
                        <Textarea
                          placeholder="Write your reply to the renter…"
                          rows={4}
                          className="resize-none text-sm"
                          value={replyText[inq.id] ?? inq.owner_reply ?? ""}
                          onChange={(e) =>
                            setReplyText((prev) => ({ ...prev, [inq.id]: e.target.value }))
                          }
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setExpandedId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            disabled={!(replyText[inq.id] ?? "").trim() || sending === inq.id}
                            onClick={() => handleSendReply(inq)}
                          >
                            {sending === inq.id ? (
                              "Sending…"
                            ) : (
                              <><Send className="mr-1.5 h-3.5 w-3.5" /> Send reply</>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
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
