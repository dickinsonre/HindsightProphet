import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, ChevronDown, Users, Users2, ClipboardPaste, FileText, X, Check, Swords, MessageSquare } from "lucide-react";

interface InputSectionProps {
  onSubmit: (idea: string, councilMode: "standard" | "full", queryMode?: "standard" | "comparison") => void;
  initialIdea?: string;
}

interface ModelStats {
  nodes: string;
  links: string;
  subcatchments: string;
  rainGages: string;
  outfalls: string;
  storage: string;
  pumps: string;
  lastCalibrated: string;
  software: string;
  rawPaste: string;
}

const emptyModelStats: ModelStats = {
  nodes: "",
  links: "",
  subcatchments: "",
  rainGages: "",
  outfalls: "",
  storage: "",
  pumps: "",
  lastCalibrated: "",
  software: "",
  rawPaste: "",
};

function parseModelPaste(text: string): Partial<ModelStats> {
  const parsed: Partial<ModelStats> = { rawPaste: text };

  const patterns: [keyof ModelStats, RegExp[]][] = [
    ["nodes", [/nodes?\s*[:=]\s*(\d[\d,]*)/i]],
    ["links", [/links?\s*[:=]\s*(\d[\d,]*)/i, /conduits?\s*[:=]\s*(\d[\d,]*)/i, /pipes?\s*[:=]\s*(\d[\d,]*)/i]],
    ["subcatchments", [/subcatchments?\s*[:=]\s*(\d[\d,]*)/i, /sub-?catchments?\s*[:=]\s*(\d[\d,]*)/i]],
    ["rainGages", [/rain\s*gages?\s*[:=]\s*(\d[\d,]*)/i, /rain\s*gauges?\s*[:=]\s*(\d[\d,]*)/i, /gages?\s*[:=]\s*(\d[\d,]*)/i]],
    ["outfalls", [/outfalls?\s*[:=]\s*(\d[\d,]*)/i]],
    ["storage", [/storage\s*(units?)?\s*[:=]\s*(\d[\d,]*)/i, /storage\s*[:=]\s*(\d[\d,]*)/i]],
    ["pumps", [/pumps?\s*[:=]\s*(\d[\d,]*)/i]],
    ["lastCalibrated", [/(?:last\s*)?calibrat(?:ed|ion)\s*[:=]\s*(\d{4})/i, /calibrat(?:ed|ion)\s*(?:year|date)?\s*[:=]\s*(\d{4})/i]],
    ["software", [/software\s*[:=]\s*(.+)/i, /platform\s*[:=]\s*(.+)/i, /engine\s*[:=]\s*(.+)/i]],
  ];

  for (const [key, regexes] of patterns) {
    for (const regex of regexes) {
      const match = text.match(regex);
      if (match) {
        const val = match[match.length - 1]?.trim();
        if (val) {
          parsed[key] = val;
          break;
        }
      }
    }
  }

  return parsed;
}

function formatModelContext(stats: ModelStats): string {
  const parts: string[] = [];
  if (stats.software) parts.push(`Software: ${stats.software}`);
  if (stats.nodes) parts.push(`Nodes: ${stats.nodes}`);
  if (stats.links) parts.push(`Links: ${stats.links}`);
  if (stats.subcatchments) parts.push(`Subcatchments: ${stats.subcatchments}`);
  if (stats.rainGages) parts.push(`Rain Gages: ${stats.rainGages}`);
  if (stats.outfalls) parts.push(`Outfalls: ${stats.outfalls}`);
  if (stats.storage) parts.push(`Storage Units: ${stats.storage}`);
  if (stats.pumps) parts.push(`Pumps: ${stats.pumps}`);
  if (stats.lastCalibrated) parts.push(`Last Calibrated: ${stats.lastCalibrated}`);
  return parts.join(", ");
}

