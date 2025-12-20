import { Link } from "wouter";
import {
  CloudUpload,
  Shield,
  Smartphone,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { SignInButton, SignUpButton, useAuth } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect } from "react";
import { useLocation } from "wouter";

const features = [
  {
    icon: CloudUpload,
    title: "Secure Storage",
    description:
      "Your files are encrypted and stored securely in the cloud with enterprise-grade protection.",
  },
  {
    icon: Shield,
    title: "Private & Protected",
    description:
      "Only you can access your files. Advanced authentication keeps your data safe.",
  },
  {
    icon: Smartphone,
    title: "Access Anywhere",
    description:
      "Access your files from any device, anytime. Seamless sync across all platforms.",
  },
];

const steps = [
  {
    number: "1",
    title: "Upload",
    description: "Drag and drop or click to upload your files instantly.",
  },
  {
    number: "2",
    title: "Organize",
    description: "Rename and manage your files with simple, intuitive controls.",
  },
  {
    number: "3",
    title: "Access",
    description: "Download and access your files from anywhere, anytime.",
  },
];

export default function Landing() {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isSignedIn) {
      setLocation("/dashboard");
    }
  }, [isSignedIn, setLocation]);

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto h-full flex items-center justify-between gap-4 px-6">
          <Link href="/" className="flex items-center gap-2">
            <CloudUpload className="h-7 w-7 text-primary" />
            <span className="text-xl font-semibold">CloudVault</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <SignInButton mode="modal">
              <Button variant="ghost" data-testid="button-signin">
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button data-testid="button-signup">Sign Up</Button>
            </SignUpButton>
          </div>
        </div>
      </header>

      <main className="pt-16">
        <section className="min-h-[600px] flex items-center py-16 lg:py-24">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">
                    Store your files{" "}
                    <span className="text-primary">securely</span> in the cloud
                  </h1>
                  <p className="text-lg text-muted-foreground max-w-lg">
                    Upload, organize, and access your files from anywhere.
                    CloudVault provides secure, reliable cloud storage with an
                    intuitive interface.
                  </p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <SignUpButton mode="modal">
                    <Button size="lg" data-testid="button-get-started">
                      Get Started Free
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </SignUpButton>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Free to use</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Secure encryption</span>
                  </div>
                </div>
              </div>

              <div className="relative hidden lg:block">
                <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-6">
                  <div className="h-full rounded-lg bg-card border border-card-border p-4 space-y-4">
                    <div className="flex items-center gap-2 border-b pb-3">
                      <CloudUpload className="h-5 w-5 text-primary" />
                      <span className="font-medium">My Files</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-md bg-muted flex items-center justify-center"
                        >
                          <div className="w-8 h-8 rounded bg-primary/20" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-24 bg-muted/30">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose CloudVault?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Everything you need for secure, reliable cloud storage
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="border-card-border">
                  <CardContent className="pt-6">
                    <div className="rounded-lg bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">How It Works</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Get started in three simple steps
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {steps.map((step, index) => (
                <div key={step.number} className="text-center relative">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground text-xl font-bold flex items-center justify-center mx-auto mb-4">
                    {step.number}
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-[60%] w-[80%] h-0.5 bg-border" />
                  )}
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-24 bg-primary text-primary-foreground">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Join thousands of users who trust CloudVault for their secure file
              storage needs.
            </p>
            <SignUpButton mode="modal">
              <Button
                size="lg"
                variant="secondary"
                data-testid="button-cta-signup"
              >
                Create Free Account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </SignUpButton>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CloudUpload className="h-5 w-5 text-primary" />
              <span className="font-medium">CloudVault</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} CloudVault. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
