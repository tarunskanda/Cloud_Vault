import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { ClerkProvider } from "@clerk/clerk-react";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { useThemeStore } from "@/stores/themeStore";
import { CloudUpload, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { isFirebaseConfigured } from "@/lib/firebase";

console.log("=== DEBUG ENV VARIABLES ===");
console.log("All env vars:", import.meta.env);
console.log("Clerk key:", import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
console.log("Firebase API:", import.meta.env.VITE_FIREBASE_API_KEY);
console.log("Firebase Project:", import.meta.env.VITE_FIREBASE_PROJECT_ID);
console.log("===========================");
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
console.log(PUBLISHABLE_KEY + "puslib");
function isValidClerkKey(key: string | undefined): boolean {
  if (!key) return false;
  if (key.includes("your-clerk-key") || key.includes("placeholder")) return false;
  if (!key.startsWith("pk_test_") && !key.startsWith("pk_live_")) return false;
  return key.length > 20;
}

function ThemeInitializer() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return null;
}

function ConfigurationScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="max-w-lg w-full">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <CloudUpload className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">CloudVault Setup Required</h1>
            <p className="text-muted-foreground">
              To use CloudVault, you need to configure your API keys.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Settings className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h3 className="font-medium mb-1">Clerk Authentication</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Get your publishable key from{" "}
                  <a
                    href="https://dashboard.clerk.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    Clerk Dashboard
                  </a>
                </p>
                <code className="text-xs bg-background px-2 py-1 rounded">
                  VITE_CLERK_PUBLISHABLE_KEY
                </code>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Settings className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h3 className="font-medium mb-1">Firebase Configuration</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Set up Firebase project at{" "}
                  <a
                    href="https://console.firebase.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    Firebase Console
                  </a>
                </p>
                <div className="flex flex-wrap gap-1">
                  <code className="text-xs bg-background px-2 py-1 rounded">
                    VITE_FIREBASE_API_KEY
                  </code>
                  <code className="text-xs bg-background px-2 py-1 rounded">
                    VITE_FIREBASE_PROJECT_ID
                  </code>
                </div>
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground text-center mt-6">
            Update the environment variables in the Secrets tab and refresh the page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const validClerkKey = isValidClerkKey(PUBLISHABLE_KEY);
  const validFirebaseConfig = isFirebaseConfigured();

  if (!validClerkKey || !validFirebaseConfig) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeInitializer />
          <ConfigurationScreen />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeInitializer />
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
