import { useEffect, useState } from "react"
import { Link, useLocation } from "wouter"
import { ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PropertyForm } from "@/components/dashboard/property-form"

export default function NewListingPage() {
  const [, navigate] = useLocation()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { navigate("/auth/login"); return }
      if (user.user_metadata?.role !== "owner") { navigate("/dashboard/renter"); return }
      setChecked(true)
    })
  }, [])

  if (!checked) return null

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
            List a new property
          </h1>
          <p className="mt-1 text-muted-foreground">
            Fill in the details below to publish your rental listing.
          </p>
          <div className="mt-8">
            <PropertyForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
