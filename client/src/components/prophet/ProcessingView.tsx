import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Orb } from "./Orb";

interface ProcessingViewProps {
  stage: "reading" | "thinking" | "merging";
}

export function ProcessingView({ stage }: ProcessingViewProps) {
  const [message, setMessage] = useState("Analyzing input vectors...");

  useEffect(() => {
    const messages = [
      "Parsing historical context...",
      "Simulating future outcomes...",
      "Identifying structural weaknesses...",
      "Cross-referencing modern paradigms...",
      "Synthesizing consensus...",
    ];
    let i = 0;
    const interval = setInterval(() => {
      setMessage(messages[i % messages.length]);
      i++;
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full relative overflow-hidden">
      
      {/* Central Prophet Orb */}
      <motion.div 
        className="absolute z-10"
        animate={{ scale: stage === "merging" ? 1.5 : 1 }}
        transition={{ duration: 2 }}
      >
        <Orb color="gold" size="xl" pulsing={true} />
      </motion.div>

      {/* Orbiting AIs */}
      <div className="relative w-[600px] h-[600px] animate-[spin_10s_linear_infinite]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <Orb color="cyan" size="md" pulsing={stage !== "merging"} />
        </div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
          <Orb color="magenta" size="md" pulsing={stage !== "merging"} />
        </div>
        <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Orb color="lime" size="md" pulsing={stage !== "merging"} />
        </div>
        <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
          <Orb color="blue" size="md" pulsing={stage !== "merging"} />
        </div>
      </div>

      <motion.div 
        className="absolute bottom-20 text-center space-y-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2 className="text-2xl font-display text-primary animate-pulse">{message}</h2>
        <div className="h-1 w-64 bg-white/10 rounded-full overflow-hidden mx-auto">
            <motion.div 
                className="h-full bg-primary"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
        </div>
      </motion.div>
    </div>
  );
}
