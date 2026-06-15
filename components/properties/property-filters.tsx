"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PROPERTY_TYPES, FURNISHING_OPTIONS } from "@/lib/constants"

export function PropertyFilters() {
  const router = useRouter()
  const params = useSearchParams()

  const [city, setCity] = useState(params.get("city") ?? "")
  const [type, setType] = useState(params.get("type") ?? "all")
  const [furnishing, setFurnishing] = useState(params.get("furnishing") ?? "all")
  const [bedrooms, setBedrooms] = useState(params.get("bedrooms") ?? "any")
  const [minRent, setMinRent] = useState(params.get("minRent") ?? "")
  const [maxRent, setMaxRent] = useState(params.get("maxRent") ?? "")

  function apply() {
    const next = new URLSearchParams()
    if (city.trim()) next.set("city", city.trim())
    if (type !== "all") next.set("type", type)
    if (furnishing !== "all") next.set("furnishing", furnishing)
    if (bedrooms !== "any") next.set("bedrooms", bedrooms)
    if (minRent) next.set("minRent", minRent)
    if (maxRent) next.set("maxRent", maxRent)
    router.push(`/properties${next.toString() ? `?${next.toString()}` : ""}`)
  }

  function reset() {
    setCity("")
    setType("all")
    setFurnishing("all")
    setBedrooms("any")
    setMinRent("")
    setMaxRent("")
    router.push("/properties")
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <h2 className="font-semibold text-foreground">Filters</h2>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="f-city">City / locality</Label>
          <Input
            id="f-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
            placeholder="e.g. Mumbai"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Property type</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {PROPERTY_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Bedrooms</Label>
          <Select value={bedrooms} onValueChange={setBedrooms}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              <SelectItem value="1">1+ BHK</SelectItem>
              <SelectItem value="2">2+ BHK</SelectItem>
              <SelectItem value="3">3+ BHK</SelectItem>
              <SelectItem value="4">4+ BHK</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Furnishing</Label>
          <Select value={furnishing} onValueChange={setFurnishing}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any</SelectItem>
              {FURNISHING_OPTIONS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Rent range (₹/month)</Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
              placeholder="Min"
            />
            <span className="text-muted-foreground">-</span>
            <Input
              type="number"
              min={0}
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="Max"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button onClick={apply}>Apply filters</Button>
          <Button variant="ghost" onClick={reset}>
            <X className="h-4 w-4" />
            Clear all
          </Button>
        </div>
      </div>
    </div>
  )
}
