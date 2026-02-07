import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertProphecySchema } from "@shared/schema";

const hasOpenAI = !!process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const hasAnthropic = !!process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
const hasGemini = !!process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
const hasOpenRouter = !!process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY;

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
      const { idea, councilMode = "standard" } = req.body;
      
      if (!idea || typeof idea !== "string") {
        return res.status(400).json({ error: "Idea is required and must be a string" });
      }

      if (!hasOpenRouter) {
        return res.status(503).json({ 
          error: "AI integrations not configured. Please approve the AI integration setup." 
        });
      }

      console.log("[DEBUG] Starting prophecy generation for idea:", idea.slice(0, 50) + "...");
      console.log("[DEBUG] Council mode:", councilMode);

      const standardPersonas = [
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

      const extendedPersonas = [
        {
          name: "The Regulator",
          color: "violet",
          systemPrompt: "You are The Regulator, an expert in environmental compliance and permitting. Your role is to evaluate ideas against EPA standards, NPDES permit requirements, consent decrees, and regulatory frameworks. Focus on compliance risks, reporting requirements, and regulatory timelines. Reference specific regulations like the Clean Water Act, MS4 permits, and CSO policies. Be thorough and authoritative."
        },
        {
          name: "The Operator",
          color: "orange",
          systemPrompt: "You are The Operator, a field operations and maintenance specialist. Your role is to evaluate ideas from the perspective of daily operations, field crew capabilities, equipment lifecycle costs, and O&M budgets. Focus on practical implementation challenges, training requirements, spare parts availability, and what actually works in the field vs. what looks good on paper. Be practical and grounded in real-world experience."
        }
      ];

      const personas = councilMode === "full" 
        ? [...standardPersonas, ...extendedPersonas] 
        : standardPersonas;

      console.log(`[DEBUG] Using ${personas.length} personas`);

      const aiPromises = personas.map(async (persona) => {
        console.log(`[DEBUG] Calling ${persona.name} with Gemini via OpenRouter`);
        
        try {
          const response = await openrouterClient!.chat.completions.create({
            model: "google/gemini-2.5-pro",
            messages: [
              { role: "system", content: persona.systemPrompt },
              { role: "user", content: `Analyze this idea from your perspective:\n\n"${idea}"\n\nProvide a comprehensive, multi-paragraph analysis (minimum 3-4 substantial paragraphs) with detailed insights, specific examples, and actionable recommendations. Each paragraph should develop a distinct aspect of your perspective. Be thorough and complete - do not truncate your response.` }
            ],
            temperature: 0.7,
            max_tokens: 4000,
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

      console.log("[DEBUG] Waiting for all AI responses...");
      const aiResponses = await Promise.all(aiPromises);
      console.log("[DEBUG] All AI responses received");

      console.log("[DEBUG] Starting Prophet synthesis with Gemini");

      const synthesisPrompt = `You are The Prophet, the synthesis AI. ${personas.length} AI agents have analyzed an idea:

Original Idea: "${idea}"

${aiResponses.map((r, i) => `${i + 1}. ${r.persona}:\n${r.suggestion}`).join('\n\n')}

Your task:

SECTION 1 - CONSENSUS:
Synthesize these ${personas.length} perspectives into a comprehensive, multi-paragraph consensus (minimum 4-5 substantial paragraphs). Your synthesis should:
- Integrate the key insights from all ${personas.length} perspectives
- Identify points of agreement and tension between viewpoints
- Highlight critical strengths, risks, and opportunities
- Provide a holistic assessment that is richer than any single perspective
- Include specific, actionable guidance for implementation

SECTION 2 - IMPLEMENTATION ROADMAP:
Create a VERY DETAILED comprehensive implementation guide (minimum 15-20 sentences, 4-5 substantial paragraphs) that thoroughly distills the synthesized insights into actionable steps. This should comprehensively include: specific tactical recommendations with detailed rationale, detailed resource considerations and sourcing, realistic timeline guidance with concrete phases, clear success criteria and measurable metrics, key milestones for implementation, potential obstacles and mitigation strategies, and critical dependencies to monitor. Be extremely thorough and substantive - this is a critical deliverable that will guide implementation.

FORMAT YOUR RESPONSE AS FOLLOWS (NO JSON):
CONSENSUS:
[Your full multi-paragraph consensus here]

IMPLEMENTATION ROADMAP:
[Your full detailed implementation roadmap here]

Do not include any additional text. Separate the sections clearly with the headers above.`;

      try {
        console.log("[DEBUG] Making synthesis API call via OpenRouter...");
        const synthesisResponse = await openrouterClient!.chat.completions.create({
          model: "google/gemini-2.5-pro",
          messages: [
            { role: "system", content: "You are The Prophet, a master synthesizer. Respond with ONLY plain text paragraphs. Use the exact format: CONSENSUS: [paragraphs] IMPLEMENTATION ROADMAP: [paragraphs]. No markdown, no JSON, no extra text. Your responses must be thorough, multi-paragraph, extremely detailed, and substantive. Do not truncate or summarize." },
            { role: "user", content: synthesisPrompt }
          ],
          temperature: 0.7,
          max_tokens: 8000,
        });

        console.log("[DEBUG] Prophet synthesis response received");
        const synthesisContent = synthesisResponse.choices[0].message.content || "";
        console.log("[DEBUG] Full synthesis response:", synthesisContent.substring(0, 1500));
        let consensus = "";
        let nanoPrompt = "";

        const consensusMatch = synthesisContent.match(/CONSENSUS:\s*([\s\S]*?)(?:IMPLEMENTATION\s+ROADMAP:|$)/i);
        const roadmapMatch = synthesisContent.match(/IMPLEMENTATION\s+ROADMAP:\s*([\s\S]*?)$/i);
        
        if (consensusMatch && consensusMatch[1]) {
          consensus = consensusMatch[1].trim();
          console.log("[DEBUG] Extracted consensus, length:", consensus.length, "characters");
        }
        
        if (roadmapMatch && roadmapMatch[1]) {
          nanoPrompt = roadmapMatch[1].trim();
          console.log("[DEBUG] Extracted implementation roadmap, length:", nanoPrompt.length, "characters");
        }
        
        if (!consensus || consensus.length < 50) {
          console.log("[DEBUG] Consensus extraction failed or too short, using full response");
          consensus = synthesisContent;
        }
        
        if (!nanoPrompt || nanoPrompt.length < 100) {
          console.log("[DEBUG] Implementation roadmap extraction failed or too short");
          nanoPrompt = `Implement: ${idea.slice(0, 100)}...`;
        }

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
