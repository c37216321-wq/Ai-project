import React from "react";
import { Link } from "wouter";
import { ArrowRight, Target, Zap, Shield, BarChart3, ChevronRight, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="h-16 flex items-center justify-between px-6 lg:px-12 border-b border-border/50 bg-background/80 backdrop-blur-sm fixed top-0 w-full z-50">
        <div className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
          <Target className="h-6 w-6" />
          <span>ProspectIQ AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
            Sign In
          </Link>
          <Link href="/dashboard">
            <Button size="sm" className="rounded-full px-6 font-semibold">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 pt-24 pb-12 flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full max-w-6xl mx-auto px-6 py-20 md:py-32 flex flex-col items-center text-center space-y-8 relative">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background rounded-full blur-3xl opacity-50" />
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <Zap className="h-4 w-4" />
            <span>Agentic Pipeline V2 is now live</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter max-w-4xl leading-[1.1]">
            Precision intelligence for <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400">B2B sales teams.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl font-medium">
            Define your Ideal Customer Profile and let our AI agents automatically discover, score, and recommend prospects that match your precise criteria. Stop searching, start closing.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <Link href="/dashboard">
              <Button size="lg" className="rounded-full px-8 h-14 text-base font-semibold w-full sm:w-auto">
                Launch Mission Control <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-base font-semibold w-full sm:w-auto">
                View Documentation
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-4 p-8 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Deep ICP Matching</h3>
            <p className="text-muted-foreground leading-relaxed">
              Define your ideal customer with 50+ granular data points. Our agents analyze company profiles to find the perfect fit.
            </p>
          </div>
          
          <div className="flex flex-col gap-4 p-8 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Predictive Scoring</h3>
            <p className="text-muted-foreground leading-relaxed">
              Every prospect is scored against your ICP with transparent reasoning. Focus your team entirely on the top 10% of matches.
            </p>
          </div>
          
          <div className="flex flex-col gap-4 p-8 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Workflow className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Autonomous Agents</h3>
            <p className="text-muted-foreground leading-relaxed">
              A pipeline of 7 specialized AI agents works in parallel to discover, research, score, and find decision-makers for you.
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full max-w-5xl mx-auto px-6 py-20">
          <div className="rounded-3xl border border-border bg-card p-12 md:p-20 text-center flex flex-col items-center gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50" />
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight relative z-10">
              Ready to gain an unfair advantage?
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl relative z-10">
              Join leading sales teams who have automated their entire discovery and research process.
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="rounded-full px-10 h-14 text-base font-semibold relative z-10 shadow-[0_0_40px_-10px_var(--color-primary)]">
                Start Discovery Now <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t border-border/50 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} ProspectIQ AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
