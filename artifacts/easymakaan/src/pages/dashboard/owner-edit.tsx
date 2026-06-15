import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Property } from "@/lib/types"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PropertyForm } from "@/components/dashboard/property-form"

export default function EditListingPage({ id }: { id: string }) {
  const [, navigate] = useLocation()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate("/auth/login"); return }
      if (user.user_metadata?.role !== "owner") { navigate("/dashboard/renter"); return }

      const { data } = await supabase.from("properties").select("*").eq("id", id).eq("owner_id", user.id).single()
      if (!data) { navigate("/dashboard/owner"); return }

      setProperty(data as Property)
      setLoading(false)
    }

    load()
  }, [id])

  if (loading) return null

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-secondary/20">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/dashboard/owner"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Edit listing
          </h1>
          <div className="mt-8">
            <PropertyForm property={property!} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
