import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Clock, AlertCircle, Lightbulb, ChevronDown, ChevronUp, CheckCircle, ClipboardList, Timer, DollarSign, Download, Scale, Wrench, History, Trash2, Shield, BookOpen, Eye, Sparkles, Star, Activity, Link, FolderOpen, Globe, CloudRain, Brain, Map, Swords, Copy, Check } from "lucide-react";

function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    const stars: { x: number; y: number; vx: number; vy: number; size: number; opacity: number; pulse: number; pulseSpeed: number }[] = [];
    const numStars = 80;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.4 + 0.1,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.02 + 0.005,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;

      for (const star of stars) {
        star.x += star.vx;
        star.y += star.vy;
        star.pulse += star.pulseSpeed;
        if (star.x < 0) star.x = w;
        if (star.x > w) star.x = 0;
        if (star.y < 0) star.y = h;
        if (star.y > h) star.y = 0;
      }

      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const lineOpacity = (1 - dist / 120) * 0.08;
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.strokeStyle = `rgba(168, 130, 255, ${lineOpacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      for (const star of stars) {
        const pulseOpacity = star.opacity + Math.sin(star.pulse) * 0.15;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 180, 255, ${pulseOpacity})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168, 130, 255, ${pulseOpacity * 0.2})`;
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}

function CrystalBall() {
  return (
    <div className="animate-float animate-crystal-pulse inline-block">
      <div className="relative w-20 h-20 mx-auto">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500/20 via-violet-600/10 to-indigo-800/20 border border-purple-400/20" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-purple-400/10 via-transparent to-indigo-500/10" />
        <div className="absolute top-3 left-4 w-3 h-2 rounded-full bg-white/10 rotate-[-30deg] blur-[1px]" />
        <div className="absolute inset-0 flex items-center justify-center text-3xl select-none" style={{ filter: "drop-shadow(0 0 12px rgba(168, 85, 247, 0.6))" }}>
          {'\uD83D\uDD2E'}
        </div>
      </div>
    </div>
  );
}

