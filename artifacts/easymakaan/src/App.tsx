import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import NotFound from "@/pages/not-found";

import HomePage from "@/pages/home";
import LoginPage from "@/pages/auth/login";
import SignUpPage from "@/pages/auth/sign-up";
import SignUpSuccessPage from "@/pages/auth/sign-up-success";
import AuthErrorPage from "@/pages/auth/error";
import ForgotPasswordPage from "@/pages/auth/forgot-password";
import PropertiesPage from "@/pages/properties/listing";
import PropertyDetailPage from "@/pages/properties/detail";
import OwnerDashboardPage from "@/pages/dashboard/owner";
import NewListingPage from "@/pages/dashboard/owner-new";
import EditListingPage from "@/pages/dashboard/owner-edit";
import OwnerInquiriesPage from "@/pages/dashboard/owner-inquiries";
import RenterDashboardPage from "@/pages/dashboard/renter";
import ContactPage from "@/pages/contact";
import AdminContactPage from "@/pages/dashboard/admin-contact"
import AdminDashboardPage from "@/pages/dashboard/admin";
import PrivacyPage from "@/pages/privacy";
import TermsPage from "@/pages/terms";

const queryClient = new QueryClient();

function SetupScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-secondary/40 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          Supabase setup required
        </h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          EasyMakaan needs your Supabase credentials to work. Please add the following secrets in the
          <strong className="text-foreground"> Secrets</strong> tab (🔒) in the Replit sidebar:
        </p>
        <ul className="mt-5 rounded-lg bg-secondary/60 p-4 text-left text-sm font-mono space-y-2">
          <li className="text-foreground">VITE_SUPABASE_URL</li>
          <li className="text-foreground">VITE_SUPABASE_ANON_KEY</li>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Find these values in your{" "}
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            Supabase dashboard
          </a>{" "}
          under <strong>Project Settings → API</strong>. After adding the secrets, restart the workflow.
        </p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/auth/sign-up" component={SignUpPage} />
      <Route path="/auth/sign-up-success" component={SignUpSuccessPage} />
      <Route path="/auth/forgot-password" component={ForgotPasswordPage} />
      <Route path="/auth/error" component={AuthErrorPage} />
      <Route path="/properties" component={PropertiesPage} />
      <Route path="/properties/:id">
        {(params) => <PropertyDetailPage id={params.id} />}
      </Route>
      <Route path="/dashboard/owner" component={OwnerDashboardPage} />
      <Route path="/dashboard/owner/new" component={NewListingPage} />
      <Route path="/dashboard/owner/inquiries" component={OwnerInquiriesPage} />
      <Route path="/dashboard/owner/:id">
        {(params) => <EditListingPage id={params.id} />}
      </Route>
      <Route path="/dashboard/renter" component={RenterDashboardPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/dashboard/admin" component={AdminDashboardPage} />
      <Route path="/dashboard/admin/contact" component={AdminContactPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isSupabaseConfigured ? (
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        ) : (
          <SetupScreen />
        )}
        <Toaster richColors position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
