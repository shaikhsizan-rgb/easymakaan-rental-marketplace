import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import {
  Building2,
  CheckCircle2,
  Circle,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { DashboardShell, StatCard } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const ADMIN_EMAIL = "easymakaan@gmail.com"

type ContactMessage = {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string
  message: string
  status: "open" | "resolved"
  created_at: string
}

type Inquiry = {
  id: string
  property_id: string
  renter_id: string
  message: string
  status: "pending" | "responded"
  created_at: string
  renter?: { full_name: string; email: string } | null
  property?: { title: string; city: string } | null
}

export default function AdminDashboardPage() {
  const [, navigate] = useLocation()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [profileCount, setProfileCount] = useState<number>(0)
  const [propertyCount, setPropertyCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { navigate("/auth/login"); return }
        if (user.email !== ADMIN_EMAIL) { navigate("/"); return }

        const [
          { data: msgData },
          { data: inqData },
          { count: userCount },
          { count: propCount },
        ] = await Promise.all([
          supabase
            .from("contact_messages")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(10),
          supabase
            .from("inquiries")
            .select("*, renter:profiles!renter_id(full_name, email), property:properties(title, city)")
            .order("created_at", { ascending: false })
            .limit(10),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("properties").select("*", { count: "exact", head: true }),
        ])

        setMessages((msgData as ContactMessage[]) ?? [])
        setInquiries((inqData as unknown as Inquiry[]) ?? [])
        setProfileCount(userCount ?? 0)
        setPropertyCount(propCount ?? 0)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function toggleMessageStatus(msg: ContactMessage) {
    setToggling(msg.id)
    const supabase = createClient()
    const next = msg.status === "open" ? "resolved" : "open"
    const { error } = await supabase.from("contact_messages").update({ status: next }).eq("id", msg.id)
    if (error) { toast.error("Could not update status"); setToggling(null); return }
    setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, status: next } : m))
    toast.success(next === "resolved" ? "Marked as resolved" : "Reopened")
    setToggling(null)
  }

  const openMessages = messages.filter((m) => m.status === "open")
  const pendingInquiries = inquiries.filter((i) => i.status === "pending")

  return (
    <DashboardShell
      title="Admin dashboard"
      description="Platform overview for easymakaan@gmail.com"
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-10">

          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Registered users"
              value={profileCount}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="Properties listed"
              value={propertyCount}
              icon={<Building2 className="h-5 w-5" />}
            />
            <StatCard
              label="Unread messages"
              value={openMessages.length}
              icon={<Mail className="h-5 w-5" />}
            />
            <StatCard
              label="Pending inquiries"
              value={pendingInquiries.length}
              icon={<MessageSquare className="h-5 w-5" />}
            />
          </div>

          {/* Quick links */}
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/dashboard/admin/contact">
              <div className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Contact messages</p>
                    <p className="text-xs text-muted-foreground">{messages.length} total</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {openMessages.length > 0 && (
                    <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5 text-xs">
                      {openMessages.length}
                    </Badge>
                  )}
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                </div>
              </div>
            </Link>

            <Link href="/properties">
              <div className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Browse properties</p>
                    <p className="text-xs text-muted-foreground">{propertyCount} listed</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </div>
            </Link>

            <Link href="/dashboard/owner/inquiries">
              <div className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Inbox className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Inquiries</p>
                    <p className="text-xs text-muted-foreground">{inquiries.length} recent</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </div>
            </Link>
          </div>

          {/* Two-column: recent messages + recent inquiries */}
          <div className="grid gap-8 lg:grid-cols-2">

            {/* Recent contact messages */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Recent messages
                  {openMessages.length > 0 && (
                    <Badge className="ml-2 h-5 min-w-5 justify-center rounded-full px-1.5 text-xs">
                      {openMessages.length} open
                    </Badge>
                  )}
                </h2>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard/admin/contact">View all</Link>
                </Button>
              </div>

              {messages.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-border bg-card p-8 text-center">
                  <p className="text-sm text-muted-foreground">No contact messages yet.</p>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-3">
                  {messages.slice(0, 5).map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "rounded-xl border bg-card p-4 transition-colors",
                        msg.status === "open" ? "border-primary/30 bg-primary/5" : "border-border opacity-60"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground text-sm truncate">{msg.name}</span>
                            <Badge variant={msg.status === "open" ? "default" : "secondary"} className="text-xs shrink-0">
                              {msg.status}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground truncate">{msg.subject}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                            <a href={`mailto:${msg.email}`} className="flex items-center gap-1 hover:text-primary">
                              <Mail className="h-3 w-3" />{msg.email}
                            </a>
                            {msg.phone && (
                              <a href={`tel:${msg.phone}`} className="flex items-center gap-1 hover:text-primary">
                                <Phone className="h-3 w-3" />{msg.phone}
                              </a>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          disabled={toggling === msg.id}
                          onClick={() => toggleMessageStatus(msg)}
                          title={msg.status === "open" ? "Mark resolved" : "Reopen"}
                        >
                          {toggling === msg.id
                            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            : msg.status === "open"
                            ? <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                            : <Circle className="h-3.5 w-3.5 text-muted-foreground" />}
                        </Button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">{msg.message}</p>
                      <p className="mt-1.5 text-xs text-muted-foreground/60">
                        {new Date(msg.created_at).toLocaleDateString("en-IN", {
                          day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent inquiries */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Recent inquiries
                  {pendingInquiries.length > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 justify-center rounded-full px-1.5 text-xs">
                      {pendingInquiries.length} pending
                    </Badge>
                  )}
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-border bg-card p-8 text-center">
                  <p className="text-sm text-muted-foreground">No inquiries yet.</p>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-3">
                  {inquiries.slice(0, 5).map((inq) => (
                    <div key={inq.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground text-sm truncate">
                              {inq.renter?.full_name ?? "Unknown renter"}
                            </span>
                            <Badge variant={inq.status === "pending" ? "default" : "secondary"} className="text-xs shrink-0">
                              {inq.status}
                            </Badge>
                          </div>
                          {inq.renter?.email && (
                            <a href={`mailto:${inq.renter.email}`} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary mt-0.5">
                              <Mail className="h-3 w-3" />{inq.renter.email}
                            </a>
                          )}
                          {inq.property && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              🏠 {inq.property.title} · {inq.property.city}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground/60">
                          {new Date(inq.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">{inq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </DashboardShell>
  )
}
