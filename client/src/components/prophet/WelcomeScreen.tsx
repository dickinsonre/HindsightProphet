import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Clock, AlertCircle, Lightbulb, ChevronDown, ChevronUp, CheckCircle, ClipboardList } from "lucide-react";

interface WelcomeScreenProps {
  onEnter: (initialIdea?: string) => void;
}

const sampleAnalysis = {
  question: "Should we migrate from InfoSWMM RDII Analyst to a modern Python-based approach?",
  personas: [
    {
      name: "The Architect",
      icon: Zap,
      color: "cyan",
      verb: "says",
      preview: "The current InfoSWMM architecture uses a monolithic COM-based pipeline that couples data access, computation, and visualization into a single opaque process. This creates critical single points of failure — if the COM interface breaks during a Windows update, the entire RDII workflow halts.",
      full: "The current InfoSWMM architecture uses a monolithic COM-based pipeline that couples data access, computation, and visualization into a single opaque process. This creates critical single points of failure — if the COM interface breaks during a Windows update, the entire RDII workflow halts. A modern Python-based approach would allow decomposition into independent modules: data ingestion (pandas/geopandas), hydrologic computation (PySWMM or custom solvers), parameter optimization (scipy.optimize), and visualization (matplotlib/plotly). Each module can be versioned, tested, and deployed independently.\n\nFrom a scalability perspective, InfoSWMM's single-threaded COM architecture cannot leverage modern multi-core processors for parallel calibration runs. Python's multiprocessing library or tools like Dask could enable running 50+ RDII calibration scenarios simultaneously across available cores, reducing what currently takes days to hours. The architectural shift from monolithic to microservice-oriented also opens pathways to cloud deployment, enabling elastic compute resources during peak calibration periods.\n\nHowever, the architectural risk lies in the interface layer. InfoSWMM's RDII Analyst has deeply integrated GIS visualization that engineers rely on for spatial parameter assignment. Any replacement must provide equivalent spatial workflow capabilities or risk adoption failure."
    },
    {
      name: "The Historian",
      icon: Clock,
      color: "blue",
      verb: "warns",
      preview: "The 2015 migration from FORTRAN-based SWMM4 to C-based SWMM5 took EPA 7 years and created regression issues that persisted for 3+ release cycles. The RDII module specifically saw parameter interpretation changes that silently altered calibrated results.",
      full: "The 2015 migration from FORTRAN-based SWMM4 to C-based SWMM5 took EPA 7 years and created regression issues that persisted for 3+ release cycles. The RDII module specifically saw parameter interpretation changes that silently altered calibrated results — some municipalities discovered their validated models were producing different peak flows only after construction decisions had been made.\n\nHistorically, every major water modeling platform migration has followed a predictable pattern: initial enthusiasm (year 1), discovery of edge cases (year 2), painful parallel operation (years 3-4), and eventual stabilization (year 5+). The InfoSWMM-specific RDII parameter format (RTK unit hydrographs with initial abstraction) has no direct equivalent in open-source tools, meaning migration requires not just code translation but hydrologic reinterpretation.\n\nThe cautionary tale of XP-SWMM to TUFLOW migration in Australia (2010-2016) is instructive. Despite superior technology, the migration took 6 years longer than planned because engineers had developed intuitive understanding of the old tool's quirks — knowledge that couldn't be formally transferred."
    },
    {
      name: "The Innovator",
      icon: Lightbulb,
      color: "lime",
      verb: "suggests",
      preview: "PySWMM and swmmtoolbox have matured to the point where a hybrid approach — keeping the calibrated model engine but wrapping it in Python automation — offers the best of both worlds without the risk of full migration.",
      full: "PySWMM and swmmtoolbox have matured to the point where a hybrid approach — keeping the calibrated SWMM5 engine but wrapping it in Python automation — offers the best of both worlds without the risk of full migration. Modern tools like swmmio can read/write INP files programmatically, enabling batch RDII parameter optimization without touching InfoSWMM's GUI.\n\nEmerging technologies make this the ideal moment for transition. Machine learning libraries (scikit-learn, TensorFlow) can augment traditional RTK calibration with pattern recognition from flow monitor data, potentially identifying optimal RDII parameters 10x faster than manual trial-and-error. Cloud-native tools like Apache Airflow could orchestrate automated recalibration pipelines triggered by new flow monitoring data.\n\nThe most exciting innovation opportunity is digital twin integration. A Python-wrapped SWMM model can serve as the computation engine for a real-time digital twin, receiving live sensor data and providing continuous RDII predictions. This transforms the model from a static planning tool into a dynamic operational asset — a capability that InfoSWMM's architecture fundamentally cannot support."
    },
    {
      name: "The Skeptic",
      icon: AlertCircle,
      color: "pink",
      verb: "cautions",
      preview: "Your 15 years of calibration data is coupled to InfoSWMM's specific RDII parameter format. Migration isn't just code — it's re-validating every RTK unit hydrograph against observed flow data, which could take 12-18 months.",
      full: "Your 15 years of calibration data is coupled to InfoSWMM's specific RDII parameter format. Migration isn't just code — it's re-validating every RTK unit hydrograph against observed flow data, which could take 12-18 months of engineering time. At typical consulting rates of $150-200/hour, you're looking at $200K-$500K in migration validation costs alone.\n\nThe hidden cost that migration advocates consistently underestimate is institutional knowledge. Your senior engineers have spent years developing intuition about how InfoSWMM handles edge cases — extreme rainfall events, surcharged conditions, dry weather flow separation. That intuition doesn't transfer automatically to a new platform, and the 2-3 year period of reduced expertise creates operational risk.\n\nBefore committing to migration, ask: what specific problem are you solving? If it's speed, consider that InfoSWMM 14.7+ supports parallel processing. If it's automation, consider that InfoSWMM's API, while clunky, does support batch operations. If it's cost, note that Python development and maintenance requires skilled developers who command premium salaries. The grass isn't always greener."
    }
  ],
  consensus: "Hybrid migration with parallel validation over 18 months recommended. Keep InfoSWMM for production RDII analysis while building Python automation layer for batch processing, optimization, and future digital twin capabilities.",
  nanoPrompt: "Phase 1 (Months 1-3): Build Python wrapper around existing INP files using swmmio. Phase 2 (Months 4-9): Implement parallel calibration engine. Phase 3 (Months 10-18): Validate Python results against InfoSWMM baseline with <2% deviation threshold."
};

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const [expandedPersona, setExpandedPersona] = useState<string | null>(null);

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

          {/* Sample Analysis Showcase */}
          <div className="space-y-4 py-6">
            <div className="flex items-center gap-3">
              <ClipboardList className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Sample Analysis</h2>
            </div>
            <div className="border border-primary/30 rounded-xl bg-gradient-to-b from-primary/5 to-black/40 overflow-hidden">
              <div className="p-5 border-b border-primary/20 bg-primary/5">
                <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mb-2">Question Analyzed</p>
                <p className="text-base text-foreground/90 italic">"{sampleAnalysis.question}"</p>
              </div>

              <div className="divide-y divide-white/5">
                {sampleAnalysis.personas.map((persona) => {
                  const Icon = persona.icon;
                  const isExpanded = expandedPersona === persona.name;
                  const colorMap: Record<string, string> = {
                    cyan: "text-cyan-400",
                    blue: "text-blue-400",
                    lime: "text-lime-400",
                    pink: "text-pink-400"
                  };
                  const bgMap: Record<string, string> = {
                    cyan: "bg-cyan-400/5",
                    blue: "bg-blue-400/5",
                    lime: "bg-lime-400/5",
                    pink: "bg-pink-400/5"
                  };
                  const borderMap: Record<string, string> = {
                    cyan: "border-cyan-400/20",
                    blue: "border-blue-400/20",
                    lime: "border-lime-400/20",
                    pink: "border-pink-400/20"
                  };

                  return (
                    <div key={persona.name} className={`p-4 ${bgMap[persona.color]} transition-colors`}>
                      <div className="flex items-start gap-3">
                        <Icon className={`w-5 h-5 ${colorMap[persona.color]} flex-shrink-0 mt-0.5`} />
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold ${colorMap[persona.color]} mb-1`}>
                            {persona.name} <span className="font-normal text-muted-foreground">{persona.verb}:</span>
                          </p>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            "{isExpanded ? persona.full : persona.preview}"
                          </p>
                          <button
                            onClick={() => setExpandedPersona(isExpanded ? null : persona.name)}
                            className={`mt-2 text-xs font-mono ${colorMap[persona.color]} hover:underline flex items-center gap-1`}
                            data-testid={`button-expand-${persona.name.toLowerCase().replace(/\s/g, '-')}`}
                          >
                            {isExpanded ? (
                              <><ChevronUp className="w-3 h-3" /> Collapse</>
                            ) : (
                              <><ChevronDown className="w-3 h-3" /> Read full analysis</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 border-t border-primary/20 bg-primary/5">
                <div className="flex items-start gap-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-primary mb-1">Consensus:</p>
                    <p className="text-sm text-muted-foreground">{sampleAnalysis.consensus}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 mt-3 pt-3 border-t border-primary/10">
                  <ClipboardList className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-primary mb-1">Nano Banana Prompt:</p>
                    <p className="text-xs text-muted-foreground font-mono">{sampleAnalysis.nanoPrompt}</p>
                  </div>
                </div>
              </div>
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
