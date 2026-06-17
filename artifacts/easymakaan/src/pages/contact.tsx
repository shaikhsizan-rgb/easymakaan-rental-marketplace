import { useState } from "react"
import { Link } from "wouter"
import {
  Mail,
  Phone,
  MessageCircle,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Building2,
  MapPin,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Support Email",
    value: "easymakaan@gmail.com",
    href: "mailto:easymakaan@gmail.com",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Phone,
    label: "Customer Support",
    value: "+91 94043 70623",
    href: "tel:+919404370623",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp Support",
    value: "+91 94043 70623",
    href: "https://wa.me/919404370623",
    color: "bg-green-100 text-green-700",
  },
  {
    icon: Clock,
    label: "Business Hours",
    value: "Mon – Sat, 9:00 AM – 8:00 PM",
    href: null,
    color: "bg-amber-100 text-amber-700",
  },
]

const FAQS = [
  {
    q: "How do I list my property on EasyMakaan?",
    a: "Sign up as an owner, go to your dashboard, and click 'List property'. Fill in the details, add photos, and publish. Your listing goes live instantly.",
  },
  {
    q: "Is EasyMakaan free to use?",
    a: "Yes! Browsing properties and contacting owners is completely free for renters. Owners can also list their properties for free.",
  },
  {
    q: "How do I contact a property owner?",
    a: "Open any property listing and use the 'Contact owner' form. You'll need a renter account to send an inquiry. The owner will receive your message and respond directly.",
  },
  {
    q: "Can I save properties to view later?",
    a: "Yes. As a logged-in renter, click the heart icon on any listing to save it. You can view all saved homes in your renter dashboard.",
  },
  {
    q: "How do I report a suspicious listing?",
    a: "Email us at easymakaan@gmail.com with the listing link and details. We take fraud seriously and investigate all reports within 24 hours.",
  },
  {
    q: "How long does it take to get a response from support?",
    a: "We typically respond within 2–4 business hours during our working hours (Mon–Sat, 9 AM–8 PM). Emails sent outside hours are answered the next business day.",
  },
]

