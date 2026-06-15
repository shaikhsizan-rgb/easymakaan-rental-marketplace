import { useState } from "react"
import { useLocation } from "wouter"
import { ImagePlus, Loader2, X } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import type { Property } from "@/lib/types"
import { PROPERTY_TYPES, FURNISHING_OPTIONS } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function PropertyForm({ property }: { property?: Property }) {
  const [, navigate] = useLocation()
  const isEdit = !!property
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<string[]>(property?.images ?? [])
  const [imageUrl, setImageUrl] = useState("")

  const [form, setForm] = useState({
    title: property?.title ?? "",
    description: property?.description ?? "",
    property_type: property?.property_type ?? "apartment",
    city: property?.city ?? "",
    address: property?.address ?? "",
    rent_amount: property?.rent_amount?.toString() ?? "",
    bedrooms: property?.bedrooms?.toString() ?? "1",
    bathrooms: property?.bathrooms?.toString() ?? "1",
    area_sqft: property?.area_sqft?.toString() ?? "",
    furnishing: property?.furnishing ?? "unfurnished",
    status: property?.status ?? "available",
  })

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function addImage() {
    const url = imageUrl.trim()
    if (!url) return
    setImages((imgs) => [...imgs, url])
    setImageUrl("")
  }

  function removeImage(idx: number) {
    setImages((imgs) => imgs.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate("/auth/login")
      return
    }

    const payload = {
      owner_id: user.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      property_type: form.property_type,
      city: form.city.trim(),
      address: form.address.trim() || null,
      rent_amount: Number(form.rent_amount) || 0,
      bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      area_sqft: form.area_sqft ? Number(form.area_sqft) : null,
      furnishing: form.furnishing,
      status: form.status,
      images,
    }

    if (isEdit) {
      const { error } = await supabase.from("properties").update(payload).eq("id", property!.id)
      setLoading(false)
      if (error) {
        toast.error("Could not update the listing")
        return
      }
      toast.success("Listing updated")
      navigate(`/dashboard/owner`)
    } else {
      const { error } = await supabase.from("properties").insert(payload)
      setLoading(false)
      if (error) {
        toast.error("Could not create the listing")
        return
      }
      toast.success("Property listed successfully")
      navigate("/dashboard/owner")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground">Basic details</h2>

        <div className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g. Spacious 2BHK in Bandra West"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe the property, amenities, nearby facilities..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Property type *</Label>
              <Select value={form.property_type} onValueChange={(v) => update("property_type", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Furnishing *</Label>
              <Select value={form.furnishing} onValueChange={(v) => update("furnishing", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FURNISHING_OPTIONS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground">Location &amp; pricing</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              required
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              placeholder="e.g. Mumbai"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Street address or locality"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rent_amount">Monthly rent (₹) *</Label>
            <Input
              id="rent_amount"
              type="number"
              min={0}
              required
              value={form.rent_amount}
              onChange={(e) => update("rent_amount", e.target.value)}
              placeholder="e.g. 25000"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="area_sqft">Area (sq ft)</Label>
            <Input
              id="area_sqft"
              type="number"
              min={0}
              value={form.area_sqft}
              onChange={(e) => update("area_sqft", e.target.value)}
              placeholder="e.g. 850"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="bedrooms">Bedrooms</Label>
            <Input
              id="bedrooms"
              type="number"
              min={0}
              required
              value={form.bedrooms}
              onChange={(e) => update("bedrooms", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="bathrooms">Bathrooms</Label>
            <Input
              id="bathrooms"
              type="number"
              min={0}
              required
              value={form.bathrooms}
              onChange={(e) => update("bathrooms", e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground">Photos</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Paste image URLs to showcase the property. The first image becomes the cover photo.
        </p>
        <div className="mt-4 flex gap-2">
          <Input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                addImage()
              }
            }}
            placeholder="https://example.com/photo.jpg"
          />
          <Button type="button" variant="outline" onClick={addImage}>
            <ImagePlus className="h-4 w-4" />
            Add
          </Button>
        </div>

        {images.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((img, i) => (
              <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                <img src={img} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-foreground/70 text-background opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {isEdit && (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold text-foreground">Availability</h2>
          <div className="mt-4 flex max-w-xs flex-col gap-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => update("status", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => navigate("/dashboard/owner")}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? "Save changes" : "Publish listing"}
        </Button>
      </div>
    </form>
  )
}
