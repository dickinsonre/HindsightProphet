import { useState } from "react";
import { motion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, ChevronDown } from "lucide-react";

interface InputSectionProps {
  onSubmit: (idea: string) => void;
  initialIdea?: string;
}

export function InputSection({ onSubmit, initialIdea = "" }: InputSectionProps) {
  const [idea, setIdea] = useState(initialIdea);
  const [showContext, setShowContext] = useState(false);
  const [context, setContext] = useState({
    industry: "stormwater",
    techStack: "",
    depth: "comprehensive"
  });

  const contextOptions = {
    industry: [
      { value: "stormwater", label: "Stormwater/CSO Modeling" },
      { value: "water-distribution", label: "Water Distribution Systems" },
      { value: "coastal", label: "Coastal/Estuary Management" },
      { value: "general", label: "General Engineering" }
    ],
    depth: [
      { value: "quick", label: "Quick (brief analysis)" },
      { value: "comprehensive", label: "Comprehensive (detailed)" }
    ]
  };

  const handleSubmit = () => {
    if (idea) {
      let fullPrompt = idea;
      if (showContext && (context.industry || context.techStack || context.depth)) {
        fullPrompt += `\n\n[Context: Industry: ${context.industry}, Tech Stack: ${context.techStack || 'general'}, Analysis Depth: ${context.depth}]`;
      }
      onSubmit(fullPrompt);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-4xl mx-auto px-6 space-y-8 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="space-y-4"
      >
        <h1 className="text-6xl md:text-8xl font-display text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/50 drop-shadow-[0_0_30px_rgba(255,200,0,0.3)]">
          Hindsight Prophet
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground font-light tracking-wide max-w-2xl mx-auto">
          Cast your idea into the void. Four ancient intelligences will judge it. One will perfect it.
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="w-full space-y-6"
      >
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-purple-600/20 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <Textarea
            placeholder="Describe your system, model, or idea here..."
            className="relative w-full min-h-[200px] bg-black/40 border-white/10 text-lg p-6 focus:border-primary/50 focus:ring-primary/20 resize-none font-mono"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            data-testid="input-idea"
          />
        </div>

        {/* Context Configuration */}
        <div className="border border-white/10 rounded-lg bg-black/20 p-4 space-y-3">
          <button
            onClick={() => setShowContext(!showContext)}
            className="w-full flex items-center justify-between text-sm font-mono text-primary/80 hover:text-primary transition-colors"
            data-testid="button-toggle-context"
          >
            <span className="text-xs uppercase tracking-wider">Analysis Context (Optional)</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showContext ? 'rotate-180' : ''}`} />
          </button>

          {showContext && (
            <div className="space-y-3 pt-3 border-t border-white/5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left text-xs">
                <div>
                  <label className="block text-muted-foreground mb-1 uppercase">Industry</label>
                  <select
                    value={context.industry}
                    onChange={(e) => setContext({...context, industry: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-white/80 text-xs focus:border-primary/40"
                    data-testid="select-industry"
                  >
                    {contextOptions.industry.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1 uppercase">Tech Stack</label>
                  <input
                    type="text"
                    placeholder="e.g., SWMM5, Python, ICM"
                    value={context.techStack}
                    onChange={(e) => setContext({...context, techStack: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-white/80 text-xs focus:border-primary/40"
                    data-testid="input-techstack"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1 uppercase">Depth</label>
                  <select
                    value={context.depth}
                    onChange={(e) => setContext({...context, depth: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-white/80 text-xs focus:border-primary/40"
                    data-testid="select-depth"
                  >
                    {contextOptions.depth.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <Button 
          size="lg"
          className="w-full md:w-auto px-12 py-8 text-xl font-display tracking-widest bg-primary text-black hover:bg-primary/90 hover:scale-105 transition-all duration-300 shadow-[0_0_30px_rgba(255,200,0,0.4)]"
          onClick={handleSubmit}
          disabled={!idea}
          data-testid="button-submit"
        >
          <Sparkles className="w-6 h-6 mr-3 animate-pulse" />
          Consult the Oracle
        </Button>
      </motion.div>
    </div>
  );
}
