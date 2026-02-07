import { useState } from "react";
import { InputSection } from "@/components/prophet/InputSection";
import { ProcessingView } from "@/components/prophet/ProcessingView";
import { ResultsView } from "@/components/prophet/ResultsView";
import { WelcomeScreen } from "@/components/prophet/WelcomeScreen";
import { useToast } from "@/hooks/use-toast";

export default function ProphetPage() {
  const [viewState, setViewState] = useState<"welcome" | "input" | "processing" | "results">("welcome");
  const [originalIdea, setOriginalIdea] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [consensus, setConsensus] = useState("");
  const [nanoPrompt, setNanoPrompt] = useState("");
  const [initialIdea, setInitialIdea] = useState("");
  const [queryMode, setQueryMode] = useState<"standard" | "comparison">("standard");
  const { toast } = useToast();

  const handleEnter = (idea?: string) => {
    if (idea) {
      setInitialIdea(idea);
    }
    setViewState("input");
  };

  const handleProphecy = async (idea: string, councilMode: "standard" | "full" = "standard", mode: "standard" | "comparison" = "standard") => {
    setOriginalIdea(idea);
    setQueryMode(mode);
    setViewState("processing");

    try {
      const response = await fetch("/api/prophecy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idea, councilMode, queryMode: mode }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate prophecy");
      }

      const data = await response.json();
      
      setResults(data.aiResponses);
      setConsensus(data.consensus);
      setNanoPrompt(data.nanoPrompt);
      setViewState("results");
    } catch (error) {
      console.error("Prophecy error:", error);
      toast({
        title: "Prophecy Failed",
        description: "The Oracle encountered an error. Please try again.",
        variant: "destructive",
      });
      setViewState("input");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-background to-background z-0 pointer-events-none"></div>
      <div className="relative z-10">
        {viewState === "welcome" && <WelcomeScreen onEnter={handleEnter} />}
        {viewState === "input" && <InputSection onSubmit={handleProphecy} initialIdea={initialIdea} />}
        {viewState === "processing" && <ProcessingView stage="thinking" />}
        {viewState === "results" && (
          <ResultsView 
            results={results} 
            consensus={consensus} 
            nanoPrompt={nanoPrompt}
            originalIdea={originalIdea}
            queryMode={queryMode}
            onReset={() => {
              setViewState("input");
              setOriginalIdea("");
              setResults([]);
              setConsensus("");
              setNanoPrompt("");
            }}
          />
        )}
      </div>
    </div>
  );
}
