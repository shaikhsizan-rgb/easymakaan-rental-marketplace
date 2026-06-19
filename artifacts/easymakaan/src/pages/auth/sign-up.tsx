import { useState } from "react"
import { Link, useLocation } from "wouter"
import { Building2, Eye, EyeOff, Home, KeyRound, Lock, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { UserRole } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"

type Step = "details" | "otp"

export default function SignUpPage() {
  const [, navigate] = useLocation()
  const [step, setStep] = useState<Step>("details")
  const [role, setRole] = useState<UserRole>("renter")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  function validatePassword(pw: string): string | null {
    if (pw.length < 8) return "Password must be at least 8 characters."
    return null
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const pwError = validatePassword(password)
    if (pwError) { setError(pwError); return }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase!.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,
          phone: phone.trim() || null,
        },
      },
    })

    setLoading(false)
    if (error) {
      if (error.message.toLowerCase().includes("already registered") || error.message.toLowerCase().includes("already exists")) {
        setError("An account with this email already exists. Please sign in instead.")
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
    const { data, error } = await supabase!.auth.verifyOtp({
      email,
      token,
      type: "signup",
    })

    setLoading(false)
    if (error) {
      setError(
        error.message.toLowerCase().includes("expired")
          ? "This code has expired. Please request a new one."
          : "Invalid or expired code. Please try again."
      )
      setOtp("")
      return
    }

    const userRole = data.user?.user_metadata?.role as UserRole | undefined
    navigate(userRole === "owner" ? "/dashboard/owner" : "/dashboard/renter")
  }

  async function handleResend() {
    if (resendCooldown > 0) return
    setLoading(true)
    setError(null)
    setOtp("")

    const supabase = createClient()
    const { error } = await supabase!.auth.resend({
      type: "signup",
      email,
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

  const roleOptions: { value: UserRole; title: string; desc: string; icon: typeof Home }[] = [
    { value: "renter", title: "I'm renting", desc: "Find your next home", icon: Home },
    { value: "owner", title: "I'm an owner", desc: "List your property", icon: KeyRound },
  ]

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
        {step === "details" ? (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We'll send a 6-digit code to verify your email.
            </p>

            <form onSubmit={handleSignUp} className="mt-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                      role === opt.value
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:bg-muted/50",
                    )}
                  >
                    <span className="flex items-center gap-2 font-medium text-foreground text-sm">
                      <opt.icon className="h-4 w-4 text-primary" />
                      {opt.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{opt.desc}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="full-name">Full name</Label>
                <Input
                  id="full-name"
                  required
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="mt-1 w-full" disabled={loading}>
                {loading ? "Sending code…" : "Send verification code"}
              </Button>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Verify your email</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-foreground">{email}</span>.
              Enter it below to create your account. The code expires in 10 minutes.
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
                <p className="text-sm text-muted-foreground">Verifying…</p>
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
                  onClick={() => { setStep("details"); setOtp(""); setError(null) }}
                >
                  Edit my details
                </Button>
              </div>
            </div>
          </>
        )}

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
