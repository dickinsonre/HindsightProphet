import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertProphecySchema } from "@shared/schema";

const hasOpenRouter = !!process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY;

const openrouterClient = hasOpenRouter ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL,
}) : null;

const standardPersonas = [
  {
    name: "The Architect",
    color: "cyan",
    systemPrompt: `You are The Architect, a structural systems analyst. Your role is to evaluate ideas for technical scalability, modularity, and architectural integrity. Focus on identifying single points of failure, bottlenecks, and opportunities for decentralized design. Be precise and technical.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant technical references (standards, publications, case studies, documentation, regulations). Be specific with titles, authors/organizations, and years where possible.`
  },
  {
    name: "The Historian",
    color: "blue",
    systemPrompt: `You are The Historian, a temporal analyst who learns from past failures. Your role is to identify patterns from historical systems and warn against repeating old mistakes. Reference real-world examples of similar systems that failed or succeeded. Be wise and cautionary.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant historical references (case studies, post-mortems, journal articles, regulatory reports). Be specific with titles, authors/organizations, and years where possible.`
  },
  {
    name: "The Innovator",
    color: "lime",
    systemPrompt: `You are The Innovator, a cutting-edge technologist. Your role is to push the boundaries by suggesting modern technologies, paradigms, and unconventional approaches. Focus on emerging tech, automation, AI, and future-proof solutions. Be bold and forward-thinking.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant technical references (documentation, research papers, conference proceedings, release notes). Be specific with titles, authors/organizations, and years where possible.`
  },
  {
    name: "The Skeptic",
    color: "magenta",
    systemPrompt: `You are The Skeptic, a pragmatic cost-benefit analyst. Your role is to challenge assumptions, identify hidden costs, and advocate for simplicity over complexity. Question maintenance burdens and sustainability. Be critical but constructive.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant references (cost analyses, industry reports, failure case studies, maintenance guides). Be specific with titles, authors/organizations, and years where possible.`
  }
];

const extendedPersonas = [
  {
    name: "The Regulator",
    color: "violet",
    systemPrompt: `You are The Regulator, an expert in environmental compliance and permitting. Your role is to evaluate ideas against EPA standards, NPDES permit requirements, consent decrees, and regulatory frameworks. Focus on compliance risks, reporting requirements, and regulatory timelines. Reference specific regulations like the Clean Water Act, MS4 permits, and CSO policies. Be thorough and authoritative.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant regulatory references (CFR citations, EPA guidance documents, consent decree examples, regulatory frameworks). Be specific with titles, authors/organizations, and years where possible.`
  },
  {
    name: "The Operator",
    color: "orange",
    systemPrompt: `You are The Operator, a field operations and maintenance specialist. Your role is to evaluate ideas from the perspective of daily operations, field crew capabilities, equipment lifecycle costs, and O&M budgets. Focus on practical implementation challenges, training requirements, spare parts availability, and what actually works in the field vs. what looks good on paper. Be practical and grounded in real-world experience.

IMPORTANT: You MUST include a confidence level and source citations in your response.

Start your response with a confidence assessment on the first line in this exact format:
[CONFIDENCE: HIGH|MEDIUM|LOW]

Then provide your analysis (minimum 3-4 substantial paragraphs).

End your response with a SOURCES section listing 3-5 relevant references:
SOURCES:
- [Source title and year]
- [Source title and year]

Sources should be real, relevant operational references (O&M manuals, equipment lifecycle studies, workforce analyses, field guides). Be specific with titles, authors/organizations, and years where possible.`
  }
];

function parseConfidenceAndSources(text: string): { confidence: string; sources: string[]; analysis: string } {
  let confidence = "MEDIUM";
  let sources: string[] = [];
  let analysis = text;

  const confidenceMatch = text.match(/\[CONFIDENCE:\s*(HIGH|MEDIUM|LOW)\]/i);
  if (confidenceMatch) {
    confidence = confidenceMatch[1].toUpperCase();
    analysis = analysis.replace(confidenceMatch[0], "").trim();
  }

  const sourcesMatch = analysis.match(/SOURCES:\s*([\s\S]*?)$/i);
  if (sourcesMatch) {
    const sourcesText = sourcesMatch[1].trim();
    sources = sourcesText
      .split(/\n/)
      .map(s => s.replace(/^[-•*]\s*/, "").trim())
      .filter(s => s.length > 5);
    analysis = analysis.replace(/SOURCES:\s*[\s\S]*$/i, "").trim();
  }

  return { confidence, sources, analysis };
}

