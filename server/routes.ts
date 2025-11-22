import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertProphecySchema } from "@shared/schema";

// Check which AI providers are available
const hasOpenAI = !!process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const hasAnthropic = !!process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
const hasGemini = !!process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
const hasOpenRouter = !!process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY;

// Initialize clients only if keys are available
const openaiClient = hasOpenAI ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
}) : null;

const anthropicClient = hasAnthropic ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
}) : null;

const geminiClient = hasGemini ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
}) : null;

const openrouterClient = hasOpenRouter ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL,
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.post("/api/prophecy", async (req, res) => {
    try {
      const { idea } = req.body;
      
      if (!idea || typeof idea !== "string") {
        return res.status(400).json({ error: "Idea is required and must be a string" });
      }

      // Check if we have at least OpenRouter (which has access to many models)
      if (!hasOpenRouter) {
        return res.status(503).json({ 
          error: "AI integrations not configured. Please approve the AI integration setup." 
        });
      }

      console.log("[DEBUG] Starting prophecy generation for idea:", idea.slice(0, 50) + "...");
      console.log("[DEBUG] Available AI providers:", {
        hasOpenAI,
        hasAnthropic,
        hasGemini,
        hasOpenRouter
      });

      // Define the four AI personas - use available models
      const personas = [
        {
          name: "The Architect",
          color: "cyan",
          client: openaiClient || openrouterClient,
          model: hasOpenAI ? "gpt-4o" : "openai/gpt-4-turbo",
          systemPrompt: "You are The Architect, a structural systems analyst. Your role is to evaluate ideas for technical scalability, modularity, and architectural integrity. Focus on identifying single points of failure, bottlenecks, and opportunities for decentralized design. Be precise and technical."
        },
        {
          name: "The Historian",
          color: "blue",
          client: anthropicClient || openrouterClient,
          model: hasAnthropic ? "claude-sonnet-4-5" : "anthropic/claude-3.5-sonnet",
          systemPrompt: "You are The Historian, a temporal analyst who learns from past failures. Your role is to identify patterns from historical systems and warn against repeating old mistakes. Reference real-world examples of similar systems that failed or succeeded. Be wise and cautionary."
        },
        {
          name: "The Innovator",
          color: "lime",
          client: openrouterClient,
          model: "qwen/qvq-72b-preview",
          systemPrompt: "You are The Innovator, a cutting-edge technologist. Your role is to push the boundaries by suggesting modern technologies, paradigms, and unconventional approaches. Focus on emerging tech, automation, AI, and future-proof solutions. Be bold and forward-thinking."
        },
        {
          name: "The Skeptic",
          color: "magenta",
          client: openrouterClient,
          model: "qwen/qvq-72b-preview",
          systemPrompt: "You are The Skeptic, a pragmatic cost-benefit analyst. Your role is to challenge assumptions, identify hidden costs, and advocate for simplicity over complexity. Question maintenance burdens and sustainability. Be critical but constructive."
        }
      ];

      console.log("[DEBUG] Persona models selected:", personas.map(p => ({ name: p.name, model: p.model })));

      // Call all 4 AIs in parallel
      const aiPromises = personas.map(async (persona) => {
        console.log(`[DEBUG] Calling ${persona.name} with model ${persona.model}`);
        
        if (!persona.client) {
          console.log(`[DEBUG] ${persona.name} has no client available`);
          return {
            persona: persona.name,
            color: persona.color,
            suggestion: "AI provider not available. Please approve the integration setup."
          };
        }

        try {
          const response = await persona.client.chat.completions.create({
            model: persona.model,
            messages: [
              { role: "system", content: persona.systemPrompt },
              { role: "user", content: `Analyze this idea from your perspective:\n\n"${idea}"\n\nProvide your analysis in 2-3 sentences.` }
            ],
            temperature: 0.8,
            max_tokens: 300,
          });

          console.log(`[DEBUG] ${persona.name} response received successfully`);
          return {
            persona: persona.name,
            color: persona.color,
            suggestion: response.choices[0].message.content || "No response generated."
          };
        } catch (error: any) {
          console.error(`[DEBUG] ${persona.name} error:`, error?.message || error);
          throw error;
        }
      });

      console.log("[DEBUG] Waiting for all 4 AI responses...");
      const aiResponses = await Promise.all(aiPromises);
      console.log("[DEBUG] All AI responses received");

      // Now synthesize with the Prophet using GPT-4 (excellent at synthesis and reasoning)
      const prophetClient = openaiClient || openrouterClient;
      const prophetModel = hasOpenAI ? "gpt-4o" : "openai/gpt-4-turbo";

      console.log("[DEBUG] Starting Prophet synthesis with model:", prophetModel);

      const synthesisPrompt = `You are The Prophet, the synthesis AI. Four AI agents have analyzed an idea:

Original Idea: "${idea}"

${aiResponses.map((r, i) => `${i + 1}. ${r.persona}: ${r.suggestion}`).join('\n\n')}

Your task:
1. Merge these perspectives into a cohesive, actionable consensus (3-4 sentences)
2. Then create a "nano banana prompt" - a single concise instruction (1-2 sentences) that captures the essence of the merged idea and could be used to guide implementation

Respond in this exact JSON format:
{
  "consensus": "your merged analysis here",
  "nanoPrompt": "your implementation prompt here"
}`;

      try {
        console.log("[DEBUG] Making synthesis API call...");
        const synthesisResponse = await prophetClient!.chat.completions.create({
          model: prophetModel,
          messages: [
            { role: "system", content: "You are The Prophet, a master synthesizer who creates clarity from multiple viewpoints. Always respond in valid JSON format." },
            { role: "user", content: synthesisPrompt }
          ],
          temperature: 0.7,
          max_tokens: 500,
        });

        console.log("[DEBUG] Prophet synthesis response received");
        const synthesisContent = synthesisResponse.choices[0].message.content || "{}";
        let consensus = "";
        let nanoPrompt = "";

        try {
          const parsed = JSON.parse(synthesisContent);
          consensus = parsed.consensus || "Unable to generate consensus.";
          nanoPrompt = parsed.nanoPrompt || "Unable to generate prompt.";
          console.log("[DEBUG] JSON parsing successful");
        } catch (e) {
          // Fallback if JSON parsing fails
          console.log("[DEBUG] JSON parsing failed, using fallback");
          consensus = synthesisContent;
          nanoPrompt = `Implement: ${idea.slice(0, 100)}...`;
        }

        // Save to database
        console.log("[DEBUG] Saving prophecy to database...");
        const prophecy = await storage.createProphecy({
          originalIdea: idea,
          aiResponses,
          consensus,
          nanoPrompt,
        });

        console.log("[DEBUG] Prophecy successfully created and saved");
        res.json(prophecy);
      } catch (prophetError: any) {
        console.error("[DEBUG] Prophet synthesis error:", prophetError?.message || prophetError);
        throw prophetError;
      }
    } catch (error) {
      console.error("Prophecy error:", error);
      res.status(500).json({ error: "Failed to generate prophecy" });
    }
  });

  app.get("/api/prophecies", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const prophecies = await storage.getRecentProphecies(limit);
      res.json(prophecies);
    } catch (error) {
      console.error("Error fetching prophecies:", error);
      res.status(500).json({ error: "Failed to fetch prophecies" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
