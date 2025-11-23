import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface WelcomeScreenProps {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full space-y-12">
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-6xl font-display font-bold tracking-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Hindsight Prophet
              </span>
            </h1>
            <p className="text-xl text-muted-foreground font-mono">
              AI-Powered Oracle for Legacy Stormwater Models
            </p>
            <p className="text-lg text-purple-300 font-display italic">
              Hindsight is 20/20?
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-6 text-center sm:text-left">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">How It Works</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Submit any idea, system design, or concept—from stormwater models to engineering innovations. 
              The Hindsight Prophet assembles a council of four distinct AI perspectives to analyze your idea from multiple angles.
            </p>
          </div>

          {/* The Four Perspectives */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-8">
            <div className="border border-cyan-400/30 rounded-lg p-4 bg-cyan-400/5">
              <h3 className="text-cyan-400 font-bold mb-2">The Architect</h3>
              <p className="text-sm text-muted-foreground">
                Evaluates technical scalability, modularity, and architectural integrity
              </p>
            </div>
            <div className="border border-blue-400/30 rounded-lg p-4 bg-blue-400/5">
              <h3 className="text-blue-400 font-bold mb-2">The Historian</h3>
              <p className="text-sm text-muted-foreground">
                Identifies patterns from past failures and learns from historical systems
              </p>
            </div>
            <div className="border border-lime-400/30 rounded-lg p-4 bg-lime-400/5">
              <h3 className="text-lime-400 font-bold mb-2">The Innovator</h3>
              <p className="text-sm text-muted-foreground">
                Pushes boundaries with emerging technologies and unconventional approaches
              </p>
            </div>
            <div className="border border-pink-400/30 rounded-lg p-4 bg-pink-400/5">
              <h3 className="text-pink-400 font-bold mb-2">The Skeptic</h3>
              <p className="text-sm text-muted-foreground">
                Challenges assumptions and advocates for simplicity and sustainability
              </p>
            </div>
          </div>

          {/* Process */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">What You'll Receive</h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-purple-400 font-bold">1.</span>
                <span><strong>Individual Analyses</strong> — Each oracle provides a detailed multi-paragraph perspective on your idea</span>
              </li>
              <li className="flex gap-3">
                <span className="text-purple-400 font-bold">2.</span>
                <span><strong>Unified Consensus</strong> — The Prophet synthesizes all viewpoints into a comprehensive analysis highlighting strengths, risks, and opportunities</span>
              </li>
              <li className="flex gap-3">
                <span className="text-purple-400 font-bold">3.</span>
                <span><strong>Nano Banana Prompt</strong> — A detailed implementation guide with actionable steps, resources, timelines, and success criteria</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Perfect For</h2>
            <p className="text-muted-foreground">
              System designs, engineering models, business ideas, product concepts, technical architectures, 
              and any complex problem where multiple perspectives create better solutions
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center pt-8">
          <Button
            onClick={onEnter}
            size="lg"
            className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            data-testid="button-enter-oracle"
          >
            Enter the Oracle <ArrowRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground/60 pt-8">
          <p>Powered by Gemini 2.5 Pro via OpenRouter</p>
        </div>
      </div>
    </div>
  );
}
