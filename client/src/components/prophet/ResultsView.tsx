import { motion } from "framer-motion";
import { Orb } from "./Orb";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check, Zap, Clock, Lightbulb, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Result {
  persona: string;
  color: "cyan" | "magenta" | "lime" | "blue";
  suggestion: string;
}

interface ResultsViewProps {
  results: Result[];
  consensus: string;
  nanoPrompt: string;
  originalIdea: string;
  onReset: () => void;
}

const personaIcons = {
  "The Architect": Zap,
  "The Historian": Clock,
  "The Innovator": Lightbulb,
  "The Skeptic": AlertCircle
};

const personaColors = {
  "The Architect": "text-cyan-400",
  "The Historian": "text-blue-400",
  "The Innovator": "text-lime-400",
  "The Skeptic": "text-pink-400"
};

const personaBorders = {
  "The Architect": "border-cyan-400/30",
  "The Historian": "border-blue-400/30",
  "The Innovator": "border-lime-400/30",
  "The Skeptic": "border-pink-400/30"
};

const personaBgGradients = {
  "The Architect": "from-cyan-400/10 to-transparent",
  "The Historian": "from-blue-400/10 to-transparent",
  "The Innovator": "from-lime-400/10 to-transparent",
  "The Skeptic": "from-pink-400/10 to-transparent"
};

export function ResultsView({ results, consensus, nanoPrompt, originalIdea, onReset }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(nanoPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-12 space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <Orb color="gold" size="lg" className="mx-auto mb-6" />
        <h2 className="text-4xl md:text-5xl font-display text-primary">The Prophecy Revealed</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto font-mono text-sm">
          The council has spoken. A consensus has been reached.
        </p>
      </motion.div>

      {/* The Consensus */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-gradient-to-b from-primary/10 to-black border-primary/30 p-8 md:p-12 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
          <div className="relative z-10 space-y-6">
            <h3 className="text-2xl font-display text-primary tracking-widest uppercase border-b border-primary/20 pb-4">
              Merged Consensus
            </h3>
            <div className="text-lg md:text-xl leading-relaxed font-light text-foreground/90 whitespace-pre-wrap space-y-6">
              {consensus}
            </div>
            
            <div className="pt-8 mt-8 border-t border-white/5">
               <div className="flex items-center justify-between mb-2">
                 <span className="text-xs font-mono text-primary/60 uppercase tracking-wider">Nano Banana Prompt</span>
                 <Button variant="ghost" size="sm" onClick={copyToClipboard} className="text-primary hover:text-primary hover:bg-primary/10">
                   {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                   {copied ? "Copied" : "Copy Prompt"}
                 </Button>
               </div>
               <div className="bg-black/50 rounded-md p-4 border border-primary/20 text-sm text-primary/80 whitespace-pre-wrap leading-relaxed">
                 {nanoPrompt}
               </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* The 4 Perspectives - Enhanced with Visual Identity */}
      <div className="space-y-6">
        <h2 className="text-2xl font-display text-primary tracking-widest uppercase border-b border-primary/20 pb-4">Individual Perspectives</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map((res, idx) => {
            const Icon = personaIcons[res.persona as keyof typeof personaIcons];
            const colorClass = personaColors[res.persona as keyof typeof personaColors];
            const borderClass = personaBorders[res.persona as keyof typeof personaBorders];
            const gradientClass = personaBgGradients[res.persona as keyof typeof personaBgGradients];
            
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (idx * 0.1) }}
              >
                <Card className={`h-full bg-gradient-to-br ${gradientClass} border ${borderClass} hover:border-opacity-60 transition-all p-6 flex flex-col gap-4 group overflow-hidden`}>
                  <div className="flex items-start gap-3 border-b border-white/5 pb-4">
                    {Icon && <Icon className={`w-6 h-6 ${colorClass} flex-shrink-0 mt-0.5`} />}
                    <div className="flex-1">
                      <h4 className={`font-display text-lg ${colorClass}`}>
                        {res.persona}
                      </h4>
                      <span className="text-xs text-muted-foreground/70 font-mono uppercase">Analysis Complete</span>
                    </div>
                  </div>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {res.suggestion}
                    </div>
                  </ScrollArea>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="text-center pt-12">
        <Button variant="outline" onClick={onReset} className="border-white/10 hover:bg-white/5 font-mono">
          Consult Again
        </Button>
      </div>
    </div>
  );
}