function TypewriterTagline() {
  const text = "Hindsight is 20/20.";
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <p className="text-lg text-purple-300 font-display italic h-7">
      {displayed}
      {!done && <span className="typewriter-cursor ml-0.5 inline-block w-0">&nbsp;</span>}
    </p>
  );
}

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
      confidence: "HIGH",
      preview: "The current InfoSWMM architecture uses a monolithic COM-based pipeline that couples data access, computation, and visualization into a single opaque process. This creates critical single points of failure \u2014 if the COM interface breaks during a Windows update, the entire RDII workflow halts.",
      full: "The current InfoSWMM architecture uses a monolithic COM-based pipeline that couples data access, computation, and visualization into a single opaque process. This creates critical single points of failure \u2014 if the COM interface breaks during a Windows update, the entire RDII workflow halts. A modern Python-based approach would allow decomposition into independent modules: data ingestion (pandas/geopandas), hydrologic computation (PySWMM or custom solvers), parameter optimization (scipy.optimize), and visualization (matplotlib/plotly). Each module can be versioned, tested, and deployed independently.\n\nFrom a scalability perspective, InfoSWMM's single-threaded COM architecture cannot leverage modern multi-core processors for parallel calibration runs. Python's multiprocessing library or tools like Dask could enable running 50+ RDII calibration scenarios simultaneously across available cores, reducing what currently takes days to hours. The architectural shift from monolithic to microservice-oriented also opens pathways to cloud deployment, enabling elastic compute resources during peak calibration periods.\n\nHowever, the architectural risk lies in the interface layer. InfoSWMM's RDII Analyst has deeply integrated GIS visualization that engineers rely on for spatial parameter assignment. Any replacement must provide equivalent spatial workflow capabilities or risk adoption failure.",
      sources: [
        "EPA SWMM 5.2 Release Notes (2023)",
        "PySWMM Documentation v0.7 \u2014 Open Water Analytics",
        "Rossman, L.A. \u2014 Storm Water Management Model Reference Manual, Vol I (2020)"
      ]
    },
    {
      name: "The Historian",
      icon: Clock,
      color: "blue",
      verb: "warns",
      confidence: "MEDIUM",
      preview: "The 2015 migration from FORTRAN-based SWMM4 to C-based SWMM5 took EPA 7 years and created regression issues that persisted for 3+ release cycles. The RDII module specifically saw parameter interpretation changes that silently altered calibrated results.",
      full: "The 2015 migration from FORTRAN-based SWMM4 to C-based SWMM5 took EPA 7 years and created regression issues that persisted for 3+ release cycles. The RDII module specifically saw parameter interpretation changes that silently altered calibrated results \u2014 some municipalities discovered their validated models were producing different peak flows only after construction decisions had been made.\n\nHistorically, every major water modeling platform migration has followed a predictable pattern: initial enthusiasm (year 1), discovery of edge cases (year 2), painful parallel operation (years 3-4), and eventual stabilization (year 5+). The InfoSWMM-specific RDII parameter format (RTK unit hydrographs with initial abstraction) has no direct equivalent in open-source tools, meaning migration requires not just code translation but hydrologic reinterpretation.\n\nThe cautionary tale of XP-SWMM to TUFLOW migration in Australia (2010-2016) is instructive. Despite superior technology, the migration took 6 years longer than planned because engineers had developed intuitive understanding of the old tool's quirks \u2014 knowledge that couldn't be formally transferred.",
      sources: [
        "Denver Metro Wastewater Reclamation District \u2014 Model Migration Case Study (2019)",
        "ASCE Journal of Water Resources Planning and Management, Vol 148 (2022)",
        "EPA SWMM Version History \u2014 FORTRAN to C Migration Technical Notes"
      ]
    },
    {
      name: "The Innovator",
      icon: Lightbulb,
      color: "lime",
      verb: "suggests",
      confidence: "HIGH",
      preview: "PySWMM and swmmtoolbox have matured to the point where a hybrid approach \u2014 keeping the calibrated model engine but wrapping it in Python automation \u2014 offers the best of both worlds without the risk of full migration.",
      full: "PySWMM and swmmtoolbox have matured to the point where a hybrid approach \u2014 keeping the calibrated SWMM5 engine but wrapping it in Python automation \u2014 offers the best of both worlds without the risk of full migration. Modern tools like swmmio can read/write INP files programmatically, enabling batch RDII parameter optimization without touching InfoSWMM's GUI.\n\nEmerging technologies make this the ideal moment for transition. Machine learning libraries (scikit-learn, TensorFlow) can augment traditional RTK calibration with pattern recognition from flow monitor data, potentially identifying optimal RDII parameters 10x faster than manual trial-and-error. Cloud-native tools like Apache Airflow could orchestrate automated recalibration pipelines triggered by new flow monitoring data.\n\nThe most exciting innovation opportunity is digital twin integration. A Python-wrapped SWMM model can serve as the computation engine for a real-time digital twin, receiving live sensor data and providing continuous RDII predictions. This transforms the model from a static planning tool into a dynamic operational asset \u2014 a capability that InfoSWMM's architecture fundamentally cannot support.",
      sources: [
        "PySWMM Documentation v0.7 \u2014 Open Water Analytics (2024)",
        "swmmio GitHub Repository \u2014 SWMM File I/O Library",
        "ISO 24516-3: Asset Management for Storm Drainage Networks (2017)"
      ]
    },
    {
      name: "The Skeptic",
      icon: AlertCircle,
      color: "pink",
      verb: "cautions",
      confidence: "MEDIUM",
      preview: "Your 15 years of calibration data is coupled to InfoSWMM's specific RDII parameter format. Migration isn't just code \u2014 it's re-validating every RTK unit hydrograph against observed flow data, which could take 12-18 months.",
      full: "Your 15 years of calibration data is coupled to InfoSWMM's specific RDII parameter format. Migration isn't just code \u2014 it's re-validating every RTK unit hydrograph against observed flow data, which could take 12-18 months of engineering time. At typical consulting rates of $150-200/hour, you're looking at $200K-$500K in migration validation costs alone.\n\nThe hidden cost that migration advocates consistently underestimate is institutional knowledge. Your senior engineers have spent years developing intuition about how InfoSWMM handles edge cases \u2014 extreme rainfall events, surcharged conditions, dry weather flow separation. That intuition doesn't transfer automatically to a new platform, and the 2-3 year period of reduced expertise creates operational risk.\n\nBefore committing to migration, ask: what specific problem are you solving? If it's speed, consider that InfoSWMM 14.7+ supports parallel processing. If it's automation, consider that InfoSWMM's API, while clunky, does support batch operations. If it's cost, note that Python development and maintenance requires skilled developers who command premium salaries. The grass isn't always greener.",
      sources: [
        "ASCE Infrastructure Report Card \u2014 Wastewater Systems (2021)",
        "Water Research Foundation \u2014 Technology Migration Cost Analysis (2020)",
        "Innovyze InfoSWMM SA Release Notes v14.7 (2022)"
      ]
    }
  ],
  consensus: "Hybrid migration with parallel validation over 18 months recommended. Keep InfoSWMM for production RDII analysis while building Python automation layer for batch processing, optimization, and future digital twin capabilities.",
  roadmap: "Phase 1 (Months 1-3): Build Python wrapper around existing INP files using swmmio. Validate basic read/write parity with InfoSWMM outputs.\n\nPhase 2 (Months 4-9): Implement parallel calibration engine using scipy.optimize and Dask. Run shadow comparisons against InfoSWMM baseline for 10 representative catchments.\n\nPhase 3 (Months 10-18): Validate Python results against InfoSWMM baseline with <2% deviation threshold. Train engineering team on new workflows. Deploy digital twin proof-of-concept for one priority catchment."
};

const templateCategories = [
  {
    name: "Migration Decisions",
    color: "text-cyan-400",
    border: "border-cyan-400/20",
    bg: "bg-cyan-400/5",
    templates: [
      { label: "Platform Migration", prompt: "Should we migrate from [current platform] to [target platform]?" },
      { label: "Version Upgrade Risk", prompt: "What are the risks of upgrading [software] to version [N]?" },
      { label: "Language Migration", prompt: "Should we rewrite our [language] scripts in [new language]?" }
    ]
  },
  {
    name: "Model Management",
    color: "text-blue-400",
    border: "border-blue-400/20",
    bg: "bg-blue-400/5",
    templates: [
      { label: "Legacy Validation", prompt: "How do we validate a [N]-year-old [model type] model?" },
      { label: "Recalibrate vs Rebuild", prompt: "Should we recalibrate or rebuild our [system] model?" },
      { label: "Data Quality", prompt: "How do we assess data quality in our [N]-year-old monitoring network?" }
    ]
  },
  {
    name: "Technology Evaluation",
    color: "text-lime-400",
    border: "border-lime-400/20",
    bg: "bg-lime-400/5",
    templates: [
      { label: "Production Readiness", prompt: "Is [emerging technology] ready for production use in [domain]?" },
      { label: "Real-time vs Passive", prompt: "Real-time control vs. passive design for [scenario]?" },
      { label: "AI Integration", prompt: "Should we use AI/ML to augment [traditional approach]?" }
    ]
  },
  {
    name: "Infrastructure Strategy",
    color: "text-pink-400",
    border: "border-pink-400/20",
    bg: "bg-pink-400/5",
    templates: [
      { label: "Green vs Gray", prompt: "Green infrastructure vs. gray for [scenario]?" },
      { label: "Centralized vs Distributed", prompt: "Centralized vs. distributed treatment for [system]?" },
      { label: "Automation ROI", prompt: "Is automating [manual process] worth the investment?" }
    ]
  }
];

