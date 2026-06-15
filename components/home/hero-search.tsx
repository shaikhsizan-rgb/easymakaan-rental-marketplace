"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PROPERTY_TYPES } from "@/lib/constants"

export function HeroSearch() {
  const router = useRouter()
  const [city, setCity] = useState("")
  const [type, setType] = useState("all")

  function handleSearch() {
    const params = new URLSearchParams()
    if (city.trim()) params.set("city", city.trim())
    if (type !== "all") params.set("type", type)
    router.push(`/properties${params.toString() ? `?${params.toString()}` : ""}`)
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-lg sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-2 rounded-lg px-3">
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <Input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search by city or locality"
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </div>
      <div className="h-px w-full bg-border sm:h-8 sm:w-px" />
      <Select value={type} onValueChange={setType}>
        <SelectTrigger className="border-0 shadow-none sm:w-44">
          <SelectValue placeholder="Property type" />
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
      <Button size="lg" onClick={handleSearch} className="sm:px-8">
        Search
      </Button>
    </div>
  )
}