const SUBJECTS = [
  "General inquiry",
  "Property listing issue",
  "Account or login problem",
  "Payment or billing",
  "Report a listing",
  "Partnership enquiry",
  "Other",
]

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [lastSubmit, setLastSubmit] = useState(0)

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }))
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = "Full name is required"
    if (!form.email.trim()) e.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email"
    if (form.phone && !/^[+\d\s\-()]{7,15}$/.test(form.phone.trim()))
      e.phone = "Enter a valid phone number"
    if (!form.subject) e.subject = "Please select a subject"
    if (!form.message.trim()) e.message = "Message is required"
    else if (form.message.trim().length < 10) e.message = "Message must be at least 10 characters"
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    // Spam prevention — min 5s between submissions
    const now = Date.now()
    if (now - lastSubmit < 5000) {
      setErrors({ message: "Please wait a moment before submitting again." })
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase!.from("contact_messages").insert({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || null,
      subject: form.subject,
      message: form.message.trim(),
      status: "open",
    })

    if (error) {
      setLoading(false)
      setErrors({ message: "Could not send your message. Please try again or email us directly." })
      return
    }

    // Fire-and-forget email notification — never block the user if it fails
    fetch("/api-notify/notify/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        subject: form.subject,
        message: form.message.trim(),
      }),
    }).catch(() => {})

    setLoading(false)
    setLastSubmit(now)
    setSent(true)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-secondary/30">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Building2 className="h-4 w-4" />
                EasyMakaan Support
              </span>
              <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                We're here to help
              </h1>
              <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
                Got a question or need support? Reach out and our team will get back to you as
                quickly as possible.
              </p>
            </div>
          </div>
        </section>

        {/* Contact info cards */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACT_INFO.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <span className={cn("flex h-11 w-11 items-center justify-center rounded-lg", item.color)}>
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="mt-1 block font-semibold text-foreground hover:text-primary transition-colors"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 font-semibold text-foreground">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Form + sidebar */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            {/* Form */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Send us a message</h2>
              <p className="mt-1 text-muted-foreground">
                Fill in the form below and we'll get back to you within 2–4 hours.
              </p>

              {sent ? (
                <div className="mt-8 flex flex-col items-center rounded-xl border border-primary/20 bg-primary/5 p-10 text-center">
                  <CheckCircle2 className="h-14 w-14 text-primary" />
                  <h3 className="mt-4 text-xl font-semibold text-foreground">Message received!</h3>
                  <p className="mt-2 max-w-sm text-pretty leading-relaxed text-muted-foreground">
                    Thank you for contacting EasyMakaan. Our team will respond shortly.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => {
                      setForm({ name: "", email: "", phone: "", subject: "", message: "" })
                      setSent(false)
                    }}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="c-name">Full name *</Label>
                      <Input
                        id="c-name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your full name"
                        className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                      />
                      {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="c-email">Email address *</Label>
                      <Input
                        id="c-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="you@example.com"
                        className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                      />
                      {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="c-phone">Phone number</Label>
                      <Input
                        id="c-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="+91 94043 70623"
                        className={errors.phone ? "border-destructive focus-visible:ring-destructive" : ""}
                      />
                      {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="c-subject">Subject *</Label>
                      <select
                        id="c-subject"
                        value={form.subject}
                        onChange={(e) => update("subject", e.target.value)}
                        className={cn(
                          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                          errors.subject ? "border-destructive focus:ring-destructive" : "",
                          !form.subject && "text-muted-foreground",
                        )}
                      >
                        <option value="" disabled>Select a subject</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="c-message">Message *</Label>
                    <Textarea
                      id="c-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Tell us how we can help you..."
                      className={errors.message ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                    <div className="flex items-center justify-between">
                      {errors.message
                        ? <p className="text-xs text-destructive">{errors.message}</p>
                        : <span />}
                      <p className="text-xs text-muted-foreground">{form.message.length} chars</p>
                    </div>
                  </div>

                  <Button type="submit" size="lg" disabled={loading} className="sm:w-fit">
                    <Send className="h-4 w-4" />
                    {loading ? "Sending..." : "Send message"}
                  </Button>
                </form>
              )}
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-5">
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h3 className="font-semibold text-foreground">Quick links</h3>
                <ul className="mt-4 flex flex-col gap-3 text-sm">
                  <li>
                    <Link href="/properties" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                      <Building2 className="h-4 w-4 shrink-0" />
                      Browse rental listings
                    </Link>
                  </li>
                  <li>
                    <Link href="/auth/sign-up" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                      <MapPin className="h-4 w-4 shrink-0" />
                      List your property
                    </Link>
                  </li>
                  <li>
                    <a href="mailto:easymakaan@gmail.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                      <Mail className="h-4 w-4 shrink-0" />
                      easymakaan@gmail.com
                    </a>
                  </li>
                  <li>
                    <a href="https://wa.me/919404370623" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      Chat on WhatsApp
                    </a>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-6">
                <h3 className="font-semibold text-foreground">Urgent support?</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  For time-sensitive issues, WhatsApp us or call during business hours for the fastest response.
                </p>
                <a
                  href="https://wa.me/919404370623"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Open WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-border bg-secondary/30">
          <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-muted-foreground">
                Find quick answers to the most common questions about EasyMakaan.
              </p>
            </div>

            <div className="mt-10 flex flex-col divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
              {FAQS.map((faq, i) => (
                <div key={i}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-muted/40"
                  >
                    <span className="font-medium text-foreground">{faq.q}</span>
                    {openFaq === i
                      ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                      : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  </button>
                  {openFaq === i && (
                    <div className="border-t border-border bg-muted/20 px-6 py-4">
                      <p className="leading-relaxed text-muted-foreground">{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-8 text-center text-sm text-muted-foreground">
              Still have questions?{" "}
              <a href="mailto:easymakaan@gmail.com" className="font-medium text-primary underline-offset-4 hover:underline">
                Email us directly
              </a>
              .
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