export function InputSection({ onSubmit, initialIdea = "" }: InputSectionProps) {
  const [idea, setIdea] = useState(initialIdea);
  const [councilMode, setCouncilMode] = useState<"standard" | "full">("standard");
  const [queryMode, setQueryMode] = useState<"standard" | "comparison">("standard");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [compareContext, setCompareContext] = useState("");
  const [showContext, setShowContext] = useState(false);
  const [showModelMode, setShowModelMode] = useState(false);
  const [modelStats, setModelStats] = useState<ModelStats>(emptyModelStats);
  const [pasteMode, setPasteMode] = useState(false);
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

  const hasModelData = Object.entries(modelStats).some(([key, val]) => key !== "rawPaste" && val);

  const handleSubmit = () => {
    let fullPrompt: string;

    if (queryMode === "comparison") {
      if (!optionA || !optionB) return;
      fullPrompt = `[COMPARISON MODE]\nOption A: ${optionA}\nOption B: ${optionB}`;
      if (compareContext.trim()) {
        fullPrompt += `\nContext: ${compareContext}`;
      }
    } else {
      if (!idea) return;
      fullPrompt = idea;
    }

    if (hasModelData) {
      const modelContext = formatModelContext(modelStats);
      fullPrompt += `\n\n[MODEL CONTEXT: ${modelContext}]`;
    }

    if (showContext && (context.industry || context.techStack || context.depth)) {
      fullPrompt += `\n\n[Context: Industry: ${context.industry}, Tech Stack: ${context.techStack || 'general'}, Analysis Depth: ${context.depth}]`;
    }
    onSubmit(fullPrompt, councilMode, queryMode);
  };

  const handlePaste = (text: string) => {
    const parsed = parseModelPaste(text);
    setModelStats(prev => ({ ...prev, ...parsed }));
    setPasteMode(false);
  };

  const clearModelData = () => {
    setModelStats(emptyModelStats);
    setPasteMode(false);
  };

  const statFields: { key: keyof ModelStats; label: string; placeholder: string }[] = [
    { key: "nodes", label: "Nodes", placeholder: "e.g. 847" },
    { key: "links", label: "Links", placeholder: "e.g. 912" },
    { key: "subcatchments", label: "Subcatchments", placeholder: "e.g. 234" },
    { key: "rainGages", label: "Rain Gages", placeholder: "e.g. 3" },
    { key: "outfalls", label: "Outfalls", placeholder: "e.g. 2" },
    { key: "storage", label: "Storage Units", placeholder: "e.g. 5" },
    { key: "pumps", label: "Pumps", placeholder: "e.g. 8" },
    { key: "lastCalibrated", label: "Last Calibrated", placeholder: "e.g. 2019" },
    { key: "software", label: "Software", placeholder: "e.g. InfoSWMM 14.7" },
  ];

  const canSubmit = queryMode === "comparison" ? (optionA && optionB) : !!idea;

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
          {queryMode === "comparison" 
            ? "Two options enter. The council decides which survives."
            : "Cast your idea into the void. Four ancient intelligences will judge it. One will perfect it."
          }
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="w-full space-y-6"
      >
        {/* Query Mode Toggle */}
        <div className="flex justify-center gap-2" data-testid="query-mode-toggle">
          <button
            onClick={() => setQueryMode("standard")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all ${
              queryMode === "standard"
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-white/10 bg-black/20 text-muted-foreground hover:border-white/20"
            }`}
            data-testid="button-mode-standard"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="font-mono">Standard Query</span>
          </button>
          <button
            onClick={() => setQueryMode("comparison")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all ${
              queryMode === "comparison"
                ? "border-orange-500/50 bg-orange-500/10 text-orange-400"
                : "border-white/10 bg-black/20 text-muted-foreground hover:border-white/20"
            }`}
            data-testid="button-mode-comparison"
          >
            <Swords className="w-4 h-4" />
            <span className="font-mono">Comparison Mode</span>
          </button>
        </div>

        {/* Standard Input */}
        <AnimatePresence mode="wait">
          {queryMode === "standard" ? (
            <motion.div
              key="standard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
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
            </motion.div>
          ) : (
            <motion.div
              key="comparison"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="border border-orange-500/20 rounded-xl bg-gradient-to-b from-orange-950/10 to-black/30 overflow-hidden" data-testid="comparison-inputs">
                <div className="px-5 py-3 border-b border-orange-500/10 flex items-center gap-2">
                  <Swords className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-mono text-orange-300 uppercase tracking-wider">Oracle Comparison Mode</span>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 text-left">
                      <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-[10px] font-bold">A</span>
                        Option A
                      </label>
                      <Textarea
                        placeholder="e.g. SWMM5 with Python scripting"
                        className="w-full min-h-[100px] bg-black/40 border-cyan-500/15 text-sm p-4 focus:border-cyan-500/40 focus:ring-cyan-500/20 resize-none font-mono placeholder:text-white/20"
                        value={optionA}
                        onChange={(e) => setOptionA(e.target.value)}
                        data-testid="input-option-a"
                      />
                    </div>
                    <div className="space-y-2 text-left">
                      <label className="text-xs font-mono text-pink-400 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-pink-900/40 border border-pink-500/30 flex items-center justify-center text-[10px] font-bold">B</span>
                        Option B
                      </label>
                      <Textarea
                        placeholder="e.g. InfoSWMM SA with built-in tools"
                        className="w-full min-h-[100px] bg-black/40 border-pink-500/15 text-sm p-4 focus:border-pink-500/40 focus:ring-pink-500/20 resize-none font-mono placeholder:text-white/20"
                        value={optionB}
                        onChange={(e) => setOptionB(e.target.value)}
                        data-testid="input-option-b"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 text-left">
                    <label className="text-xs font-mono text-muted-foreground/60 uppercase tracking-wider">Context (optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Municipal utility with 200-mile collection system, 5-year consent decree timeline"
                      className="w-full bg-black/30 border border-white/8 rounded-md px-4 py-2.5 text-xs text-white/80 font-mono focus:border-orange-500/40 focus:outline-none focus:ring-1 focus:ring-orange-500/20 placeholder:text-white/15 transition-colors"
                      value={compareContext}
                      onChange={(e) => setCompareContext(e.target.value)}
                      data-testid="input-compare-context"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Model-Aware Mode */}
        <div className="border border-purple-500/20 rounded-xl bg-gradient-to-b from-purple-950/15 to-black/30 overflow-hidden" data-testid="model-aware-section">
          <button
            onClick={() => setShowModelMode(!showModelMode)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-purple-500/5"
            data-testid="button-toggle-model-mode"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-900/40 border border-purple-500/30 flex items-center justify-center">
                <FileText className="w-4 h-4 text-purple-400" />
              </div>
              <span className="font-mono text-purple-300 uppercase tracking-wider text-xs">Model-Aware Mode</span>
              {hasModelData && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-400">
                  <Check className="w-2.5 h-2.5" /> Active
                </span>
              )}
            </div>
            <ChevronDown className={`w-4 h-4 text-purple-400/50 transition-transform ${showModelMode ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showModelMode && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 pt-2 border-t border-purple-500/10 space-y-4">
                  <p className="text-xs text-muted-foreground/60 text-left">
                    Add your model details so the Oracle gives advice calibrated to <span className="text-purple-300">your</span> infrastructure. Paste a summary or fill in manually.
                  </p>

                  {!pasteMode ? (
                    <button
                      onClick={() => setPasteMode(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-purple-500/20 bg-purple-950/10 text-xs font-mono text-purple-300/60 hover:text-purple-300 hover:border-purple-500/40 hover:bg-purple-950/20 transition-all"
                      data-testid="button-paste-model"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      Paste .inp header or model summary to auto-detect
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <Textarea
                        placeholder={"Paste your model summary here, e.g.:\nNodes: 847\nLinks: 912\nSubcatchments: 234\nRain gages: 3\nOutfalls: 2\nStorage: 5\nPumps: 8\nLast calibrated: 2019\nSoftware: InfoSWMM 14.7"}
                        className="w-full min-h-[120px] bg-black/40 border-purple-500/20 text-xs p-3 focus:border-purple-500/40 focus:ring-purple-500/20 resize-none font-mono text-purple-200/80"
                        autoFocus
                        onPaste={(e) => {
                          setTimeout(() => {
                            const target = e.target as HTMLTextAreaElement;
                            handlePaste(target.value);
                          }, 0);
                        }}
                        onBlur={(e) => {
                          if (e.target.value.trim()) {
                            handlePaste(e.target.value);
                          }
                        }}
                        data-testid="input-model-paste"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setPasteMode(false)}
                          className="text-[10px] text-muted-foreground/40 hover:text-muted-foreground px-2 py-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 sm:grid-cols-3 gap-2 text-left">
                    {statFields.map((field) => (
                      <div key={field.key} className="space-y-1">
                        <label className="text-[10px] text-muted-foreground/40 font-mono uppercase tracking-wider">{field.label}</label>
                        <input
                          type="text"
                          placeholder={field.placeholder}
                          value={modelStats[field.key]}
                          onChange={(e) => setModelStats(prev => ({ ...prev, [field.key]: e.target.value }))}
                          className="w-full bg-black/30 border border-white/8 rounded-md px-2.5 py-1.5 text-xs text-white/80 font-mono focus:border-purple-500/40 focus:outline-none focus:ring-1 focus:ring-purple-500/20 placeholder:text-white/15 transition-colors"
                          data-testid={`input-model-${field.key}`}
                        />
                      </div>
                    ))}
                  </div>

                  {hasModelData && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-purple-500/8 border border-purple-500/15"
                    >
                      <div className="flex items-center gap-2 text-xs font-mono text-purple-300/70 flex-1 min-w-0">
                        <span className="text-purple-400 text-base flex-shrink-0">{'\uD83D\uDD2E'}</span>
                        <span className="truncate">{formatModelContext(modelStats)}</span>
                      </div>
                      <button
                        onClick={clearModelData}
                        className="text-muted-foreground/30 hover:text-red-400 transition-colors ml-2 flex-shrink-0"
                        data-testid="button-clear-model"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Council Mode Toggle */}
        <div className="flex justify-center gap-2" data-testid="council-toggle">
          <button
            onClick={() => setCouncilMode("standard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all ${
              councilMode === "standard"
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-white/10 bg-black/20 text-muted-foreground hover:border-white/20"
            }`}
            data-testid="button-council-standard"
          >
            <Users className="w-4 h-4" />
            <span className="font-mono">Standard Council: 4 voices</span>
          </button>
          <button
            onClick={() => setCouncilMode("full")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all ${
              councilMode === "full"
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-white/10 bg-black/20 text-muted-foreground hover:border-white/20"
            }`}
            data-testid="button-council-full"
          >
            <Users2 className="w-4 h-4" />
            <span className="font-mono">Full Council: 6 voices</span>
          </button>
        </div>
        {councilMode === "full" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="text-xs text-muted-foreground/60 flex justify-center gap-6"
          >
            <span className="flex items-center gap-1"><span className="text-violet-400">+</span> The Regulator — compliance, permitting, EPA standards</span>
            <span className="flex items-center gap-1"><span className="text-orange-400">+</span> The Operator — maintenance, field reality, O&M costs</span>
          </motion.div>
        )}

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
          className={`w-full md:w-auto px-12 py-8 text-xl font-display tracking-widest hover:scale-105 transition-all duration-300 ${
            queryMode === "comparison"
              ? "bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-500 hover:to-red-500 shadow-[0_0_30px_rgba(249,115,22,0.3)]"
              : "bg-primary text-black hover:bg-primary/90 shadow-[0_0_30px_rgba(255,200,0,0.4)]"
          }`}
          onClick={handleSubmit}
          disabled={!canSubmit}
          data-testid="button-submit"
        >
          {queryMode === "comparison" ? (
            <>
              <Swords className="w-6 h-6 mr-3 animate-pulse" />
              {hasModelData ? "Compare for Your Model" : "Compare Options"}
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6 mr-3 animate-pulse" />
              {hasModelData ? "Get Model-Specific Advice" : "Consult the Oracle"}
            </>
          )}
        </Button>

        {hasModelData && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[11px] text-purple-300/40 font-mono"
          >
            The Oracle now knows YOUR system and will give advice calibrated to your infrastructure.
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
