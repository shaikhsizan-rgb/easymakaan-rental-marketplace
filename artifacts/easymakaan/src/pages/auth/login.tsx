import { useState } from "react"
import { Link, useLocation } from "wouter"
import { Building2, Mail, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"

type Step = "email" | "otp"

export default function LoginPage() {
  const [, navigate] = useLocation()
  const [step, setStep] = useState<Step>("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    })

    setLoading(false)
    if (error) {
      if (error.message.toLowerCase().includes("not found") || error.message.toLowerCase().includes("no user")) {
        setError("No account found with this email. Please sign up first.")
      } else {
        setError(error.message)
      }
      return
    }

    setStep("otp")
    startResendCooldown()
  }

  async function handleVerifyOtp(token: string) {
    if (token.length < 6) return
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    })

    setLoading(false)
    if (error) {
      setError("Invalid or expired code. Please try again or request a new one.")
      setOtp("")
      return
    }

    const role = data.user?.user_metadata?.role
    navigate(role === "owner" ? "/dashboard/owner" : "/dashboard/renter")
  }

  async function handleResend() {
    if (resendCooldown > 0) return
    setLoading(true)
    setError(null)
    setOtp("")

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }

    startResendCooldown()
  }

  function startResendCooldown() {
    setResendCooldown(60)
    const id = setInterval(() => {
      setResendCooldown((c) => {
        if (c <= 1) { clearInterval(id); return 0 }
        return c - 1
      })
    }, 1000)
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-secondary/40 px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Building2 className="h-6 w-6" />
        </span>
        <span className="text-xl font-semibold tracking-tight text-foreground">
          Easy<span className="text-primary">Makaan</span>
        </span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        {step === "email" ? (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your email and we'll send you a 6-digit sign-in code.
            </p>

            <form onSubmit={handleSendOtp} className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="mt-1 w-full" disabled={loading}>
                <Mail className="h-4 w-4" />
                {loading ? "Sending code..." : "Send sign-in code"}
              </Button>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Check your email</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-foreground">{email}</span>.
              Enter it below to sign in.
            </p>

            <div className="mt-6 flex flex-col items-center gap-5">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(val) => {
                  setOtp(val)
                  setError(null)
                  if (val.length === 6) handleVerifyOtp(val)
                }}
                disabled={loading}
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-12 w-12 text-lg font-semibold"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>

              {error && (
                <p className="w-full rounded-lg bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
                  {error}
                </p>
              )}

              {loading && (
                <p className="text-sm text-muted-foreground">Verifying...</p>
              )}

              <div className="flex w-full flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={resendCooldown > 0 || loading}
                  onClick={handleResend}
                >
                  <RefreshCw className="h-4 w-4" />
                  {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Resend code"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  onClick={() => { setStep("email"); setOtp(""); setError(null) }}
                >
                  Use a different email
                </Button>
              </div>
            </div>
          </>
        )}

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/auth/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  )
}
