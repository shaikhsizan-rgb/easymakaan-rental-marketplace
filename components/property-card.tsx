import Link from "next/link"
import Image from "next/image"
import { Bath, BedDouble, MapPin, Maximize } from "lucide-react"
import type { Property } from "@/lib/types"
import { formatRent, labelFor, PROPERTY_TYPES } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"

export function PropertyCard({ property }: { property: Property }) {
  const cover = property.images?.[0]

  return (
    <Link
      href={`/properties/${property.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={cover || "/placeholder.svg"}
            alt={property.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-background/90 text-foreground hover:bg-background/90">
            {labelFor(PROPERTY_TYPES, property.property_type)}
          </Badge>
          {property.status === "rented" && (
            <Badge variant="destructive">Rented</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 font-semibold text-foreground">{property.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{property.city}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <BedDouble className="h-4 w-4" />
            {property.bedrooms} BHK
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            {property.bathrooms}
          </span>
          {property.area_sqft ? (
            <span className="flex items-center gap-1">
              <Maximize className="h-4 w-4" />
              {property.area_sqft} sqft
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-baseline gap-1 pt-1">
          <span className="text-lg font-semibold text-foreground">
            {formatRent(property.rent_amount)}
          </span>
          <span className="text-sm text-muted-foreground">/month</span>
        </div>
      </div>
    </Link>
  )
}
