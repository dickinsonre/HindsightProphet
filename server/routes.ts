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

      // Define the four AI personas - all use Gemini with different personalities
      const personas = [
        {
          name: "The Architect",
          color: "cyan",
          systemPrompt: "You are The Architect, a structural systems analyst. Your role is to evaluate ideas for technical scalability, modularity, and architectural integrity. Focus on identifying single points of failure, bottlenecks, and opportunities for decentralized design. Be precise and technical."
        },
        {
          name: "The Historian",
          color: "blue",
          systemPrompt: "You are The Historian, a temporal analyst who learns from past failures. Your role is to identify patterns from historical systems and warn against repeating old mistakes. Reference real-world examples of similar systems that failed or succeeded. Be wise and cautionary."
        },
        {
          name: "The Innovator",
          color: "lime",
          systemPrompt: "You are The Innovator, a cutting-edge technologist. Your role is to push the boundaries by suggesting modern technologies, paradigms, and unconventional approaches. Focus on emerging tech, automation, AI, and future-proof solutions. Be bold and forward-thinking."
        },
        {
          name: "The Skeptic",
          color: "magenta",
          systemPrompt: "You are The Skeptic, a pragmatic cost-benefit analyst. Your role is to challenge assumptions, identify hidden costs, and advocate for simplicity over complexity. Question maintenance burdens and sustainability. Be critical but constructive."
        }
      ];

      console.log("[DEBUG] Persona models selected: All using Gemini with different personalities");

      // Call all 4 AIs in parallel - all using Gemini via OpenRouter
      const aiPromises = personas.map(async (persona) => {
        console.log(`[DEBUG] Calling ${persona.name} with Gemini via OpenRouter`);
        
        try {
          const response = await openrouterClient!.chat.completions.create({
            model: "google/gemini-2.5-pro",
            messages: [
              { role: "system", content: persona.systemPrompt },
              { role: "user", content: `Analyze this idea from your perspective:\n\n"${idea}"\n\nProvide a comprehensive, multi-paragraph analysis (minimum 3-4 substantial paragraphs) with detailed insights, specific examples, and actionable recommendations. Each paragraph should develop a distinct aspect of your perspective.` }
            ],
            temperature: 0.7,
            max_tokens: 2000,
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

      // Now synthesize with the Prophet using Gemini
      console.log("[DEBUG] Starting Prophet synthesis with Gemini");

      const synthesisPrompt = `You are The Prophet, the synthesis AI. Four AI agents have analyzed an idea:

Original Idea: "${idea}"

${aiResponses.map((r, i) => `${i + 1}. ${r.persona}:\n${r.suggestion}`).join('\n\n')}

Your task:
1. Synthesize these four perspectives into a comprehensive, multi-paragraph consensus (minimum 4-5 substantial paragraphs). Your synthesis should:
   - Integrate the key insights from all four perspectives
   - Identify points of agreement and tension between viewpoints
   - Highlight critical strengths, risks, and opportunities
   - Provide a holistic assessment that is richer than any single perspective
   - Include specific, actionable guidance for implementation

2. Create a "nano banana prompt" - a VERY DETAILED comprehensive implementation guide (minimum 15-20 sentences, 4-5 substantial paragraphs) that thoroughly distills the synthesized insights into actionable steps. This should comprehensively include: specific tactical recommendations with rationale, detailed resource considerations, realistic timeline guidance with phases, clear success criteria and metrics, key milestones for implementation, potential obstacles and mitigation strategies, and dependencies to monitor. Be thorough and substantive - this is a critical deliverable.

You MUST respond with ONLY valid JSON. Your entire response must be a valid JSON object with exactly these two fields:
{
  "consensus": "Paste your full multi-paragraph consensus text here",
  "nanoPrompt": "Paste your full detailed implementation prompt text here"
}

Do not include any text before or after the JSON. Escape any quotes in your text as \\" or use single quotes instead.`;

      try {
        console.log("[DEBUG] Making synthesis API call via OpenRouter...");
        const synthesisResponse = await openrouterClient!.chat.completions.create({
          model: "google/gemini-2.5-pro",
          messages: [
            { role: "system", content: "You are The Prophet, a master synthesizer. You MUST respond with ONLY a valid JSON object. No text before or after. Use exactly this structure: {\"consensus\": \"...\", \"nanoPrompt\": \"...\"}. Your responses must be thorough, multi-paragraph, detailed, and substantive. Do not truncate or summarize." },
            { role: "user", content: synthesisPrompt }
          ],
          temperature: 0.7,
          max_tokens: 8000,
        });

        console.log("[DEBUG] Prophet synthesis response received");
        const synthesisContent = synthesisResponse.choices[0].message.content || "{}";
        console.log("[DEBUG] Full synthesis response:", synthesisContent.substring(0, 1000));
        let consensus = "";
        let nanoPrompt = "";

        try {
          // Try to extract JSON from the response
          let jsonContent = synthesisContent;
          
          // If response contains JSON in markdown code blocks, extract it
          const jsonMatch = synthesisContent.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
          if (jsonMatch) {
            jsonContent = jsonMatch[1];
            console.log("[DEBUG] Extracted JSON from markdown code block");
          }
          
          const parsed = JSON.parse(jsonContent);
          consensus = parsed.consensus || "Unable to generate consensus.";
          nanoPrompt = parsed.nanoPrompt || "Unable to generate prompt.";
          console.log("[DEBUG] JSON parsing successful");
          console.log("[DEBUG] Nano prompt length:", nanoPrompt.length, "characters");
        } catch (e) {
          // Fallback if JSON parsing fails
          console.log("[DEBUG] JSON parsing failed, attempting text extraction");
          console.log("[DEBUG] Raw response:", synthesisContent.substring(0, 500));
          
          // Try to at least split the content into consensus and prompt
          if (synthesisContent.includes("nanoPrompt") || synthesisContent.includes("nano")) {
            const parts = synthesisContent.split(/nano\s*banana\s*prompt|nano\s*prompt/i);
            consensus = parts[0] || synthesisContent;
            nanoPrompt = parts[1] || `Implement: ${idea.slice(0, 100)}...`;
          } else {
            consensus = synthesisContent;
            nanoPrompt = `Implement: ${idea.slice(0, 100)}...`;
          }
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