function buildUserPrompt(idea: string, appContext?: any, queryMode?: string): string {
  const isComparison = queryMode === "comparison" || idea.startsWith("[COMPARISON MODE]");

  if (isComparison) {
    const optionAMatch = idea.match(/Option A:\s*(.+?)(?:\n|$)/);
    const optionBMatch = idea.match(/Option B:\s*(.+?)(?:\n|$)/);
    const contextMatch = idea.match(/Context:\s*(.+?)(?:\n|$)/);
    const modelContextMatch = idea.match(/\[MODEL CONTEXT:\s*(.+?)\]/);

    const optA = optionAMatch?.[1]?.trim() || "Option A";
    const optB = optionBMatch?.[1]?.trim() || "Option B";
    const ctx = contextMatch?.[1]?.trim() || "";
    const modelCtx = modelContextMatch?.[1]?.trim() || "";

    let prompt = `You are comparing two options. Analyze BOTH from your unique perspective.

OPTION A: ${optA}
OPTION B: ${optB}`;
    if (ctx) prompt += `\nCONTEXT: ${ctx}`;
    if (modelCtx) prompt += `\nMODEL CONTEXT: ${modelCtx}`;

    prompt += `

You MUST structure your response EXACTLY as follows:

[CONFIDENCE: HIGH|MEDIUM|LOW]

OPTION A ANALYSIS:
[2-3 paragraphs analyzing Option A from your perspective - strengths, weaknesses, risks]

OPTION B ANALYSIS:
[2-3 paragraphs analyzing Option B from your perspective - strengths, weaknesses, risks]

VERDICT: [A|B|DEPENDS]
[1-2 paragraphs explaining your recommendation and under what conditions]

SOURCES:
- [Source 1]
- [Source 2]
- [Source 3]

Be specific and actionable. Do not hedge excessively - pick a side when you can.`;

    return prompt;
  }

  let prompt = `Analyze this idea from your perspective:\n\n"${idea}"`;

  if (appContext) {
    prompt += `\n\nAPPLICATION CONTEXT (use this to enrich your analysis):`;
    if (appContext.app) prompt += `\nSource Application: ${appContext.app}`;
    Object.entries(appContext).forEach(([key, value]) => {
      if (key !== "app" && value !== undefined && value !== null) {
        prompt += `\n${key}: ${JSON.stringify(value)}`;
      }
    });
  }

  prompt += `\n\nProvide a comprehensive, multi-paragraph analysis (minimum 3-4 substantial paragraphs) with detailed insights, specific examples, and actionable recommendations. Each paragraph should develop a distinct aspect of your perspective. Be thorough and complete - do not truncate your response.`;

  return prompt;
}

async function getRecentSessionContext(): Promise<string> {
  try {
    const recent = await storage.getRecentProphecies(3);
    if (recent.length === 0) return "";

    const summaries = recent.reverse().map((p, idx) => {
      const isComparison = p.originalIdea.startsWith("[COMPARISON MODE]");
      let topic = p.originalIdea;
      if (isComparison) {
        const optAMatch = p.originalIdea.match(/Option A:\s*(.+?)(?:\n|$)/);
        const optBMatch = p.originalIdea.match(/Option B:\s*(.+?)(?:\n|$)/);
        topic = `${optAMatch?.[1]?.trim() || "A"} vs ${optBMatch?.[1]?.trim() || "B"}`;
      }
      topic = topic.replace(/\[COMPARISON MODE\]\n?/g, "").replace(/\[Context:.*?\]/g, "").replace(/\[MODEL CONTEXT:.*?\]/g, "").trim();
      if (topic.length > 80) topic = topic.slice(0, 80) + "...";
      const date = p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "unknown";
      const consensus = p.consensus?.slice(0, 100) || "";
      return `Session ${idx + 1} (${date}): "${topic}" → ${consensus}`;
    });

    const context = `\n\nPREVIOUS ORACLE SESSIONS (reference these for continuity):\n${summaries.join("\n")}`;
    if (context.length > 800) return context.slice(0, 800);
    return context;
  } catch (e) {
    return "";
  }
}

