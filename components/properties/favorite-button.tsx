"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function FavoriteButton({
  propertyId,
  initialFavorited,
  isLoggedIn,
  variant = "default",
}: {
  propertyId: string
  initialFavorited: boolean
  isLoggedIn: boolean
  variant?: "default" | "icon"
}) {
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    if (!isLoggedIn) {
      router.push("/auth/login")
      return
    }

    setLoading(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/auth/login")
      return
    }

    if (favorited) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("renter_id", user.id)
        .eq("property_id", propertyId)
      if (error) {
        toast.error("Could not remove from saved homes")
      } else {
        setFavorited(false)
        toast.success("Removed from saved homes")
      }
    } else {
      const { error } = await supabase
        .from("favorites")
        .insert({ renter_id: user.id, property_id: propertyId })
      if (error) {
        toast.error("Could not save this home")
      } else {
        setFavorited(true)
        toast.success("Saved to your homes")
      }
    }
    setLoading(false)
    router.refresh()
  }

  if (variant === "icon") {
    return (
      <Button
        type="button"
        size="icon"
        variant="secondary"
        onClick={toggle}
        disabled={loading}
        aria-label={favorited ? "Remove from saved" : "Save home"}
      >
        <Heart className={cn("h-5 w-5", favorited && "fill-destructive text-destructive")} />
      </Button>
    )
  }

  return (
    <Button type="button" variant="outline" onClick={toggle} disabled={loading} className="w-full">
      <Heart className={cn("h-4 w-4", favorited && "fill-destructive text-destructive")} />
      {favorited ? "Saved" : "Save home"}
    </Button>
  )
}
