import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface OrbProps {
  color: "cyan" | "magenta" | "lime" | "blue" | "gold";
  size?: "sm" | "md" | "lg" | "xl";
  pulsing?: boolean;
  className?: string;
  label?: string;
}

export function Orb({ color, size = "md", pulsing = true, className, label }: OrbProps) {
  const colorMap = {
    cyan: "var(--color-ai-1)",
    magenta: "var(--color-ai-2)",
    lime: "var(--color-ai-3)",
    blue: "var(--color-ai-4)",
    gold: "var(--color-prophet)",
  };

  const sizeMap = {
    sm: "w-12 h-12",
    md: "w-24 h-24",
    lg: "w-32 h-32",
    xl: "w-48 h-48",
  };

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative flex items-center justify-center">
        {/* Outer Glow */}
        <motion.div
          className={cn("absolute rounded-full opacity-20 blur-xl", sizeMap[size])}
          style={{ backgroundColor: colorMap[color] }}
          animate={pulsing ? { scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] } : {}}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Core Orb */}
        <motion.div
          className={cn("rounded-full relative backdrop-blur-sm border-2 border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] overflow-hidden", sizeMap[size])}
          style={{ 
            background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1), ${colorMap[color]} 80%)`,
            boxShadow: `0 0 20px ${colorMap[color]}`
          }}
          animate={pulsing ? { rotate: [0, 360] } : {}}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
           {/* Internal Detail/Texture - CSS Noise */}
           <div className="absolute inset-0 opacity-30 mix-blend-overlay" 
             style={{ 
               backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
             }}
           ></div>
           
           {/* Inner swirling highlight */}
           <motion.div 
             className="absolute inset-0 rounded-full opacity-50"
             style={{
               background: `conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)`
             }}
             animate={{ rotate: [360, 0] }}
             transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
           />
        </motion.div>
      </div>
      
      {label && (
        <span 
          className="font-display text-sm tracking-widest uppercase font-bold"
          style={{ color: colorMap[color], textShadow: `0 0 10px ${colorMap[color]}` }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