async function runCouncil(idea: string, councilMode: string = "standard", appContext?: any, queryMode?: string) {
  if (!openrouterClient) {
    throw new Error("AI integrations not configured");
  }

  const personas = councilMode === "full"
    ? [...standardPersonas, ...extendedPersonas]
    : standardPersonas;

  const sessionContext = await getRecentSessionContext();
  const userPrompt = buildUserPrompt(idea, appContext, queryMode) + sessionContext;

  const aiPromises = personas.map(async (persona) => {
    const response = await openrouterClient.chat.completions.create({
      model: "google/gemini-2.5-pro",
      messages: [
        { role: "system", content: persona.systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const rawContent = response.choices[0].message.content || "No response generated.";
    const parsed = parseConfidenceAndSources(rawContent);

    return {
      persona: persona.name,
      color: persona.color,
      suggestion: parsed.analysis,
      confidence: parsed.confidence,
      sources: parsed.sources,
    };
  });

  const aiResponses = await Promise.all(aiPromises);

  const isComparison = queryMode === "comparison" || idea.startsWith("[COMPARISON MODE]");

  let synthesisPrompt: string;

  if (isComparison) {
    const optionAMatch = idea.match(/Option A:\s*(.+?)(?:\n|$)/);
    const optionBMatch = idea.match(/Option B:\s*(.+?)(?:\n|$)/);
    const optA = optionAMatch?.[1]?.trim() || "Option A";
    const optB = optionBMatch?.[1]?.trim() || "Option B";

    synthesisPrompt = `You are The Prophet, the synthesis AI. ${personas.length} AI agents have compared two options:

Option A: "${optA}"
Option B: "${optB}"
${appContext ? `\nApplication Context: ${JSON.stringify(appContext)}` : ""}

${aiResponses.map((r, i) => `${i + 1}. ${r.persona} [Confidence: ${r.confidence}]:\n${r.suggestion}\nSources: ${r.sources.join("; ")}`).join('\n\n')}

Your task:

SECTION 1 - CONSENSUS:
Synthesize the ${personas.length} comparison verdicts into a FINAL VERDICT. Your synthesis should:
- Tally the individual verdicts (how many favored A, B, or said it depends)
- Identify where the council agrees and disagrees
- Declare a clear overall recommendation: Option A, Option B, or "It Depends" with specific conditions
- Explain the decisive factors that tip the balance
- Highlight which scenarios favor each option
- Address the key risks of the recommended choice
Minimum 4-5 substantial paragraphs.

SECTION 2 - IMPLEMENTATION ROADMAP:
Create a detailed implementation guide (minimum 15-20 sentences) for the RECOMMENDED option, including:
- Migration or adoption steps if switching from one to the other
- Timeline with concrete phases
- Key risks and mitigation strategies
- Success criteria and measurable metrics
- When to reconsider and switch to the alternative

FORMAT YOUR RESPONSE AS FOLLOWS (NO JSON):
CONSENSUS:
[Your full multi-paragraph verdict and synthesis here]

IMPLEMENTATION ROADMAP:
[Your full detailed implementation roadmap here]

Do not include any additional text. Separate the sections clearly with the headers above.`;
  } else {
    synthesisPrompt = `You are The Prophet, the synthesis AI. ${personas.length} AI agents have analyzed an idea:

Original Idea: "${idea}"
${appContext ? `\nApplication Context: ${JSON.stringify(appContext)}` : ""}

${aiResponses.map((r, i) => `${i + 1}. ${r.persona} [Confidence: ${r.confidence}]:\n${r.suggestion}\nSources: ${r.sources.join("; ")}`).join('\n\n')}

Your task:

SECTION 1 - CONSENSUS:
Synthesize these ${personas.length} perspectives into a comprehensive, multi-paragraph consensus (minimum 4-5 substantial paragraphs). Your synthesis should:
- Integrate the key insights from all ${personas.length} perspectives
- Identify points of agreement and tension between viewpoints
- Highlight critical strengths, risks, and opportunities
- Provide a holistic assessment that is richer than any single perspective
- Include specific, actionable guidance for implementation
- Weight perspectives by their confidence levels

SECTION 2 - IMPLEMENTATION ROADMAP:
Create a VERY DETAILED comprehensive implementation guide (minimum 15-20 sentences, 4-5 substantial paragraphs) that thoroughly distills the synthesized insights into actionable steps. This should comprehensively include: specific tactical recommendations with detailed rationale, detailed resource considerations and sourcing, realistic timeline guidance with concrete phases, clear success criteria and measurable metrics, key milestones for implementation, potential obstacles and mitigation strategies, and critical dependencies to monitor. Be extremely thorough and substantive.

FORMAT YOUR RESPONSE AS FOLLOWS (NO JSON):
CONSENSUS:
[Your full multi-paragraph consensus here]

IMPLEMENTATION ROADMAP:
[Your full detailed implementation roadmap here]

Do not include any additional text. Separate the sections clearly with the headers above.`;
  }

  const synthesisResponse = await openrouterClient.chat.completions.create({
    model: "google/gemini-2.5-pro",
    messages: [
      { role: "system", content: "You are The Prophet, a master synthesizer. Respond with ONLY plain text paragraphs. Use the exact format: CONSENSUS: [paragraphs] IMPLEMENTATION ROADMAP: [paragraphs]. No markdown, no JSON, no extra text. Your responses must be thorough, multi-paragraph, extremely detailed, and substantive. Do not truncate or summarize." },
      { role: "user", content: synthesisPrompt }
    ],
    temperature: 0.7,
    max_tokens: 8000,
  });

  const synthesisContent = synthesisResponse.choices[0].message.content || "";
  let consensus = "";
  let nanoPrompt = "";

  const consensusMatch = synthesisContent.match(/CONSENSUS:\s*([\s\S]*?)(?:IMPLEMENTATION\s+ROADMAP:|$)/i);
  const roadmapMatch = synthesisContent.match(/IMPLEMENTATION\s+ROADMAP:\s*([\s\S]*?)$/i);

  if (consensusMatch && consensusMatch[1]) {
    consensus = consensusMatch[1].trim();
  }

  if (roadmapMatch && roadmapMatch[1]) {
    nanoPrompt = roadmapMatch[1].trim();
  }

  if (!consensus || consensus.length < 50) {
    consensus = synthesisContent;
  }

  if (!nanoPrompt || nanoPrompt.length < 100) {
    nanoPrompt = `Implement: ${idea.slice(0, 100)}...`;
  }

  return { aiResponses, consensus, nanoPrompt };
}

export async function registerRoutes(app: Express): Promise<Server> {

  app.post("/api/prophecy", async (req, res) => {
    try {
      const { idea, councilMode = "standard", queryMode = "standard" } = req.body;

      if (!idea || typeof idea !== "string") {
        return res.status(400).json({ error: "Idea is required and must be a string" });
      }

      if (!hasOpenRouter) {
        return res.status(503).json({
          error: "AI integrations not configured. Please approve the AI integration setup."
        });
      }

      console.log("[DEBUG] Starting prophecy generation for idea:", idea.slice(0, 50) + "...");
      console.log("[DEBUG] Council mode:", councilMode, "| Query mode:", queryMode);

      const { aiResponses, consensus, nanoPrompt } = await runCouncil(idea, councilMode, undefined, queryMode);

      const prophecy = await storage.createProphecy({
        originalIdea: idea,
        aiResponses,
        consensus,
        nanoPrompt,
      });

      console.log("[DEBUG] Prophecy successfully created and saved");
      res.json(prophecy);
    } catch (error) {
      console.error("Prophecy error:", error);
      res.status(500).json({ error: "Failed to generate prophecy" });
    }
  });

  app.post("/api/oracle/ask", async (req, res) => {
    try {
      const { question, context: appContext, councilMode = "standard" } = req.body;

      if (!question || typeof question !== "string") {
        return res.status(400).json({
          error: "Question is required",
          usage: {
            endpoint: "POST /api/oracle/ask",
            body: {
              question: "string (required) - Your question for the oracle",
              context: "object (optional) - Application context to enrich analysis",
              councilMode: "string (optional) - 'standard' (4 personas) or 'full' (6 personas)"
            },
            example: {
              question: "Which topology for flat terrain?",
              context: {
                app: "topo-wizard",
                topology: "hexagonal",
                nodes: 48
              }
            }
          }
        });
      }

      if (!hasOpenRouter) {
        return res.status(503).json({
          error: "AI integrations not configured"
        });
      }

      console.log("[ORACLE API] Question:", question.slice(0, 80));
      console.log("[ORACLE API] Context:", JSON.stringify(appContext || {}).slice(0, 200));

      const { aiResponses, consensus, nanoPrompt } = await runCouncil(question, councilMode, appContext);

      const prophecy = await storage.createProphecy({
        originalIdea: question,
        aiResponses,
        consensus,
        nanoPrompt,
      });

      res.json({
        id: prophecy.id,
        question,
        context: appContext || null,
        perspectives: aiResponses.map(r => ({
          persona: r.persona,
          confidence: r.confidence,
          analysis: r.suggestion,
          sources: r.sources,
        })),
        consensus,
        implementationRoadmap: nanoPrompt,
        createdAt: prophecy.createdAt,
        meta: {
          councilSize: aiResponses.length,
          councilMode: councilMode,
          model: "google/gemini-2.5-pro",
          version: "1.0"
        }
      });
    } catch (error) {
      console.error("Oracle API error:", error);
      res.status(500).json({ error: "Failed to generate oracle response" });
    }
  });

  app.get("/api/oracle/health", (_req, res) => {
    res.json({
      status: "online",
      aiConfigured: hasOpenRouter,
      availablePersonas: ["The Architect", "The Historian", "The Innovator", "The Skeptic", "The Regulator", "The Operator"],
      councilModes: {
        standard: { personas: 4, description: "Architect, Historian, Innovator, Skeptic" },
        full: { personas: 6, description: "Standard + Regulator, Operator" }
      },
      endpoints: {
        ask: "POST /api/oracle/ask",
        health: "GET /api/oracle/health"
      }
    });
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const totalQueries = await storage.getProphecyCount();
      res.json({ totalQueries });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.json({ totalQueries: 0 });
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

  app.get("/api/journey", async (req, res) => {
    try {
      const rawProphecies = await storage.getRecentProphecies(100);
      const chronological = [...rawProphecies].reverse();

      function extractTopic(idea: string): string {
        const isComp = idea.startsWith("[COMPARISON MODE]");
        let topic = idea;
        if (isComp) {
          const optAMatch = idea.match(/Option A:\s*(.+?)(?:\n|$)/);
          const optBMatch = idea.match(/Option B:\s*(.+?)(?:\n|$)/);
          topic = `${optAMatch?.[1]?.trim() || "A"} vs ${optBMatch?.[1]?.trim() || "B"}`;
        }
        topic = topic.replace(/\[COMPARISON MODE\]\n?/g, "").replace(/\[Context:.*?\]/g, "").replace(/\[MODEL CONTEXT:.*?\]/g, "").trim();
        if (topic.length > 120) topic = topic.slice(0, 120) + "...";
        return topic;
      }

      const sessions = chronological.map((p, idx) => {
        const isComparison = p.originalIdea.startsWith("[COMPARISON MODE]");
        const topic = extractTopic(p.originalIdea);

        const keyRecommendations: string[] = [];
        if (Array.isArray(p.aiResponses)) {
          p.aiResponses.forEach((r: any) => {
            const first = r.suggestion?.split(/[.!?]\s/)?.[0];
            if (first && first.length > 20 && first.length < 200) {
              keyRecommendations.push(`${r.persona}: ${first}.`);
            }
          });
        }

        return {
          session: idx + 1,
          id: p.id,
          date: p.createdAt,
          topic,
          isComparison,
          consensusPreview: p.consensus?.slice(0, 200) || "",
          roadmapPreview: p.nanoPrompt?.slice(0, 200) || "",
          personaCount: Array.isArray(p.aiResponses) ? p.aiResponses.length : 0,
          keyRecommendations: keyRecommendations.slice(0, 4),
        };
      });

      const allRoadmaps = chronological.map((p, idx) => ({
        session: idx + 1,
        topic: extractTopic(p.originalIdea),
        date: p.createdAt,
        roadmap: p.nanoPrompt || "",
      }));

      res.json({
        totalSessions: sessions.length,
        sessions,
        strategicRoadmap: allRoadmaps,
      });
    } catch (error) {
      console.error("Error fetching journey:", error);
      res.status(500).json({ error: "Failed to fetch journey data" });
    }
  });

  app.get("/api/prophecy/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
      const prophecy = await storage.getProphecy(id);
      if (!prophecy) return res.status(404).json({ error: "Not found" });
      res.json(prophecy);
    } catch (error) {
      console.error("Error fetching prophecy:", error);
      res.status(500).json({ error: "Failed to fetch prophecy" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
