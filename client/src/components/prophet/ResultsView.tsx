import { motion } from "framer-motion";
import { Orb } from "./Orb";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check, Zap, Clock, Lightbulb, AlertCircle, Scale, Wrench, Share2, Download, Shield, BookOpen, ChevronDown, ChevronUp, Swords } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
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
  queryMode?: "standard" | "comparison";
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

interface ParsedComparison {
  optionAAnalysis: string;
  optionBAnalysis: string;
  verdict: "A" | "B" | "DEPENDS";
  verdictExplanation: string;
}

function parseComparisonResponse(text: string): ParsedComparison | null {
  const optAMatch = text.match(/OPTION A ANALYSIS:\s*([\s\S]*?)(?=OPTION B ANALYSIS:|$)/i);
  const optBMatch = text.match(/OPTION B ANALYSIS:\s*([\s\S]*?)(?=VERDICT:|$)/i);
  const verdictMatch = text.match(/VERDICT:\s*(A|B|DEPENDS)\s*([\s\S]*?)(?=SOURCES:|$)/i);

  if (!optAMatch && !optBMatch) return null;

  return {
    optionAAnalysis: optAMatch?.[1]?.trim() || text,
    optionBAnalysis: optBMatch?.[1]?.trim() || "",
    verdict: (verdictMatch?.[1]?.trim().toUpperCase() as "A" | "B" | "DEPENDS") || "DEPENDS",
    verdictExplanation: verdictMatch?.[2]?.trim() || "",
  };
}

function extractOptions(idea: string): { optionA: string; optionB: string } {
  const optAMatch = idea.match(/Option A:\s*(.+?)(?:\n|$)/);
  const optBMatch = idea.match(/Option B:\s*(.+?)(?:\n|$)/);
  return {
    optionA: optAMatch?.[1]?.trim() || "Option A",
    optionB: optBMatch?.[1]?.trim() || "Option B",
  };
}

