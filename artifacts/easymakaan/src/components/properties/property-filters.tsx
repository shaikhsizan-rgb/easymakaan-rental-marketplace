import { useState, useEffect } from "react"
import { useLocation } from "wouter"
import { SlidersHorizontal } from "lucide-react"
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
  const [location, navigate] = useLocation()

  const getParam = (key: string) => {
    const url = new URL(window.location.href)
    return url.searchParams.get(key) ?? ""
  }

  const [city, setCity] = useState(() => getParam("city"))
  const [type, setType] = useState(() => getParam("type") || "all")
  const [furnishing, setFurnishing] = useState(() => getParam("furnishing") || "all")
  const [bedrooms, setBedrooms] = useState(() => getParam("bedrooms") || "any")
  const [minRent, setMinRent] = useState(() => getParam("minRent"))
  const [maxRent, setMaxRent] = useState(() => getParam("maxRent"))

  useEffect(() => {
    const url = new URL(window.location.href)
    setCity(url.searchParams.get("city") ?? "")
    setType(url.searchParams.get("type") || "all")
    setFurnishing(url.searchParams.get("furnishing") || "all")
    setBedrooms(url.searchParams.get("bedrooms") || "any")
    setMinRent(url.searchParams.get("minRent") ?? "")
    setMaxRent(url.searchParams.get("maxRent") ?? "")
  }, [location])

  function apply() {
    const next = new URLSearchParams()
    if (city.trim()) next.set("city", city.trim())
    if (type !== "all") next.set("type", type)
    if (furnishing !== "all") next.set("furnishing", furnishing)
    if (bedrooms !== "any") next.set("bedrooms", bedrooms)
    if (minRent) next.set("minRent", minRent)
    if (maxRent) next.set("maxRent", maxRent)
    navigate(`/properties${next.toString() ? `?${next.toString()}` : ""}`)
  }

  function reset() {
    setCity("")
    setType("all")
    setFurnishing("all")
    setBedrooms("any")
    setMinRent("")
    setMaxRent("")
    navigate("/properties")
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
          <Label>Min. bedrooms</Label>
          <Select value={bedrooms} onValueChange={setBedrooms}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {["1", "2", "3", "4"].map((n) => (
                <SelectItem key={n} value={n}>
                  {n}+
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="f-min">Min rent</Label>
            <Input
              id="f-min"
              type="number"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
              placeholder="₹5,000"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="f-max">Max rent</Label>
            <Input
              id="f-max"
              type="number"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="₹50,000"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={apply} className="flex-1">
            Apply
          </Button>
          <Button variant="outline" onClick={reset}>
            Reset
          </Button>
        </div>
      </div>
    </div>
  )
}
