import { useEffect, useState } from "react"
import { useLocation } from "wouter"
import {
  CheckCircle2,
  Circle,
  Inbox,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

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

const ADMIN_EMAIL = "support@easymakaan.com"

export default function AdminContactPage() {
  const [, navigate] = useLocation()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all")
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase!.auth.getUser().then(({ data: { user } }) => {
      if (!user) { navigate("/auth/login"); return }
      if (user.email !== ADMIN_EMAIL && user.user_metadata?.role !== "admin") {
        navigate("/")
        return
      }
      fetchMessages()
    })
  }, [])

  async function fetchMessages() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase!.from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
    setMessages((data as ContactMessage[]) ?? [])
    setLoading(false)
  }

  async function toggleStatus(msg: ContactMessage) {
    setToggling(msg.id)
    const supabase = createClient()
    const next = msg.status === "open" ? "resolved" : "open"
    const { error } = await supabase!.from("contact_messages").update({ status: next }).eq("id", msg.id)
    if (error) { toast.error("Could not update status"); setToggling(null); return }
    setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, status: next } : m))
    toast.success(next === "resolved" ? "Marked as resolved" : "Reopened")
    setToggling(null)
  }

  async function deleteMessage(id: string) {
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase!.from("contact_messages").delete().eq("id", id)
    if (error) { toast.error("Could not delete message"); setDeleting(null); return }
    setMessages((prev) => prev.filter((m) => m.id !== id))
    toast.success("Message deleted")
    setDeleting(null)
  }

  const filtered = messages.filter((m) => {
    if (filter === "open" && m.status !== "open") return false
    if (filter === "resolved" && m.status !== "resolved") return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      )
    }
    return true
  })

  const openCount = messages.filter((m) => m.status === "open").length

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Contact messages
              </h1>
              <p className="mt-1 text-muted-foreground">
                {loading ? "Loading…" : `${messages.length} total · ${openCount} open`}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={fetchMessages}>
              Refresh
            </Button>
          </div>

          {/* Toolbar */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, subject…"
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "open", "resolved"] as const).map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="capitalize"
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          {/* Messages */}
          {loading ? (
            <div className="mt-8 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-border bg-card p-16 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground" />
              <h2 className="mt-4 font-semibold text-foreground">No messages found</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {search ? "Try a different search term." : "No contact messages yet."}
              </p>
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-4">
              {filtered.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "rounded-xl border bg-card p-5 shadow-sm transition-colors",
                    msg.status === "resolved" ? "border-border opacity-70" : "border-border",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">{msg.name}</span>
                        <Badge
                          variant={msg.status === "open" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {msg.status}
                        </Badge>
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                          {msg.subject}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <a href={`mailto:${msg.email}`} className="flex items-center gap-1 hover:text-primary">
                          <Mail className="h-3.5 w-3.5" />
                          {msg.email}
                        </a>
                        {msg.phone && (
                          <a href={`tel:${msg.phone}`} className="flex items-center gap-1 hover:text-primary">
                            <Phone className="h-3.5 w-3.5" />
                            {msg.phone}
                          </a>
                        )}
                        <span className="text-xs">
                          {new Date(msg.created_at).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={toggling === msg.id}
                        onClick={() => toggleStatus(msg)}
                        className="gap-1.5 text-xs"
                        title={msg.status === "open" ? "Mark resolved" : "Reopen"}
                      >
                        {toggling === msg.id
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : msg.status === "open"
                          ? <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          : <Circle className="h-3.5 w-3.5 text-muted-foreground" />}
                        {msg.status === "open" ? "Resolve" : "Reopen"}
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="Delete">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete this message?</DialogTitle>
                            <DialogDescription>
                              Message from <strong>{msg.name}</strong> will be permanently deleted.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button
                              variant="destructive"
                              disabled={deleting === msg.id}
                              onClick={() => deleteMessage(msg.id)}
                            >
                              {deleting === msg.id && <Loader2 className="h-4 w-4 animate-spin" />}
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg bg-muted/40 p-3 text-sm leading-relaxed text-foreground">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
