import { useState } from "react";
import { InputSection } from "@/components/prophet/InputSection";
import { ProcessingView } from "@/components/prophet/ProcessingView";
import { ResultsView } from "@/components/prophet/ResultsView";

export default function ProphetPage() {
  const [viewState, setViewState] = useState<"input" | "processing" | "results">("input");
  const [originalIdea, setOriginalIdea] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [consensus, setConsensus] = useState("");
  const [nanoPrompt, setNanoPrompt] = useState("");

  const handleProphecy = (idea: string) => {
    setOriginalIdea(idea);
    setViewState("processing");

    // Simulate AI Processing time
    setTimeout(() => {
      generateProphecy(idea);
      setViewState("results");
    }, 6000); // 6 seconds of pure suspense
  };

  const generateProphecy = (idea: string) => {
    // In a real app, this would call an API. Here we use "Hindsight Logic" templates.
    
    const keywords = idea.split(" ").filter(w => w.length > 4).slice(0, 3).join(", ");
    
    const aiResults = [
      {
        persona: "The Architect",
        color: "cyan",
        suggestion: `Analyzed "${keywords || 'system'}" for structural integrity. The original proposal lacks modular scalability. Recommended implementing a decentralized node architecture to prevent cascading failures observed in legacy stormwater models. By decoupling the control plane from the data plane, we ensure high availability.`
      },
      {
        persona: "The Historian",
        color: "blue",
        suggestion: `Referencing the Great Infrastructure Collapse of 2024 and early stormwater management protocols. Your idea repeats the "monolithic fallacy." Historical data suggests that rigid systems fail under unpredictable load. We must adopt an adaptive, fluid topology that mimics organic river delta formation rather than rigid canalization.`
      },
      {
        persona: "The Innovator",
        color: "lime",
        suggestion: `The tech stack is outdated. We should leverage agentic swarms and real-time inference at the edge. Instead of static models, imagine a self-healing neural grid that predicts flow rates before they happen. Integrate quantum-resistant encryption for the sensor array immediately.`
      },
      {
        persona: "The Skeptic",
        color: "magenta",
        suggestion: `Cost-benefit analysis indicates a 400% overrun with the current approach. The maintenance burden of "${keywords || 'this idea'}" is unsustainable. We need to simplify. Remove the redundant layers and focus on a passive-first design that functions even during total power loss.`
      }
    ];

    const consensusText = `The Council has merged the timelines. The optimal path forward is a Hybrid Adaptive Grid. By combining the Architect's decentralized nodes with the Historian's organic fluid topology, we create a system that bends but does not break. The Innovator's edge-inference will be deployed only at critical junctions to manage cost (appeasing the Skeptic). The result is a living infrastructure that learns from every storm event, becoming stronger with chaos rather than fragile to it.`;

    const prompt = `Create a Hybrid Adaptive Grid system for "${idea}" that utilizes decentralized nodes within a fluid topology. Focus on self-healing infrastructure that learns from stress events (antifragile). Prioritize passive fail-safes over active control. Style: Solarpunk utilitarian.`;

    setResults(aiResults);
    setConsensus(consensusText);
    setNanoPrompt(prompt);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-background to-background z-0 pointer-events-none"></div>
      <div className="relative z-10">
        {viewState === "input" && <InputSection onSubmit={handleProphecy} />}
        {viewState === "processing" && <ProcessingView stage="thinking" />}
        {viewState === "results" && (
          <ResultsView 
            results={results} 
            consensus={consensus} 
            nanoPrompt={nanoPrompt}
            originalIdea={originalIdea}
            onReset={() => setViewState("input")}
          />
        )}
      </div>
    </div>
  );
}
