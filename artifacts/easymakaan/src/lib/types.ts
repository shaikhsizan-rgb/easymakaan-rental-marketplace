export type UserRole = "owner" | "renter"

export type Profile = {
  id: string
  full_name: string | null
  email: string | null
  role: UserRole
  phone: string | null
  created_at: string
}

export type PropertyStatus = "available" | "rented"

export type Property = {
  id: string
  owner_id: string
  title: string
  description: string | null
  property_type: string
  city: string
  address: string | null
  rent_amount: number
  bedrooms: number
  bathrooms: number
  area_sqft: number | null
  furnishing: string
  images: string[]
  status: PropertyStatus
  created_at: string
}

export type Inquiry = {
  id: string
  renter_id: string
  property_id: string
  message: string
  status: "pending" | "responded"
  owner_reply: string | null
  replied_at: string | null
  created_at: string
}

export type Favorite = {
  id: string
  renter_id: string
  property_id: string
  created_at: string
}
