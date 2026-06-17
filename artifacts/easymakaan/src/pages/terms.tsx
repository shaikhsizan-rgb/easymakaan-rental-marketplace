import { useEffect } from "react"
import { FileText } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: `By accessing or using the EasyMakaan platform ("Platform") available at easymakaan.in, you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, please do not use the Platform.

EasyMakaan reserves the right to modify these Terms at any time. Continued use of the Platform after changes are posted constitutes acceptance of the revised Terms.`,
  },
  {
    id: "description",
    title: "2. Description of Service",
    content: `EasyMakaan is an online platform that connects property owners ("Owners") with people looking to rent property ("Renters") across India. EasyMakaan acts solely as an intermediary and facilitator — we do not own, manage, or control any listed properties.

EasyMakaan does not guarantee the accuracy of property listings, the conduct of users, or the outcome of any rental transaction.`,
  },
  {
    id: "accounts",
    title: "3. User Accounts",
    content: `To list a property or send inquiries, you must create an account. You agree to:

• Provide accurate, current, and complete information during registration
• Maintain the security of your password and account
• Notify us immediately of any unauthorised use of your account
• Be responsible for all activity that occurs under your account

You must be at least 18 years old to use EasyMakaan. Accounts may not be transferred to another person.`,
  },
  {
    id: "owner-responsibilities",
    title: "4. Owner Responsibilities",
    content: `If you list a property on EasyMakaan, you agree to:

• Provide accurate, truthful, and up-to-date information in your listing
• Own or have legal authority to list the property for rent
• Respond promptly to inquiries from prospective renters
• Remove or update listings when a property is no longer available
• Not list properties that are illegal, unsafe, or do not comply with applicable laws
• Not demand payments through EasyMakaan — all financial transactions occur directly between owner and renter

EasyMakaan reserves the right to remove any listing that violates these Terms.`,
  },
  {
    id: "renter-responsibilities",
    title: "5. Renter Responsibilities",
    content: `If you use EasyMakaan to search for rental properties, you agree to:

• Use the platform only for legitimate housing inquiries
• Not send spam, harassing, or fraudulent messages to owners
• Conduct your own due diligence before entering into any rental agreement
• Verify property details directly with the owner before making payments

EasyMakaan is not responsible for the condition, legality, or availability of any listed property.`,
  },
  {
    id: "prohibited",
    title: "6. Prohibited Activities",
    content: `You may not use EasyMakaan to:

• Post false, misleading, or fraudulent property listings
• Impersonate any person or entity
• Scrape, harvest, or copy data from the Platform without written permission
• Attempt to gain unauthorised access to any part of the Platform
• Use the Platform for any unlawful purpose
• Post properties that discriminate based on religion, caste, gender, race, or any other protected characteristic
• Circumvent or disable any security features of the Platform

Violation of these prohibitions may result in immediate account suspension.`,
  },
  {
    id: "payments",
    title: "7. Payments and Fees",
    content: `EasyMakaan currently offers free property listings and free browsing for renters. We do not process or facilitate rental payments between owners and renters — all financial transactions are conducted directly between the parties.

EasyMakaan is not responsible for any financial disputes, deposits, or rental agreements between owners and renters. We strongly advise both parties to sign a formal rental agreement before exchanging money.`,
  },
  {
    id: "content",
    title: "8. User-Generated Content",
    content: `By posting content (listings, photos, messages) on EasyMakaan, you grant us a non-exclusive, royalty-free, worldwide licence to display and distribute that content on our Platform for the purpose of operating the service.

You retain ownership of your content. You are solely responsible for the accuracy and legality of content you post. EasyMakaan may remove any content that violates these Terms or is otherwise objectionable.`,
  },
  {
    id: "disclaimer",
    title: "9. Disclaimer of Warranties",
    content: `EasyMakaan is provided on an "as is" and "as available" basis without warranties of any kind, express or implied. We do not warrant that:

• The Platform will be uninterrupted, error-free, or secure
• Property listings are accurate, complete, or available
• Any rental transaction will be successfully completed

Use of EasyMakaan is at your own risk.`,
  },
  {
    id: "liability",
    title: "10. Limitation of Liability",
    content: `To the fullest extent permitted by applicable law, EasyMakaan and its team shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of your use of the Platform, including but not limited to:

• Loss resulting from fraudulent property listings
• Financial disputes between owners and renters
• Data loss or security breaches beyond our reasonable control

EasyMakaan's total liability for any claim shall not exceed INR 1,000.`,
  },
  {
    id: "termination",
    title: "11. Termination",
    content: `EasyMakaan reserves the right to suspend or terminate your account at any time, without notice, if we believe you have violated these Terms or if your conduct is harmful to other users or the Platform.

You may delete your account at any time by contacting us at easymakaan@gmail.com.`,
  },
  {
    id: "governing-law",
    title: "12. Governing Law",
    content: `These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts located in Maharashtra, India.`,
  },
  {
    id: "contact",
    title: "13. Contact Us",
    content: `For questions or concerns about these Terms and Conditions:

Email: easymakaan@gmail.com
Phone: +91 94043 70623
WhatsApp: +91 94043 70623 (wa.me/919404370623)

Business Hours: Monday to Saturday, 9:00 AM – 8:00 PM IST`,
  },
]

export default function TermsPage() {
  useEffect(() => {
    document.title = "Terms & Conditions — EasyMakaan"
    const meta = document.querySelector('meta[name="description"]')
    if (meta) {
      meta.setAttribute("content", "Read EasyMakaan's Terms and Conditions governing the use of our rental property platform connecting owners and renters across India.")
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
                <FileText className="h-4 w-4" />
                Legal
              </span>
              <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Terms &amp; Conditions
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
                  Please read these Terms and Conditions carefully before using{" "}
                  <strong className="text-foreground">easymakaan.in</strong>. These Terms constitute a
                  legally binding agreement between you and EasyMakaan.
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
                  <h3 className="font-semibold text-foreground">Questions about these Terms?</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Contact us at{" "}
                    <a href="mailto:easymakaan@gmail.com" className="text-primary hover:underline underline-offset-4">
                      easymakaan@gmail.com
                    </a>{" "}
                    or WhatsApp{" "}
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
