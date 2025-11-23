import { motion } from "framer-motion";
import { Orb } from "./Orb";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check } from "lucide-react";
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

      {/* The 4 Perspectives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {results.map((res, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + (idx * 0.1) }}
          >
            <Card className="h-full bg-card/50 border-white/5 hover:border-white/10 transition-colors p-6 flex flex-col gap-4 group overflow-hidden">
              <div className="flex items-center gap-4 border-b border-white/5 pb-4">
                <Orb color={res.color} size="sm" pulsing={false} />
                <div>
                  <h4 className="font-display text-lg" style={{ color: `var(--color-${res.color === 'cyan' ? 'ai-1' : res.color === 'magenta' ? 'ai-2' : res.color === 'lime' ? 'ai-3' : 'ai-4'})` }}>
                    {res.persona}
                  </h4>
                  <span className="text-xs text-muted-foreground font-mono uppercase">Analysis Complete</span>
                </div>
              </div>
              <ScrollArea className="h-[300px] pr-4">
                <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {res.suggestion}
                </div>
              </ScrollArea>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="text-center pt-12">
        <Button variant="outline" onClick={onReset} className="border-white/10 hover:bg-white/5 font-mono">
          Consult Again
        </Button>
      </div>
    </div>
  );
}
