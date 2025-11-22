import { useState } from "react";
import { motion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface InputSectionProps {
  onSubmit: (idea: string) => void;
}

export function InputSection({ onSubmit }: InputSectionProps) {
  const [idea, setIdea] = useState("");

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-3xl mx-auto px-6 space-y-12 text-center">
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
        
        <Button 
          size="lg"
          className="w-full md:w-auto px-12 py-8 text-xl font-display tracking-widest bg-primary text-black hover:bg-primary/90 hover:scale-105 transition-all duration-300 shadow-[0_0_30px_rgba(255,200,0,0.4)]"
          onClick={() => idea && onSubmit(idea)}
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
