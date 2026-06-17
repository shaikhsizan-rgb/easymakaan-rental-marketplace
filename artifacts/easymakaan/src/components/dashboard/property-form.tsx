import { useRef, useState } from "react"
import { useLocation } from "wouter"
import { ImagePlus, Loader2, X, Upload } from "lucide-react"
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

type PendingImage = { file: File; preview: string }

export function PropertyForm({ property }: { property?: Property }) {
  const [, navigate] = useLocation()
  const isEdit = !!property
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [savedImages, setSavedImages] = useState<string[]>(property?.images ?? [])
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([])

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

  function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    const newPending: PendingImage[] = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setPendingImages((prev) => [...prev, ...newPending])

    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function removeSaved(idx: number) {
    setSavedImages((imgs) => imgs.filter((_, i) => i !== idx))
  }

  function removePending(idx: number) {
    setPendingImages((imgs) => {
      URL.revokeObjectURL(imgs[idx].preview)
      return imgs.filter((_, i) => i !== idx)
    })
  }

  async function uploadPendingImages(userId: string): Promise<string[]> {
    const supabase = createClient()
    const urls: string[] = []

    for (const { file } of pendingImages) {
      const ext = file.name.split(".").pop() ?? "jpg"
      const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

      const { error } = await supabase!.storage
        .from("property-images")
        .upload(path, file, { upsert: false, contentType: file.type })

      if (error) {
        toast.error(`Could not upload "${file.name}". Skipping.`)
        continue
      }

      const { data } = supabase!.storage.from("property-images").getPublicUrl(path)
      urls.push(data.publicUrl)
    }

    return urls
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase!.auth.getUser()
    if (!user) {
      navigate("/auth/login")
      return
    }

    let uploadedUrls: string[] = []
    if (pendingImages.length > 0) {
      uploadedUrls = await uploadPendingImages(user.id)
    }

    const allImages = [...savedImages, ...uploadedUrls]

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
      images: allImages,
    }

    if (isEdit) {
      const { error } = await supabase!.from("properties").update(payload).eq("id", property!.id)
      setLoading(false)
      if (error) {
        toast.error("Could not update the listing")
        return
      }
      toast.success("Listing updated")
      navigate("/dashboard/owner")
    } else {
      const { error } = await supabase!.from("properties").insert(payload)
      setLoading(false)
      if (error) {
        toast.error("Could not create the listing")
        return
      }
      toast.success("Property listed successfully")
      navigate("/dashboard/owner")
    }
  }

  const totalImages = savedImages.length + pendingImages.length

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
          Upload photos of your property. The first photo becomes the cover image. You can add up
          to 10 photos.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFilesSelected}
        />

        {totalImages < 10 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 px-6 py-8 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
          >
            <Upload className="h-8 w-8" />
            <span className="text-sm font-medium">Click to upload photos</span>
            <span className="text-xs">JPG, PNG, WEBP — up to 10 photos total</span>
          </button>
        )}

        {totalImages > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {savedImages.map((url, i) => (
              <div
                key={`saved-${i}`}
                className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
              >
                <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-foreground/70 px-1.5 py-0.5 text-[10px] font-medium text-background">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeSaved(i)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-foreground/70 text-background opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {pendingImages.map(({ preview }, i) => (
              <div
                key={`pending-${i}`}
                className="group relative aspect-square overflow-hidden rounded-lg border border-primary/30 bg-muted ring-1 ring-primary/20"
              >
                <img
                  src={preview}
                  alt={`New photo ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 left-1 rounded bg-primary/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  New
                </span>
                <button
                  type="button"
                  onClick={() => removePending(i)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-foreground/70 text-background opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {totalImages < 10 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/30 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                aria-label="Add more photos"
              >
                <ImagePlus className="h-6 w-6" />
              </button>
            )}
          </div>
        )}

        {totalImages > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            {totalImages} photo{totalImages !== 1 ? "s" : ""} added
            {pendingImages.length > 0 && ` (${pendingImages.length} will upload on save)`}
          </p>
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
          {loading
            ? pendingImages.length > 0
              ? "Uploading photos..."
              : "Saving..."
            : isEdit
              ? "Save changes"
              : "Publish listing"}
        </Button>
      </div>
    </form>
  )
}
