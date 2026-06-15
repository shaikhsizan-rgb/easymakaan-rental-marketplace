import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import HomePage from "@/pages/home";
import LoginPage from "@/pages/auth/login";
import SignUpPage from "@/pages/auth/sign-up";
import SignUpSuccessPage from "@/pages/auth/sign-up-success";
import AuthErrorPage from "@/pages/auth/error";
import PropertiesPage from "@/pages/properties/listing";
import PropertyDetailPage from "@/pages/properties/detail";
import OwnerDashboardPage from "@/pages/dashboard/owner";
import NewListingPage from "@/pages/dashboard/owner-new";
import EditListingPage from "@/pages/dashboard/owner-edit";
import OwnerInquiriesPage from "@/pages/dashboard/owner-inquiries";
import RenterDashboardPage from "@/pages/dashboard/renter";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/auth/sign-up" component={SignUpPage} />
      <Route path="/auth/sign-up-success" component={SignUpSuccessPage} />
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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster richColors position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
