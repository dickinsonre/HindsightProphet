import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Clock, AlertCircle, Lightbulb } from "lucide-react";

interface WelcomeScreenProps {
  onEnter: (initialIdea?: string) => void;
}

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const examplePrompts = [
    "Should we migrate from InfoSWMM RDII Analyst to a modern Python-based approach?",
    "What are the risks of replacing legacy Ruby scripts with modern automation?",
    "How can we modernize a 15-year-old stormwater model while preserving validation?",
    "Evaluate using AI-based flood forecasting instead of traditional deterministic models"
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-12">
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

          {/* The Four Perspectives with Icons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-8">
            <div className="border border-cyan-400/30 rounded-lg p-4 bg-cyan-400/5 flex items-start gap-3">
              <Zap className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <h3 className="text-cyan-400 font-bold mb-1">The Architect</h3>
                <p className="text-sm text-muted-foreground">
                  Technical scalability, modularity & integrity
                </p>
              </div>
            </div>
            <div className="border border-blue-400/30 rounded-lg p-4 bg-blue-400/5 flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <h3 className="text-blue-400 font-bold mb-1">The Historian</h3>
                <p className="text-sm text-muted-foreground">
                  Historical patterns & past failures
                </p>
              </div>
            </div>
            <div className="border border-lime-400/30 rounded-lg p-4 bg-lime-400/5 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-lime-400 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <h3 className="text-lime-400 font-bold mb-1">The Innovator</h3>
                <p className="text-sm text-muted-foreground">
                  Emerging tech & unconventional approaches
                </p>
              </div>
            </div>
            <div className="border border-pink-400/30 rounded-lg p-4 bg-pink-400/5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <h3 className="text-pink-400 font-bold mb-1">The Skeptic</h3>
                <p className="text-sm text-muted-foreground">
                  Challenges & hidden costs
                </p>
              </div>
            </div>
          </div>

          {/* Example Prompts */}
          <div className="space-y-3 py-4">
            <h2 className="text-2xl font-semibold">Try an Example</h2>
            <p className="text-sm text-muted-foreground mb-4">Click any example to get started instantly:</p>
            <div className="grid grid-cols-1 gap-2">
              {examplePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onEnter(prompt)}
                  className="text-left p-3 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 hover:border-primary/40 transition-colors text-sm text-muted-foreground hover:text-primary/90"
                  data-testid={`button-example-prompt-${idx}`}
                >
                  <span className="font-mono text-primary/60 mr-2">→</span>{prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Process */}
          <div className="space-y-4 pt-4">
            <h2 className="text-2xl font-semibold">What You'll Receive</h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">①</span>
                <span><strong>Individual Analyses</strong> — Each oracle provides detailed multi-paragraph perspectives</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-400 font-bold">②</span>
                <span><strong>Unified Consensus</strong> — Synthesized analysis of all viewpoints with strengths, risks, and opportunities</span>
              </li>
              <li className="flex gap-3">
                <span className="text-lime-400 font-bold">③</span>
                <span><strong>Nano Banana Prompt</strong> — Detailed implementation guide with tactics, resources, timelines & success criteria</span>
              </li>
            </ul>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center pt-8">
          <Button
            onClick={() => onEnter()}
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
