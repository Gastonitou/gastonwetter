import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import VerifyPage from "@/pages/verify";
import PremiumPage from "@/pages/premium";
import QuizPage from "@/pages/quiz";
import PrivacyPage from "@/pages/privacy";
import ImpressumPage from "@/pages/impressum";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const [location, setLocation] = useLocation();
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const auth = !!token;
    setIsAuth(auth);
    
    if (!auth) {
      setLocation("/auth");
    }
  }, [location, setLocation]);

  if (isAuth === null) {
    return null;
  }

  return isAuth ? <Component /> : null;
}

function PublicRoute({ component: Component }: { component: React.ComponentType }) {
  const [location, setLocation] = useLocation();
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const auth = !!token;
    setIsAuth(auth);
    
    if (auth) {
      setLocation("/dashboard");
    }
  }, [location, setLocation]);

  if (isAuth === null) {
    return null;
  }

  return !isAuth ? <Component /> : null;
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <PublicRoute component={Home} />
      </Route>
      <Route path="/auth">
        <PublicRoute component={AuthPage} />
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/verify">
        <VerifyPage />
      </Route>
      <Route path="/premium">
        <ProtectedRoute component={PremiumPage} />
      </Route>
      <Route path="/premium/success">
        <ProtectedRoute component={PremiumPage} />
      </Route>
      <Route path="/quiz">
        <ProtectedRoute component={QuizPage} />
      </Route>
      <Route path="/privacy">
        <PrivacyPage />
      </Route>
      <Route path="/impressum">
        <ImpressumPage />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
