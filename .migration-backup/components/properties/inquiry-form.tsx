"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Send } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function InquiryForm({
  propertyId,
  isLoggedIn,
  isRenter,
}: {
  propertyId: string
  isLoggedIn: boolean
  isRenter: boolean
}) {
  const router = useRouter()
  const [message, setMessage] = useState(
    "Hi, I'm interested in this property. Is it still available? I'd like to schedule a visit.",
  )
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  if (!isLoggedIn) {
    return (
      <div className="rounded-lg border border-border bg-secondary/40 p-4 text-center text-sm text-muted-foreground">
        <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Log in
        </Link>{" "}
        to contact the owner about this home.
      </div>
    )
  }

  if (!isRenter) {
    return (
      <div className="rounded-lg border border-border bg-secondary/40 p-4 text-center text-sm text-muted-foreground">
        Owner accounts cannot send inquiries.
      </div>
    )
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-center text-sm text-foreground">
        Your inquiry has been sent. The owner will get back to you soon.
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim()) return
    setLoading(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    const { error } = await supabase.from("inquiries").insert({
      renter_id: user.id,
      property_id: propertyId,
      message: message.trim(),
    })

    setLoading(false)
    if (error) {
      toast.error("Could not send your inquiry. Please try again.")
      return
    }
    setSent(true)
    toast.success("Inquiry sent to the owner")
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={4}
        required
        placeholder="Write a message to the owner..."
      />
      <Button type="submit" disabled={loading}>
        <Send className="h-4 w-4" />
        {loading ? "Sending..." : "Send inquiry"}
      </Button>
    </form>
  )
}
