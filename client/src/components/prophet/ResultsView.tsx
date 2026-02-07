import { motion } from "framer-motion";
import { Orb } from "./Orb";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check, Zap, Clock, Lightbulb, AlertCircle, Scale, Wrench, Share2, Download, Shield, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface Result {
  persona: string;
  color: "cyan" | "magenta" | "lime" | "blue" | "violet" | "orange";
  suggestion: string;
  confidence?: string;
  sources?: string[];
}

interface ResultsViewProps {
  results: Result[];
  consensus: string;
  nanoPrompt: string;
  originalIdea: string;
  onReset: () => void;
}

const personaIcons: Record<string, any> = {
  "The Architect": Zap,
  "The Historian": Clock,
  "The Innovator": Lightbulb,
  "The Skeptic": AlertCircle,
  "The Regulator": Scale,
  "The Operator": Wrench
};

const personaStyles: Record<string, { text: string; border: string; bg: string; headerFont: string; bodyStyle: string }> = {
  "The Architect": {
    text: "text-slate-200",
    border: "border-slate-400/40",
    bg: "from-slate-800/50 to-slate-900/30",
    headerFont: "font-mono uppercase tracking-wide text-slate-200",
    bodyStyle: "text-slate-300/80"
  },
  "The Historian": {
    text: "text-amber-300",
    border: "border-amber-600/40",
    bg: "from-amber-950/30 to-stone-900/30",
    headerFont: "font-display italic text-amber-300",
    bodyStyle: "text-amber-200/70"
  },
  "The Innovator": {
    text: "text-emerald-300",
    border: "border-emerald-400/40",
    bg: "from-emerald-950/30 to-black/30",
    headerFont: "font-mono text-emerald-300",
    bodyStyle: "text-emerald-300/70"
  },
  "The Skeptic": {
    text: "text-red-400",
    border: "border-red-500/40",
    bg: "from-red-950/30 to-black/30",
    headerFont: "font-bold uppercase tracking-wide text-red-400",
    bodyStyle: "text-red-300/70 font-medium"
  },
  "The Regulator": {
    text: "text-violet-300",
    border: "border-violet-400/40",
    bg: "from-violet-950/30 to-black/30",
    headerFont: "font-mono uppercase tracking-wide text-violet-300",
    bodyStyle: "text-violet-300/70"
  },
  "The Operator": {
    text: "text-orange-300",
    border: "border-orange-500/40",
    bg: "from-orange-950/30 to-black/30",
    headerFont: "font-bold text-orange-300",
    bodyStyle: "text-orange-300/70"
  }
};

