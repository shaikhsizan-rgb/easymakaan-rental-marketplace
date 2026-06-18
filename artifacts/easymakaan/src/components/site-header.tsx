import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { Building2, Heart, LayoutDashboard, LogOut, Menu, Plus, ShieldCheck, User, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Profile } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const ADMIN_EMAIL = "easymakaan@gmail.com"

const navLinks = [
  { href: "/properties", label: "Browse" },
]

export function SiteHeader() {
  const [, navigate] = useLocation()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUserEmail(user.email ?? null)
          const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single()
          setProfile((data as Profile) ?? null)

          if (user.email === ADMIN_EMAIL) {
            const { count } = await supabase
              .from("contact_messages")
              .select("*", { count: "exact", head: true })
              .eq("status", "open")
            setUnreadCount(count ?? 0)
          }
        } else {
          setProfile(null)
          setUserEmail(null)
          setUnreadCount(0)
        }
      } catch {
        setProfile(null)
        setUserEmail(null)
      } finally {
        setLoading(false)
      }
    }

    load()

    const { data: sub } = supabase.auth.onAuthStateChange(() => load())
    return () => sub.subscription.unsubscribe()
  }, [])

  const isAdmin = userEmail === ADMIN_EMAIL

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setProfile(null)
    navigate("/")
  }

  const dashboardHref = profile?.role === "owner" ? "/dashboard/owner" : "/dashboard/renter"
  const initials =
    profile?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Easy<span className="text-primary">Makaan</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? null : profile ? (
            <>
              {profile.role === "owner" && (
                <Button asChild size="sm" className="hidden md:inline-flex">
                  <Link href="/dashboard/owner/new">
                    <Plus className="h-4 w-4" />
                    List property
                  </Link>
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    {isAdmin && unreadCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-semibold text-foreground">{profile.full_name}</p>
                    <p className="text-xs text-muted-foreground">{profile.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {isAdmin ? (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/admin" className="flex items-center gap-2 cursor-pointer">
                          <ShieldCheck className="h-4 w-4 text-primary" />
                          Admin dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/admin/contact" className="flex items-center gap-2 cursor-pointer">
                          <LayoutDashboard className="h-4 w-4" />
                          Contact messages
                          {unreadCount > 0 && (
                            <Badge className="ml-auto h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                              {unreadCount}
                            </Badge>
                          )}
                        </Link>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href={dashboardHref} className="flex items-center gap-2 cursor-pointer">
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      {profile.role === "renter" && (
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/renter" className="flex items-center gap-2 cursor-pointer">
                            <Heart className="h-4 w-4" />
                            Saved homes
                          </Link>
                        </DropdownMenuItem>
                      )}
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="text-destructive focus:text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth/sign-up">Sign up</Link>
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-foreground"
              >
                {link.label}
              </Link>
            ))}
            {!loading && !profile && (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-foreground">
                  Log in
                </Link>
                <Link href="/auth/sign-up" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-primary">
                  Sign up
                </Link>
              </>
            )}
            {!loading && profile && (
              <>
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="text-sm font-medium text-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {profile.full_name}
                </Link>
                <button
                  onClick={() => { handleSignOut(); setMobileOpen(false) }}
                  className="text-left text-sm font-medium text-destructive"
                >
                  Sign out
                </button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