export function ResultsView({ results, consensus, nanoPrompt, originalIdea, queryMode = "standard", onReset }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [shared, setShared] = useState(false);
  const [expandedSources, setExpandedSources] = useState<Record<number, boolean>>({});

  const isComparison = queryMode === "comparison" || originalIdea.startsWith("[COMPARISON MODE]");

  const { optionA, optionB } = useMemo(() => extractOptions(originalIdea), [originalIdea]);

  const parsedComparisons = useMemo(() => {
    if (!isComparison) return [];
    return results.map(r => parseComparisonResponse(r.suggestion));
  }, [results, isComparison]);

  const verdictTally = useMemo(() => {
    if (!isComparison) return { a: 0, b: 0, depends: 0 };
    const tally = { a: 0, b: 0, depends: 0 };
    parsedComparisons.forEach(p => {
      if (!p) return;
      if (p.verdict === "A") tally.a++;
      else if (p.verdict === "B") tally.b++;
      else tally.depends++;
    });
    return tally;
  }, [parsedComparisons, isComparison]);

  useEffect(() => {
    try {
      const history = JSON.parse(localStorage.getItem("prophet_history") || "[]");
      const exists = history.some((h: any) => h.originalIdea === originalIdea);
      if (!exists) {
        history.unshift({
          originalIdea,
          consensus: consensus.slice(0, 200),
          timestamp: new Date().toISOString(),
          personaCount: results.length,
          queryMode,
        });
        localStorage.setItem("prophet_history", JSON.stringify(history.slice(0, 20)));
      }
    } catch (e) {}
  }, [originalIdea, consensus, results.length, queryMode]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(nanoPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyFullAnalysis = () => {
    const fullText = `HINDSIGHT PROPHET ${isComparison ? "COMPARISON" : "ANALYSIS"}
${"=".repeat(40)}

${isComparison ? `OPTION A: ${optionA}\nOPTION B: ${optionB}` : `QUESTION: ${originalIdea}`}

${"=".repeat(40)}
INDIVIDUAL PERSPECTIVES
${"=".repeat(40)}

${results.map(r => `--- ${r.persona} [Confidence: ${r.confidence || "N/A"}] ---\n${r.suggestion}${r.sources && r.sources.length > 0 ? `\n\nSources:\n${r.sources.map(s => `  - ${s}`).join('\n')}` : ''}`).join('\n\n')}

${"=".repeat(40)}
${isComparison ? "FINAL VERDICT" : "UNIFIED CONSENSUS"}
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
    const shareText = `Hindsight Prophet ${isComparison ? "Comparison" : "Analysis"}: "${originalIdea.slice(0, 100)}..."

${isComparison ? "Final Verdict" : "Consensus"}: ${consensus.slice(0, 200)}...

View the full analysis at ${window.location.href}`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: `Hindsight Prophet ${isComparison ? "Comparison" : "Analysis"}`, text: shareText });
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

  if (isComparison) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Comparison Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <Swords className="w-12 h-12 text-orange-400 mx-auto mb-4 animate-pulse" />
          <h2 className="text-4xl md:text-5xl font-display text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-orange-400 to-pink-400">
            The Council Has Ruled
          </h2>
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="px-4 py-2 rounded-lg bg-cyan-900/20 border border-cyan-500/30 text-cyan-300 font-mono text-sm" data-testid="label-option-a">
              <span className="text-[10px] uppercase tracking-wider text-cyan-500/60 block">Option A</span>
              {optionA}
            </div>
            <span className="text-2xl font-display text-orange-400">vs</span>
            <div className="px-4 py-2 rounded-lg bg-pink-900/20 border border-pink-500/30 text-pink-300 font-mono text-sm" data-testid="label-option-b">
              <span className="text-[10px] uppercase tracking-wider text-pink-500/60 block">Option B</span>
              {optionB}
            </div>
          </div>

          {/* Vote Tally Bar */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.3 }}
            className="max-w-md mx-auto mt-6"
            data-testid="verdict-tally"
          >
            <div className="flex items-center gap-2 mb-2 text-xs font-mono text-muted-foreground/60">
              <span className="text-cyan-400">{verdictTally.a} favor A</span>
              <span className="flex-1 text-center text-orange-300/50">{verdictTally.depends > 0 ? `${verdictTally.depends} say depends` : ""}</span>
              <span className="text-pink-400">{verdictTally.b} favor B</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden bg-black/40 border border-white/10 flex">
              {verdictTally.a > 0 && results.length > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(verdictTally.a / results.length) * 100}%` }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="bg-gradient-to-r from-cyan-500 to-cyan-400 h-full"
                />
              )}
              {verdictTally.depends > 0 && results.length > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(verdictTally.depends / results.length) * 100}%` }}
                  transition={{ delay: 0.7, duration: 0.8 }}
                  className="bg-gradient-to-r from-orange-500/60 to-orange-400/60 h-full"
                />
              )}
              {verdictTally.b > 0 && results.length > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(verdictTally.b / results.length) * 100}%` }}
                  transition={{ delay: 0.9, duration: 0.8 }}
                  className="bg-gradient-to-r from-pink-400 to-pink-500 h-full"
                />
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Side-by-Side Comparison Table */}
        <div className="space-y-4" data-testid="comparison-grid">
          {results.map((res, idx) => {
            const Icon = personaIcons[res.persona] || Zap;
            const styles = personaStyles[res.persona] || personaStyles["The Architect"];
            const confidence = res.confidence || "MEDIUM";
            const confStyle = confidenceColors[confidence] || confidenceColors.MEDIUM;
            const parsed = parsedComparisons[idx];
            const hasSources = res.sources && res.sources.length > 0;
            const sourcesExpanded = expandedSources[idx];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (idx * 0.1) }}
              >
                <Card className={`bg-gradient-to-br ${styles.bg} border ${styles.border} overflow-hidden`}>
                  {/* Persona Header */}
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-white/5">
                    <Icon className={`w-5 h-5 ${styles.text} flex-shrink-0`} />
                    <h4 className={`text-sm ${styles.headerFont} flex-1`}>{res.persona}</h4>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${confStyle.bg} ${confStyle.text} ${confStyle.border}`} data-testid={`confidence-${idx}`}>
                      <Shield className="w-3 h-3" />
                      {confidence}
                    </span>
                    {parsed && (
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border font-bold ${
                        parsed.verdict === "A" 
                          ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" 
                          : parsed.verdict === "B"
                            ? "bg-pink-500/15 text-pink-400 border-pink-500/30"
                            : "bg-orange-500/15 text-orange-400 border-orange-500/30"
                      }`} data-testid={`verdict-badge-${idx}`}>
                        {parsed.verdict === "A" ? "Favors A" : parsed.verdict === "B" ? "Favors B" : "Depends"}
                      </span>
                    )}
                  </div>

                  {/* Side-by-Side Content */}
                  {parsed ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/5">
                      <div className="p-5 space-y-2">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="w-5 h-5 rounded bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-[10px] font-bold text-cyan-400">A</span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/60">{optionA}</span>
                        </div>
                        <ScrollArea className="h-[200px] pr-2">
                          <p className={`text-sm leading-relaxed whitespace-pre-wrap ${styles.bodyStyle}`}>
                            {parsed.optionAAnalysis}
                          </p>
                        </ScrollArea>
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="w-5 h-5 rounded bg-pink-900/40 border border-pink-500/30 flex items-center justify-center text-[10px] font-bold text-pink-400">B</span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-pink-400/60">{optionB}</span>
                        </div>
                        <ScrollArea className="h-[200px] pr-2">
                          <p className={`text-sm leading-relaxed whitespace-pre-wrap ${styles.bodyStyle}`}>
                            {parsed.optionBAnalysis}
                          </p>
                        </ScrollArea>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5">
                      <ScrollArea className="h-[250px] pr-4">
                        <div className={`text-sm leading-relaxed whitespace-pre-wrap ${styles.bodyStyle}`}>
                          {res.suggestion}
                        </div>
                      </ScrollArea>
                    </div>
                  )}

                  {/* Persona Verdict */}
                  {parsed && parsed.verdictExplanation && (
                    <div className={`mx-5 mb-4 px-4 py-3 rounded-lg border ${
                      parsed.verdict === "A" 
                        ? "bg-cyan-950/20 border-cyan-500/15" 
                        : parsed.verdict === "B"
                          ? "bg-pink-950/20 border-pink-500/15"
                          : "bg-orange-950/20 border-orange-500/15"
                    }`}>
                      <p className="text-xs text-muted-foreground/70 whitespace-pre-wrap leading-relaxed">
                        {parsed.verdictExplanation}
                      </p>
                    </div>
                  )}

                  {/* Sources */}
                  {hasSources && (
                    <div className="border-t border-white/5 px-5 py-3">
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

        {/* Final Verdict / Consensus */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-gradient-to-b from-orange-500/10 to-black border-orange-500/30 p-8 md:p-12 relative overflow-hidden group" data-testid="final-verdict">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-orange-400 to-pink-400 opacity-70"></div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3 border-b border-orange-500/20 pb-4">
                <Swords className="w-6 h-6 text-orange-400" />
                <h3 className="text-2xl font-display text-orange-300 tracking-widest uppercase">
                  Final Verdict
                </h3>
              </div>
              <div className="text-lg md:text-xl leading-relaxed font-light text-foreground/90 whitespace-pre-wrap space-y-6">
                {consensus}
              </div>
              
              <div className="pt-8 mt-8 border-t border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-orange-400/60 uppercase tracking-wider">Implementation Roadmap</span>
                  <Button variant="ghost" size="sm" onClick={copyToClipboard} className="text-orange-400 hover:text-orange-300 hover:bg-orange-500/10" data-testid="button-copy-roadmap">
                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? "Copied" : "Copy Roadmap"}
                  </Button>
                </div>
                <div className="bg-black/50 rounded-md p-4 border border-orange-500/20 text-sm text-orange-300/80 whitespace-pre-wrap leading-relaxed">
                  {nanoPrompt}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Share/Export */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex flex-wrap justify-center gap-3" data-testid="share-export-bar">
            <Button variant="outline" size="sm" onClick={copyFullAnalysis} className="border-white/10 hover:bg-white/5 font-mono text-xs" data-testid="button-copy-full">
              {copiedFull ? <Check className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />}
              {copiedFull ? "Copied!" : "Copy Full Comparison"}
            </Button>
            <Button variant="outline" size="sm" onClick={shareAnalysis} className="border-white/10 hover:bg-white/5 font-mono text-xs" data-testid="button-share">
              {shared ? <Check className="w-4 h-4 mr-2" /> : <Share2 className="w-4 h-4 mr-2" />}
              {shared ? "Link Copied!" : "Share with Team"}
            </Button>
          </div>
        </motion.div>

        <div className="text-center pt-12">
          <Button variant="outline" onClick={onReset} className="border-white/10 hover:bg-white/5 font-mono" data-testid="button-consult-again">
            Compare Again
          </Button>
        </div>
      </div>
    );
  }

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
