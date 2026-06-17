import { useEffect } from "react"
import { Shield } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

const SECTIONS = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: `EasyMakaan ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use the EasyMakaan platform at easymakaan.in.

By using EasyMakaan, you agree to the collection and use of information as described in this policy. If you do not agree, please discontinue use of our platform.`,
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    content: `EasyMakaan may collect information such as name, phone number, email address, property details, and uploaded images for the purpose of connecting property owners and tenants.

Specifically, we collect:

• Account Information: Full name, email address, phone number, and role (owner or renter) when you register.
• Property Listing Information: Property address, description, rent amount, number of rooms, furnishing details, and photos uploaded by owners.
• Inquiry Data: Messages sent between renters and property owners through the platform.
• Contact Form Submissions: Name, email, phone, and message content submitted via the Contact Us form.
• Usage Data: Pages visited, time spent on the platform, and general browsing behaviour (non-personally identifiable).`,
  },
  {
    id: "property-listing",
    title: "3. Property Listing Information",
    content: `When an owner creates a property listing on EasyMakaan, we collect and store:

• Property title, description, and type
• City, locality, and full address
• Monthly rent amount
• Number of bedrooms and bathrooms
• Total area in square feet
• Furnishing status
• Property photographs uploaded directly to our secure storage

This information is displayed publicly to help renters find suitable homes. Owners are responsible for ensuring all listing information is accurate and up-to-date.`,
  },
  {
    id: "contact-information",
    title: "4. Contact Information",
    content: `We collect contact information (name, email, phone number) when you:

• Create an account on EasyMakaan
• Submit the Contact Us form
• Send an inquiry to a property owner

This information is used solely to facilitate communication between users and to respond to support requests. We do not share your contact details with advertisers or unrelated third parties.`,
  },
  {
    id: "how-we-use",
    title: "5. How We Use Your Data",
    content: `We use collected information to:

• Create and manage your account
• Display property listings to prospective tenants
• Facilitate inquiries between owners and renters
• Respond to support and contact form submissions
• Prevent fraud, abuse, or violations of our Terms of Service
• Improve the EasyMakaan platform and user experience
• Send important notifications related to your account or listings (no unsolicited marketing)

EasyMakaan does not sell personal information to third parties.`,
  },
  {
    id: "data-security",
    title: "6. Data Security",
    content: `We take the security of your personal information seriously. EasyMakaan uses industry-standard measures including:

• Supabase-hosted PostgreSQL database with Row Level Security (RLS) ensuring users can only access their own data
• Encrypted HTTPS connections for all data in transit
• Secure cloud storage for property photographs
• Authentication via Supabase Auth with industry-standard password hashing

Despite these precautions, no method of transmission over the Internet is 100% secure. We encourage users to use strong, unique passwords and to notify us immediately if they suspect any unauthorised access.`,
  },
  {
    id: "third-party",
    title: "7. Third-Party Services",
    content: `EasyMakaan uses the following third-party services to operate the platform:

• Supabase (supabase.com) — Database, authentication, and file storage. Data is stored on Supabase-managed servers. See Supabase's privacy policy at supabase.com/privacy.
• Vercel / Replit — Hosting infrastructure.

These providers are contractually bound to protect your data and may not use it for their own purposes. We do not integrate with advertising networks or data brokers.`,
  },
  {
    id: "cookies",
    title: "8. Cookies",
    content: `EasyMakaan uses minimal cookies and browser storage for:

• Maintaining your login session (authentication token stored in browser local storage via Supabase Auth)
• Remembering your preferences within the platform

We do not use tracking cookies, advertising cookies, or third-party analytics cookies. You can clear your browser storage at any time, which will log you out of your account.`,
  },
  {
    id: "user-rights",
    title: "9. Your Rights",
    content: `You have the right to:

• Access: Request a copy of the personal data we hold about you.
• Correction: Ask us to correct inaccurate or incomplete data.
• Deletion: Request deletion of your account and associated personal data.
• Portability: Request your data in a structured, machine-readable format.
• Objection: Object to certain uses of your data.

To exercise any of these rights, contact us at easymakaan@gmail.com or WhatsApp +91 94043 70623. We will respond within 30 days.`,
  },
  {
    id: "changes",
    title: "10. Changes to This Privacy Policy",
    content: `We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify registered users of significant changes by email or via a notice on the platform.

The "Last updated" date at the top of this page indicates when the policy was most recently revised. Continued use of EasyMakaan after changes are posted constitutes your acceptance of the updated policy.`,
  },
  {
    id: "contact",
    title: "11. Contact Us",
    content: `If you have any questions, concerns, or requests regarding this Privacy Policy or how we handle your personal data, please contact us:

Email: easymakaan@gmail.com
Phone: +91 94043 70623
WhatsApp: +91 94043 70623 (wa.me/919404370623)

Business Hours: Monday to Saturday, 9:00 AM – 8:00 PM IST`,
  },
]

export default function PrivacyPage() {
  useEffect(() => {
    document.title = "Privacy Policy — EasyMakaan"
    const meta = document.querySelector('meta[name="description"]')
    if (meta) {
      meta.setAttribute("content", "EasyMakaan's Privacy Policy explains how we collect, use, and protect your personal information when you use our rental property platform.")
    }
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-border bg-secondary/30">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Shield className="h-4 w-4" />
                Legal
              </span>
              <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Privacy Policy
              </h1>
              <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
                Last updated: June 2025
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            <aside className="hidden lg:block">
              <div className="sticky top-8 rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  On this page
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <article className="min-w-0">
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-10">
                <p className="leading-relaxed text-muted-foreground">
                  This Privacy Policy applies to the EasyMakaan platform and all services offered at{" "}
                  <strong className="text-foreground">easymakaan.in</strong>. Please read it carefully.
                </p>

                <div className="mt-10 flex flex-col gap-10">
                  {SECTIONS.map((section) => (
                    <section key={section.id} id={section.id} className="scroll-mt-20">
                      <h2 className="text-xl font-bold tracking-tight text-foreground">
                        {section.title}
                      </h2>
                      <div className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
                        {section.content}
                      </div>
                    </section>
                  ))}
                </div>

                <div className="mt-12 rounded-xl border border-primary/20 bg-primary/5 p-6">
                  <h3 className="font-semibold text-foreground">Questions about your privacy?</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Contact our team at{" "}
                    <a href="mailto:easymakaan@gmail.com" className="text-primary hover:underline underline-offset-4">
                      easymakaan@gmail.com
                    </a>{" "}
                    or WhatsApp us at{" "}
                    <a
                      href="https://wa.me/919404370623"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline underline-offset-4"
                    >
                      +91 94043 70623
                    </a>
                    .
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