const confidenceColors: Record<string, { bg: string; text: string; border: string }> = {
  HIGH: { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30" },
  MEDIUM: { bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/30" },
  LOW: { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/30" },
};

export function ResultsView({ results, consensus, nanoPrompt, originalIdea, onReset }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [shared, setShared] = useState(false);
  const [expandedSources, setExpandedSources] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const history = JSON.parse(localStorage.getItem("prophet_history") || "[]");
      const exists = history.some((h: any) => h.originalIdea === originalIdea);
      if (!exists) {
        history.unshift({
          originalIdea,
          consensus: consensus.slice(0, 200),
          timestamp: new Date().toISOString(),
          personaCount: results.length
        });
        localStorage.setItem("prophet_history", JSON.stringify(history.slice(0, 20)));
      }
    } catch (e) {}
  }, [originalIdea, consensus, results.length]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(nanoPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyFullAnalysis = () => {
    const fullText = `HINDSIGHT PROPHET ANALYSIS
${"=".repeat(40)}

QUESTION: ${originalIdea}

${"=".repeat(40)}
INDIVIDUAL PERSPECTIVES
${"=".repeat(40)}

${results.map(r => `--- ${r.persona} [Confidence: ${r.confidence || "N/A"}] ---\n${r.suggestion}${r.sources && r.sources.length > 0 ? `\n\nSources:\n${r.sources.map(s => `  - ${s}`).join('\n')}` : ''}`).join('\n\n')}

${"=".repeat(40)}
UNIFIED CONSENSUS
${"=".repeat(40)}

${consensus}

${"=".repeat(40)}
IMPLEMENTATION ROADMAP
${"=".repeat(40)}

${nanoPrompt}`;
    navigator.clipboard.writeText(fullText);
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2000);
  };

  const shareAnalysis = async () => {
    const shareText = `Hindsight Prophet Analysis: "${originalIdea.slice(0, 100)}..."

Consensus: ${consensus.slice(0, 200)}...

View the full analysis with Implementation Roadmap at ${window.location.href}`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: "Hindsight Prophet Analysis", text: shareText });
      } catch (e) {
        navigator.clipboard.writeText(shareText);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  const toggleSources = (idx: number) => {
    setExpandedSources(prev => ({ ...prev, [idx]: !prev[idx] }));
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
                 <span className="text-xs font-mono text-primary/60 uppercase tracking-wider">Implementation Roadmap</span>
                 <Button variant="ghost" size="sm" onClick={copyToClipboard} className="text-primary hover:text-primary hover:bg-primary/10" data-testid="button-copy-roadmap">
                   {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                   {copied ? "Copied" : "Copy Roadmap"}
                 </Button>
               </div>
               <div className="bg-black/50 rounded-md p-4 border border-primary/20 text-sm text-primary/80 whitespace-pre-wrap leading-relaxed">
                 {nanoPrompt}
               </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex flex-wrap justify-center gap-3" data-testid="share-export-bar">
          <Button variant="outline" size="sm" onClick={copyFullAnalysis} className="border-white/10 hover:bg-white/5 font-mono text-xs" data-testid="button-copy-full">
            {copiedFull ? <Check className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />}
            {copiedFull ? "Copied!" : "Copy Full Analysis"}
          </Button>
          <Button variant="outline" size="sm" onClick={shareAnalysis} className="border-white/10 hover:bg-white/5 font-mono text-xs" data-testid="button-share">
            {shared ? <Check className="w-4 h-4 mr-2" /> : <Share2 className="w-4 h-4 mr-2" />}
            {shared ? "Link Copied!" : "Share with Team"}
          </Button>
        </div>
      </motion.div>

      <div className="space-y-6">
        <h2 className="text-2xl font-display text-primary tracking-widest uppercase border-b border-primary/20 pb-4">Individual Perspectives</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map((res, idx) => {
            const Icon = personaIcons[res.persona] || Zap;
            const styles = personaStyles[res.persona] || personaStyles["The Architect"];
            const confidence = res.confidence || "MEDIUM";
            const confStyle = confidenceColors[confidence] || confidenceColors.MEDIUM;
            const hasSources = res.sources && res.sources.length > 0;
            const sourcesExpanded = expandedSources[idx];
            
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (idx * 0.1) }}
              >
                <Card className={`h-full bg-gradient-to-br ${styles.bg} border ${styles.border} hover:border-opacity-60 transition-all p-6 flex flex-col gap-4 group overflow-hidden`}>
                  <div className="flex items-start gap-3 border-b border-white/5 pb-4">
                    <Icon className={`w-6 h-6 ${styles.text} flex-shrink-0 mt-0.5`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h4 className={`text-lg ${styles.headerFont}`}>
                          {res.persona}
                        </h4>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${confStyle.bg} ${confStyle.text} ${confStyle.border}`} data-testid={`confidence-${idx}`}>
                          <Shield className="w-3 h-3" />
                          {confidence}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground/50 font-mono uppercase">Analysis Complete</span>
                    </div>
                  </div>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className={`text-sm leading-relaxed whitespace-pre-wrap ${styles.bodyStyle}`}>
                      {res.suggestion}
                    </div>
                  </ScrollArea>
                  {hasSources && (
                    <div className="border-t border-white/5 pt-3">
                      <button
                        onClick={() => toggleSources(idx)}
                        className="flex items-center gap-2 text-xs font-mono text-muted-foreground/60 hover:text-muted-foreground transition-colors w-full"
                        data-testid={`button-sources-${idx}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span className="uppercase tracking-wider">{res.sources!.length} Sources</span>
                        {sourcesExpanded ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
                      </button>
                      {sourcesExpanded && (
                        <motion.ul
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-2 space-y-1"
                        >
                          {res.sources!.map((source, sIdx) => (
                            <li key={sIdx} className="text-xs text-muted-foreground/50 pl-5 flex items-start gap-1.5">
                              <span className="text-primary/40 mt-0.5 flex-shrink-0">-</span>
                              <span>{source}</span>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="text-center pt-12">
        <Button variant="outline" onClick={onReset} className="border-white/10 hover:bg-white/5 font-mono" data-testid="button-consult-again">
          Consult Again
        </Button>
      </div>
    </div>
  );
}