interface HistoryEntry {
  originalIdea: string;
  consensus: string;
  timestamp: string;
  personaCount: number;
}

interface RecentProphecy {
  id: number;
  originalIdea: string;
  aiResponses: Array<{ persona: string; color: string; suggestion: string }>;
  consensus: string;
  createdAt: string;
}

interface JourneySession {
  session: number;
  id: number;
  date: string;
  topic: string;
  isComparison: boolean;
  consensusPreview: string;
  roadmapPreview: string;
  personaCount: number;
  keyRecommendations: string[];
}

interface JourneyData {
  totalSessions: number;
  sessions: JourneySession[];
  strategicRoadmap: Array<{
    session: number;
    topic: string;
    date: string;
    roadmap: string;
  }>;
}

const confidenceColors: Record<string, { bg: string; text: string; border: string }> = {
  HIGH: { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30" },
  MEDIUM: { bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/30" },
  LOW: { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/30" },
};

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const [expandedPersona, setExpandedPersona] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSamplePreview, setShowSamplePreview] = useState(false);
  const [totalQueries, setTotalQueries] = useState<number>(0);
  const [journeyData, setJourneyData] = useState<JourneyData | null>(null);
  const [showJourney, setShowJourney] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [expandedSession, setExpandedSession] = useState<number | null>(null);
  const [roadmapCopied, setRoadmapCopied] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("prophet_history") || "[]");
      setHistory(stored);
    } catch (e) {}

    fetch("/api/stats")
      .then(r => r.json())
      .then(data => {
        if (data?.totalQueries) setTotalQueries(data.totalQueries);
      })
      .catch(() => {});

    fetch("/api/journey")
      .then(r => r.json())
      .then(data => {
        if (data?.sessions) setJourneyData(data);
      })
      .catch(() => {});
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("prophet_history");
    setHistory([]);
  };

  const removeHistoryItem = (idx: number) => {
    const updated = history.filter((_, i) => i !== idx);
    localStorage.setItem("prophet_history", JSON.stringify(updated));
    setHistory(updated);
  };

  const personaCardStyles: Record<string, string> = {
    cyan: "border-slate-400/40 bg-gradient-to-br from-slate-800/60 to-slate-900/40",
    blue: "border-amber-600/40 bg-gradient-to-br from-amber-950/30 to-stone-900/40",
    lime: "border-emerald-400/40 bg-gradient-to-br from-emerald-950/30 to-black/40",
    pink: "border-red-500/40 bg-gradient-to-br from-red-950/30 to-black/40"
  };

  const personaTextStyles: Record<string, string> = {
    cyan: "text-slate-300",
    blue: "text-amber-200/80",
    lime: "text-emerald-300/90",
    pink: "text-red-300/90"
  };

  const personaNameColors: Record<string, string> = {
    cyan: "text-slate-200",
    blue: "text-amber-300",
    lime: "text-emerald-300",
    pink: "text-red-400"
  };

  const personaIconColors: Record<string, string> = {
    cyan: "text-slate-300",
    blue: "text-amber-400",
    lime: "text-emerald-400",
    pink: "text-red-400"
  };

  const personaAccentColors: Record<string, string> = {
    cyan: "text-slate-400",
    blue: "text-amber-400",
    lime: "text-emerald-400",
    pink: "text-red-400"
  };

  const timeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 sm:px-6 lg:px-8 py-16 relative">
      <ConstellationBackground />
      <div className="max-w-4xl w-full space-y-12 relative" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="text-center space-y-6">
          <CrystalBall />
          <div className="space-y-3">
            <h1 className="text-5xl sm:text-6xl font-display font-bold tracking-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent" style={{ textShadow: "0 0 40px rgba(168, 85, 247, 0.3)" }}>
                Hindsight Prophet
              </span>
            </h1>
            <p className="text-xl text-muted-foreground font-mono">
              AI-Powered Oracle for Legacy Stormwater Models
            </p>
            <TypewriterTagline />
          </div>
        </div>

        {/* Oracle Journey - Strategic Advisory History */}
        {journeyData && journeyData.totalSessions > 0 && (
          <div className="space-y-4" data-testid="journey-section">
            <div className="border border-indigo-500/25 rounded-xl bg-gradient-to-b from-indigo-950/20 to-black/30 overflow-hidden" data-testid="journey-panel">
              <button
                onClick={() => setShowJourney(!showJourney)}
                className="w-full px-5 py-4 flex items-center gap-3 hover:bg-indigo-500/[0.03] transition-colors"
                data-testid="button-toggle-journey"
              >
                <div className="w-9 h-9 rounded-lg bg-indigo-900/50 border border-indigo-500/30 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="flex-1 text-left">
                  <span className="text-sm font-mono text-indigo-300 uppercase tracking-wider">Your Oracle Journey</span>
                  <p className="text-[11px] text-muted-foreground/50 mt-0.5">
                    {journeyData.totalSessions} session{journeyData.totalSessions !== 1 ? "s" : ""} &middot; The Oracle remembers your path
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-indigo-400/50 transition-transform ${showJourney ? 'rotate-180' : ''}`} />
              </button>

              {showJourney && (
                <div className="border-t border-indigo-500/10">
                  <div className="px-5 py-3 bg-indigo-950/10 border-b border-indigo-500/5">
                    <p className="text-[11px] text-indigo-300/50 italic">Each session builds on the last. Your Implementation Roadmaps accumulate into a strategic plan.</p>
                  </div>

                  <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                    {journeyData.sessions.map((session) => {
                      const isExpanded = expandedSession === session.id;
                      const dateStr = new Date(session.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                      return (
                        <div key={session.id} className="hover:bg-white/[0.015] transition-colors">
                          <button
                            onClick={() => setExpandedSession(isExpanded ? null : session.id)}
                            className="w-full px-5 py-3.5 flex items-start gap-3.5 text-left"
                            data-testid={`button-session-${session.session}`}
                          >
                            <div className="flex flex-col items-center gap-1 min-w-[2.5rem] pt-0.5">
                              <span className="w-7 h-7 rounded-full bg-indigo-900/50 border border-indigo-500/30 flex items-center justify-center text-[11px] font-mono font-bold text-indigo-300">
                                {session.session}
                              </span>
                              {session.session < journeyData!.totalSessions && (
                                <div className="w-px h-3 bg-indigo-500/15" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs text-muted-foreground/40 font-mono">{dateStr}</span>
                                {session.isComparison && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/10 border border-orange-500/20 text-[9px] font-mono text-orange-400 uppercase">
                                    <Swords className="w-2.5 h-2.5" /> vs
                                  </span>
                                )}
                                <span className="text-[10px] text-indigo-400/40 font-mono">{session.personaCount} voices</span>
                              </div>
                              <p className="text-sm text-foreground/80 mt-1 leading-relaxed line-clamp-2">{session.topic}</p>
                              {isExpanded && (
                                <div className="mt-3 space-y-3">
                                  {session.consensusPreview && (
                                    <div className="pl-3 border-l-2 border-indigo-500/20">
                                      <p className="text-[10px] font-mono text-indigo-400/50 uppercase tracking-wider mb-1">Consensus</p>
                                      <p className="text-xs text-muted-foreground/60 leading-relaxed">{session.consensusPreview}...</p>
                                    </div>
                                  )}
                                  {session.keyRecommendations.length > 0 && (
                                    <div className="pl-3 border-l-2 border-purple-500/20">
                                      <p className="text-[10px] font-mono text-purple-400/50 uppercase tracking-wider mb-1">Key Points</p>
                                      <ul className="space-y-1">
                                        {session.keyRecommendations.map((rec, i) => (
                                          <li key={i} className="text-[11px] text-muted-foreground/50 flex items-start gap-1.5">
                                            <span className="text-purple-400/30 mt-0.5 flex-shrink-0">-</span>
                                            <span>{rec}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  <button
                                    onClick={(e) => { e.stopPropagation(); onEnter(session.topic); }}
                                    className="text-[11px] font-mono text-indigo-400/70 hover:text-indigo-300 flex items-center gap-1.5 transition-colors"
                                    data-testid={`button-follow-up-${session.session}`}
                                  >
                                    <ArrowRight className="w-3 h-3" /> Ask a follow-up question
                                  </button>
                                </div>
                              )}
                            </div>
                            <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground/20 transition-transform mt-1 flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* View My Roadmap Button */}
            <button
              onClick={() => setShowRoadmap(!showRoadmap)}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl border border-primary/25 bg-gradient-to-r from-primary/5 to-orange-500/5 hover:from-primary/10 hover:to-orange-500/10 text-sm font-mono text-primary/80 hover:text-primary transition-all"
              data-testid="button-view-roadmap"
            >
              <Map className="w-4 h-4" />
              <span className="uppercase tracking-wider">View My Strategic Roadmap</span>
              <span className="text-[10px] text-primary/40 ml-1">({journeyData.totalSessions} sessions)</span>
            </button>

            {/* Strategic Roadmap Panel */}
            {showRoadmap && journeyData.strategicRoadmap.length > 0 && (
              <div className="border border-primary/20 rounded-xl bg-gradient-to-b from-primary/5 to-black/30 overflow-hidden" data-testid="strategic-roadmap-panel">
                <div className="px-5 py-4 border-b border-primary/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    <span className="text-sm font-display text-primary uppercase tracking-widest">Strategic Roadmap</span>
                  </div>
                  <button
                    onClick={() => {
                      const fullRoadmap = journeyData.strategicRoadmap.map(r => 
                        `SESSION ${r.session} (${new Date(r.date).toLocaleDateString()}): ${r.topic}\n${"─".repeat(40)}\n${r.roadmap}`
                      ).join("\n\n" + "═".repeat(50) + "\n\n");
                      navigator.clipboard.writeText(fullRoadmap);
                      setRoadmapCopied(true);
                      setTimeout(() => setRoadmapCopied(false), 2000);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 text-[10px] font-mono text-primary/60 hover:text-primary hover:bg-primary/5 transition-all"
                    data-testid="button-copy-strategic-roadmap"
                  >
                    {roadmapCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {roadmapCopied ? "Copied!" : "Copy All"}
                  </button>
                </div>
                <div className="px-5 py-3 bg-primary/[0.02] border-b border-primary/5">
                  <p className="text-[11px] text-muted-foreground/50 italic">Your accumulated implementation roadmaps across all Oracle sessions, forming a strategic plan.</p>
                </div>
                <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
                  {journeyData.strategicRoadmap.map((entry) => {
                    const dateStr = new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                    return (
                      <div key={entry.session} className="px-5 py-4 hover:bg-white/[0.01] transition-colors">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-mono font-bold text-primary/70">
                            {entry.session}
                          </span>
                          <span className="text-xs font-mono text-muted-foreground/40">{dateStr}</span>
                          <span className="text-xs text-foreground/60 font-medium truncate">{entry.topic}</span>
                        </div>
                        <div className="pl-9">
                          <p className="text-xs text-muted-foreground/60 leading-relaxed whitespace-pre-wrap">{entry.roadmap}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Past Queries History */}
        {history.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-sm font-mono text-primary/70 hover:text-primary transition-colors w-full justify-center"
              data-testid="button-toggle-history"
            >
              <History className="w-4 h-4" />
              <span className="uppercase tracking-wider">Past Queries ({history.length})</span>
              {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showHistory && (
              <div className="border border-white/10 rounded-xl bg-black/30 overflow-hidden" data-testid="history-panel">
                <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
                  <span className="text-xs text-muted-foreground/50 font-mono uppercase">Recent Analyses</span>
                  <button
                    onClick={clearHistory}
                    className="text-xs text-red-400/50 hover:text-red-400 flex items-center gap-1 transition-colors"
                    data-testid="button-clear-history"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear All
                  </button>
                </div>
                <div className="divide-y divide-white/5 max-h-[300px] overflow-y-auto">
                  {history.map((entry, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-3 hover:bg-white/5 transition-colors group flex items-start gap-3"
                    >
                      <button
                        onClick={() => onEnter(entry.originalIdea)}
                        className="flex-1 text-left min-w-0"
                        data-testid={`button-history-${idx}`}
                      >
                        <p className="text-sm text-foreground/80 truncate">{entry.originalIdea}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] text-muted-foreground/40 font-mono">
                            {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-[10px] text-primary/40 font-mono">{entry.personaCount} voices</span>
                        </div>
                      </button>
                      <button
                        onClick={() => removeHistoryItem(idx)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground/30 hover:text-red-400 transition-all p-1"
                        data-testid={`button-remove-history-${idx}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Description */}
        <div className="space-y-6 text-center sm:text-left">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">How It Works</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Submit any idea, system design, or concept—from stormwater models to engineering innovations. 
              The Hindsight Prophet assembles a council of four distinct AI perspectives to analyze your idea from multiple angles.
            </p>
          </div>

          {/* The Four Perspectives - Full Proof Point Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-8">
            {/* The Architect */}
            <div className="border border-slate-400/30 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/40 overflow-hidden" data-testid="card-persona-architect">
              <div className="px-5 pt-5 pb-3 border-b border-slate-400/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-700/50 border border-slate-500/30 flex items-center justify-center animate-icon-breathe" style={{ animationDelay: "0s" }}>
                    <Zap className="w-5 h-5 text-slate-300" />
                  </div>
                  <h3 className="text-slate-200 font-bold tracking-wide font-mono text-base uppercase">The Architect</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">
                  Analyzes: System architecture, API boundaries, database schemas, scalability bottlenecks, module decomposition
                </p>
              </div>
              <div className="px-5 py-3 space-y-2.5">
                <p className="text-[11px] text-slate-300/70 italic">
                  Perspective: "Can this system handle 10x growth without a rewrite?"
                </p>
                <div className="border-l-2 border-slate-500/40 pl-3">
                  <p className="text-[11px] text-slate-400/60 leading-relaxed">
                    "Your monolithic model processing pipeline should be decomposed into microservices for parallel watershed computation. The COM-based architecture creates a single point of failure that blocks all downstream analysis..."
                  </p>
                </div>
              </div>
            </div>

            {/* The Historian */}
            <div className="border border-amber-600/30 rounded-xl bg-gradient-to-br from-amber-950/30 to-stone-900/40 overflow-hidden" data-testid="card-persona-historian">
              <div className="px-5 pt-5 pb-3 border-b border-amber-600/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-900/40 border border-amber-700/30 flex items-center justify-center animate-icon-breathe" style={{ animationDelay: "0.75s" }}>
                    <Clock className="w-5 h-5 text-amber-400" />
                  </div>
                  <h3 className="text-amber-300 font-bold font-display text-base italic">The Historian</h3>
                </div>
                <p className="text-xs text-amber-200/50 leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>
                  Analyzes: Industry precedents, failed migrations, regulatory changes, technology obsolescence patterns
                </p>
              </div>
              <div className="px-5 py-3 space-y-2.5">
                <p className="text-[11px] text-amber-200/60 italic" style={{ fontFamily: 'Georgia, serif' }}>
                  Perspective: "Has this been tried before? What happened?"
                </p>
                <div className="border-l-2 border-amber-700/40 pl-3">
                  <p className="text-[11px] text-amber-200/40 leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>
                    "The 2019 Portland SWMM migration lost 3 years of calibration data because parameter formats weren't backward-compatible. The XP-SWMM to TUFLOW transition in Australia took 6 years longer than planned..."
                  </p>
                </div>
              </div>
            </div>

            {/* The Innovator */}
            <div className="border border-emerald-400/30 rounded-xl bg-gradient-to-br from-emerald-950/30 to-black/40 overflow-hidden" data-testid="card-persona-innovator">
              <div className="px-5 pt-5 pb-3 border-b border-emerald-400/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-900/40 border border-emerald-500/30 flex items-center justify-center animate-icon-breathe" style={{ animationDelay: "1.5s" }}>
                    <Lightbulb className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-emerald-300 font-bold font-mono text-base">The Innovator</h3>
                </div>
                <p className="text-xs text-emerald-300/50 leading-relaxed font-mono">
                  Analyzes: Emerging technologies, automation opportunities, digital twin potential, cloud-native architectures
                </p>
              </div>
              <div className="px-5 py-3 space-y-2.5">
                <p className="text-[11px] text-emerald-300/60 italic font-mono">
                  Perspective: "What becomes possible with modern tools?"
                </p>
                <div className="border-l-2 border-emerald-500/40 pl-3">
                  <p className="text-[11px] text-emerald-300/40 leading-relaxed font-mono">
                    "PySWMM can wrap your existing engine in Python automation \u2014 enabling ML-augmented calibration that identifies optimal RDII parameters 10x faster than manual trial-and-error. Digital twin integration transforms static models into live operational assets..."
                  </p>
                </div>
              </div>
            </div>

            {/* The Skeptic */}
            <div className="border border-red-500/30 rounded-xl bg-gradient-to-br from-red-950/30 to-black/40 overflow-hidden" data-testid="card-persona-skeptic">
              <div className="px-5 pt-5 pb-3 border-b border-red-500/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-red-900/40 border border-red-600/30 flex items-center justify-center animate-icon-breathe" style={{ animationDelay: "2.25s" }}>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <h3 className="text-red-400 font-extrabold text-base uppercase tracking-wide">The Skeptic</h3>
                </div>
                <p className="text-xs text-red-300/50 leading-relaxed font-semibold">
                  Analyzes: Hidden costs, unstated assumptions, institutional knowledge loss, migration risk, ROI reality checks
                </p>
              </div>
              <div className="px-5 py-3 space-y-2.5">
                <p className="text-[11px] text-red-300/60 italic font-semibold">
                  Perspective: "What's the real cost nobody's talking about?"
                </p>
                <div className="border-l-2 border-red-600/40 pl-3">
                  <p className="text-[11px] text-red-300/40 leading-relaxed">
                    "Your 15 years of calibration data is coupled to a proprietary parameter format. Re-validating every RTK unit hydrograph against observed flow data could take 12-18 months at $150-200/hour \u2014 that's $200K-$500K in validation costs alone..."
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Works With Your Toolkit */}
          <div className="space-y-5 py-6" data-testid="toolkit-section">
            <div className="flex items-center gap-3">
              <Link className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-semibold">Works With Your Toolkit</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              The Oracle is the strategic brain that connects every tool in your portfolio to every decision.
            </p>
            <div className="border border-purple-500/20 rounded-xl bg-gradient-to-b from-purple-950/15 to-black/30 divide-y divide-purple-500/10 overflow-hidden">
              <div className="px-5 py-4 flex items-start gap-4 hover:bg-purple-500/[0.03] transition-colors">
                <div className="w-9 h-9 rounded-lg bg-blue-900/40 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FolderOpen className="w-5 h-5 text-blue-400" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-blue-300">Have a legacy model?</p>
                  <div className="space-y-1 text-xs text-muted-foreground/70">
                    <p className="flex items-center gap-2"><span className="text-blue-400/60 font-mono">{'\u2192'}</span> Read it first with <span className="text-blue-300 font-semibold">Model Explorer</span></p>
                    <p className="flex items-center gap-2"><span className="text-purple-400/60 font-mono">{'\u2192'}</span> Then ask the Oracle about migration strategy</p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 flex items-start gap-4 hover:bg-purple-500/[0.03] transition-colors">
                <div className="w-9 h-9 rounded-lg bg-emerald-900/40 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Globe className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-emerald-300">Need a new network design?</p>
                  <div className="space-y-1 text-xs text-muted-foreground/70">
                    <p className="flex items-center gap-2"><span className="text-emerald-400/60 font-mono">{'\u2192'}</span> Generate with <span className="text-emerald-300 font-semibold">Topo Network Wizard</span></p>
                    <p className="flex items-center gap-2"><span className="text-purple-400/60 font-mono">{'\u2192'}</span> Ask the Oracle which topology fits best</p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 flex items-start gap-4 hover:bg-purple-500/[0.03] transition-colors">
                <div className="w-9 h-9 rounded-lg bg-amber-900/40 border border-amber-600/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-amber-300">Ready to simulate?</p>
                  <div className="space-y-1 text-xs text-muted-foreground/70">
                    <p className="flex items-center gap-2"><span className="text-amber-400/60 font-mono">{'\u2192'}</span> Run in <span className="text-amber-300 font-semibold">SWMM5 Web Engine</span></p>
                    <p className="flex items-center gap-2"><span className="text-purple-400/60 font-mono">{'\u2192'}</span> Ask the Oracle to interpret results</p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 flex items-start gap-4 hover:bg-purple-500/[0.03] transition-colors">
                <div className="w-9 h-9 rounded-lg bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CloudRain className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-cyan-300">Want to understand the water cycle?</p>
                  <div className="space-y-1 text-xs text-muted-foreground/70">
                    <p className="flex items-center gap-2"><span className="text-cyan-400/60 font-mono">{'\u2192'}</span> Explore with <span className="text-cyan-300 font-semibold">SingingPoreRain</span></p>
                    <p className="flex items-center gap-2"><span className="text-purple-400/60 font-mono">{'\u2192'}</span> Ask the Oracle about climate impacts</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Oracle Performance Stats */}
          <div className="space-y-5 py-6" data-testid="performance-section">
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-cyan-400" />
              <h2 className="text-2xl font-semibold">Oracle Performance</h2>
            </div>
            <div className="border border-cyan-500/20 rounded-xl bg-gradient-to-b from-cyan-950/15 to-black/30 overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-cyan-500/10">
                <div className="px-5 py-5 text-center">
                  <p className="text-2xl font-bold font-mono text-cyan-300" data-testid="stat-response-time">~11s</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Avg Response Time</p>
                </div>
                <div className="px-5 py-5 text-center">
                  <p className="text-2xl font-bold font-mono text-purple-300" data-testid="stat-perspectives">4-6</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Perspectives / Query</p>
                </div>
                <div className="px-5 py-5 text-center">
                  <p className="text-2xl font-bold font-mono text-amber-300" data-testid="stat-word-count">~2,400</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Words per Analysis</p>
                </div>
                <div className="px-5 py-5 text-center border-t border-cyan-500/10">
                  <p className="text-2xl font-bold font-mono text-emerald-300" data-testid="stat-roadmap-steps">6-8</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Steps per Roadmap</p>
                </div>
                <div className="px-5 py-5 text-center border-t border-cyan-500/10">
                  <p className="text-2xl font-bold font-mono text-white" data-testid="stat-total-queries">{totalQueries.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Queries Processed</p>
                  <p className="text-[8px] text-cyan-400/30 font-mono mt-0.5">LIVE</p>
                </div>
                <div className="px-5 py-5 text-center border-t border-cyan-500/10">
                  <p className="text-lg font-bold font-mono text-pink-300 leading-tight" data-testid="stat-domains">6</p>
                  <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-wider mt-1">Domains Covered</p>
                </div>
              </div>
              <div className="border-t border-cyan-500/10 px-5 py-3 bg-cyan-950/10">
                <p className="text-[10px] text-muted-foreground/40 font-mono text-center tracking-wide">
                  SWMM &middot; InfoSWMM &middot; InfoSewer &middot; ICM &middot; Climate Modeling &middot; Infrastructure Aging
                </p>
              </div>
            </div>
          </div>

          {/* Template Categories */}
          <div className="space-y-4 py-4">
            <h2 className="text-2xl font-semibold">Choose a Template</h2>
            <p className="text-sm text-muted-foreground">Pick a category and customize the prompt, or write your own:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {templateCategories.map((category) => (
                <div key={category.name} className={`border ${category.border} rounded-lg ${category.bg} overflow-hidden`}>
                  <button
                    onClick={() => setExpandedCategory(expandedCategory === category.name ? null : category.name)}
                    className={`w-full text-left p-3 flex items-center justify-between ${category.color} hover:opacity-90`}
                    data-testid={`button-category-${category.name.toLowerCase().replace(/\s/g, '-')}`}
                  >
                    <span className="font-bold text-sm">{category.name}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedCategory === category.name ? 'rotate-180' : ''}`} />
                  </button>
                  {expandedCategory === category.name && (
                    <div className="border-t border-white/5 p-2 space-y-1">
                      {category.templates.map((template, idx) => (
                        <button
                          key={idx}
                          onClick={() => onEnter(template.prompt)}
                          className="w-full text-left p-2 rounded text-xs text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
                          data-testid={`button-template-${category.name.toLowerCase().replace(/\s/g, '-')}-${idx}`}
                        >
                          <span className="font-mono text-primary/50 mr-1">{'\u2192'}</span>
                          <span className="font-semibold text-white/60 mr-1">{template.label}:</span>
                          {template.prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Sample Analysis Showcase with Confidence + Sources + Preview/Live */}
          <div className="space-y-4 py-6">
            <div className="flex items-center gap-3">
              <ClipboardList className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Sample Analysis</h2>
            </div>
            <div className="border border-primary/30 rounded-xl bg-gradient-to-b from-primary/5 to-black/40 overflow-hidden">
              <div className="p-5 border-b border-primary/20 bg-primary/5">
                <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mb-2">Question Analyzed</p>
                <p className="text-base text-foreground/90 italic">"{sampleAnalysis.question}"</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => setShowSamplePreview(!showSamplePreview)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                      showSamplePreview
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-white/10 bg-black/20 text-muted-foreground hover:border-white/20 hover:text-white"
                    }`}
                    data-testid="button-preview-response"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {showSamplePreview ? "Hide Preview" : "Preview Response"}
                  </button>
                  <button
                    onClick={() => onEnter(sampleAnalysis.question)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 text-xs font-mono transition-all"
                    data-testid="button-ask-live"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Ask Oracle Live
                  </button>
                </div>
              </div>

              {showSamplePreview && (
                <>
                  <div className="divide-y divide-white/5">
                    {sampleAnalysis.personas.map((persona) => {
                      const Icon = persona.icon;
                      const isExpanded = expandedPersona === persona.name;
                      const sourcesExpanded = expandedSources === persona.name;
                      const confStyle = confidenceColors[persona.confidence] || confidenceColors.MEDIUM;

                      return (
                        <div key={persona.name} className={`p-4 ${personaCardStyles[persona.color]} transition-colors`}>
                          <div className="flex items-start gap-3">
                            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${personaIconColors[persona.color]}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <p className={`text-sm font-bold ${personaNameColors[persona.color]}`}>
                                  {persona.name} <span className="font-normal text-muted-foreground">{persona.verb}:</span>
                                </p>
                                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider border ${confStyle.bg} ${confStyle.text} ${confStyle.border}`}>
                                  <Shield className="w-2.5 h-2.5" />
                                  {persona.confidence}
                                </span>
                              </div>
                              <p className={`text-sm leading-relaxed whitespace-pre-wrap ${personaTextStyles[persona.color]}`}>
                                "{isExpanded ? persona.full : persona.preview}"
                              </p>
                              <div className="flex items-center gap-3 mt-2">
                                <button
                                  onClick={() => setExpandedPersona(isExpanded ? null : persona.name)}
                                  className={`text-xs font-mono hover:underline flex items-center gap-1 ${personaAccentColors[persona.color]}`}
                                  data-testid={`button-expand-${persona.name.toLowerCase().replace(/\s/g, '-')}`}
                                >
                                  {isExpanded ? (
                                    <><ChevronUp className="w-3 h-3" /> Collapse</>
                                  ) : (
                                    <><ChevronDown className="w-3 h-3" /> Read full analysis</>
                                  )}
                                </button>
                                {persona.sources.length > 0 && (
                                  <button
                                    onClick={() => setExpandedSources(sourcesExpanded ? null : persona.name)}
                                    className="text-xs font-mono text-muted-foreground/50 hover:text-muted-foreground flex items-center gap-1 transition-colors"
                                    data-testid={`button-sample-sources-${persona.name.toLowerCase().replace(/\s/g, '-')}`}
                                  >
                                    <BookOpen className="w-3 h-3" />
                                    {persona.sources.length} Sources
                                  </button>
                                )}
                              </div>
                              {sourcesExpanded && (
                                <ul className="mt-2 space-y-1 pl-1">
                                  {persona.sources.map((source, sIdx) => (
                                    <li key={sIdx} className="text-[11px] text-muted-foreground/40 flex items-start gap-1.5">
                                      <span className="text-primary/30 mt-px flex-shrink-0">-</span>
                                      <span>{source}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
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
                        <p className="text-sm font-bold text-primary mb-1">Implementation Roadmap:</p>
                        <p className="text-xs text-muted-foreground font-mono whitespace-pre-wrap">{sampleAnalysis.roadmap}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {!showSamplePreview && (
                <div className="p-4 text-center text-xs text-muted-foreground/40 font-mono">
                  Click "Preview Response" to see the full sample output with confidence levels and sources
                </div>
              )}
            </div>
          </div>

          {/* What You'll Receive + Output Diagram */}
          <div className="space-y-6 pt-4">
            <h2 className="text-2xl font-semibold">What You'll Receive</h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">1</span>
                <span><strong>Individual Analyses</strong> — Each oracle provides detailed perspectives with confidence levels and source citations</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-400 font-bold">2</span>
                <span><strong>Unified Consensus</strong> — Synthesized analysis of all viewpoints with strengths, risks, and opportunities</span>
              </li>
              <li className="flex gap-3">
                <span className="text-lime-400 font-bold">3</span>
                <span><strong>Implementation Roadmap</strong> — Detailed action plan with tactics, resources, timelines & success criteria</span>
              </li>
            </ul>

            {/* Output Structure Diagram */}
            <div className="border border-white/10 rounded-xl bg-black/30 p-6 font-mono text-xs" data-testid="output-diagram">
              <p className="text-muted-foreground text-center mb-4 uppercase tracking-wider text-[10px]">Preview of Oracle Response</p>
              <div className="space-y-3 max-w-sm mx-auto">
                <div className="text-center text-primary/60 text-[10px] uppercase">Your Question</div>
                <div className="flex justify-center"><div className="w-px h-4 bg-primary/30"></div></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="border border-slate-400/30 rounded p-2 text-center bg-slate-800/30">
                    <Zap className="w-3 h-3 mx-auto mb-1 text-slate-300" />
                    <span className="text-slate-300 text-[10px]">Architect</span>
                  </div>
                  <div className="border border-amber-600/30 rounded p-2 text-center bg-amber-950/20">
                    <Clock className="w-3 h-3 mx-auto mb-1 text-amber-400" />
                    <span className="text-amber-300 text-[10px]">Historian</span>
                  </div>
                  <div className="border border-emerald-400/30 rounded p-2 text-center bg-emerald-950/20">
                    <Lightbulb className="w-3 h-3 mx-auto mb-1 text-emerald-400" />
                    <span className="text-emerald-300 text-[10px]">Innovator</span>
                  </div>
                  <div className="border border-red-500/30 rounded p-2 text-center bg-red-950/20">
                    <AlertCircle className="w-3 h-3 mx-auto mb-1 text-red-400" />
                    <span className="text-red-300 text-[10px]">Skeptic</span>
                  </div>
                </div>
                <div className="flex justify-center"><div className="w-px h-4 bg-primary/30"></div></div>
                <div className="border border-primary/30 rounded p-2 text-center bg-primary/5">
                  <span className="text-primary text-[10px]">Unified Consensus</span>
                </div>
                <div className="flex justify-center"><div className="w-px h-4 bg-primary/30"></div></div>
                <div className="border border-primary/30 rounded p-2 text-center bg-primary/10">
                  <span className="text-primary text-[10px]">Implementation Roadmap</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex flex-col items-center pt-12 space-y-6">
          <div className="animate-oracle-glow rounded-xl">
            <Button
              onClick={() => onEnter()}
              size="lg"
              className="gap-3 bg-gradient-to-r from-purple-600 via-violet-600 to-pink-600 hover:from-purple-500 hover:via-violet-500 hover:to-pink-500 text-lg px-8 py-6 font-display tracking-wide border border-purple-400/30 transition-all duration-300 hover:scale-105"
              data-testid="button-enter-oracle"
            >
              <span className="text-xl">{'\uD83D\uDD2E'}</span> Enter the Oracle <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground/60">
            <span className="flex items-center gap-1"><Timer className="w-3 h-3" /> ~60 second response</span>
            <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> Free — no account required</span>
            <span className="flex items-center gap-1"><Download className="w-3 h-3" /> Results can be copied or shared</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground/60 pt-8">
          <p className="opacity-40">Powered by Gemini 2.5 Pro via OpenRouter</p>
        </div>
      </div>
    </div>
  );
}
