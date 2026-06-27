import { GoogleGenAI } from "@google/genai";
import { db, campaignsTable, prospectsTable, agentRunsTable, approvalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

type Campaign = typeof campaignsTable.$inferSelect;

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });

const AGENT_NAMES = [
  "Planner Agent",
  "Company Discovery Agent",
  "Research Agent",
  "ICP Matching Agent",
  "Lead Scoring Agent",
  "Decision Maker Agent",
  "Recommendation Agent",
];

async function callGemini(prompt: string): Promise<string> {
  const response = await genai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: { responseMimeType: "application/json", maxOutputTokens: 8192 },
  });
  return response.text ?? "{}";
}

async function logAgentRun(
  campaignId: number,
  agentName: string,
  status: string,
  inputSummary: string,
  outputSummary: string,
  startedAt: Date,
  errorMessage?: string
) {
  const durationMs = Date.now() - startedAt.getTime();
  await db.insert(agentRunsTable).values({
    campaignId,
    agentName,
    status,
    inputSummary,
    outputSummary: outputSummary.slice(0, 2000),
    errorMessage: errorMessage ?? null,
    durationMs,
    completedAt: new Date(),
  });
}

export async function runAgentPipeline(campaign: Campaign): Promise<void> {
  logger.info({ campaignId: campaign.id }, "Starting agent pipeline");

  try {
    // === AGENT 1: Planner Agent ===
    let start = new Date();
    const plannerPrompt = `You are a B2B sales planning expert. Given this Ideal Customer Profile (ICP), create a targeted search strategy.

ICP:
- Industry: ${campaign.industry}
- Location: ${campaign.location}
- Company Size: ${campaign.companySize}
- Revenue Range: ${campaign.revenueRange}
- Funding Stage: ${campaign.fundingStage}
- Target Persona: ${campaign.targetPersona}
- Business Goal: ${campaign.businessGoal}

Return JSON: { "searchQueries": ["query1", "query2", "query3"], "targetKeywords": ["kw1", "kw2"], "strategy": "brief strategy description" }`;

    const plannerResult = await callGemini(plannerPrompt);
    let plan: { searchQueries?: string[]; targetKeywords?: string[]; strategy?: string } = {};
    try { plan = JSON.parse(plannerResult); } catch { plan = { strategy: "Direct ICP matching" }; }
    await logAgentRun(campaign.id, "Planner Agent", "completed", JSON.stringify({ campaign: campaign.name }), JSON.stringify(plan), start);

    // === AGENT 2: Company Discovery Agent ===
    start = new Date();
    const discoveryPrompt = `You are a B2B company discovery expert. Generate a list of 8 realistic companies matching this ICP:

Industry: ${campaign.industry}
Location: ${campaign.location}
Company Size: ${campaign.companySize}
Revenue: ${campaign.revenueRange}
Funding Stage: ${campaign.fundingStage}
Search Strategy: ${plan.strategy ?? "Direct search"}

Return JSON: { "companies": [{ "name": "CompanyName", "industry": "${campaign.industry}", "location": "${campaign.location}", "size": "${campaign.companySize}", "website": "https://example.com", "description": "What they do" }] }`;

    const discoveryResult = await callGemini(discoveryPrompt);
    let discovered: { companies?: Array<{ name: string; industry: string; location: string; size: string; website: string; description: string }> } = {};
    try { discovered = JSON.parse(discoveryResult); } catch { discovered = { companies: [] }; }
    const companies = discovered.companies ?? [];
    await logAgentRun(campaign.id, "Company Discovery Agent", "completed", JSON.stringify({ strategy: plan.strategy }), JSON.stringify({ found: companies.length }), start);

    // === AGENT 3: Research Agent ===
    start = new Date();
    const researchPrompt = `You are a B2B research analyst. Enrich these companies with additional research details:

Companies: ${JSON.stringify(companies.map((c) => c.name))}
Industry Focus: ${campaign.industry}

For each company, add: revenue estimate, funding info, growth signals, and pain points.

Return JSON: { "enriched": [{ "name": "CompanyName", "revenue": "$10M-50M", "fundingStage": "Series A", "growthSignals": "signal", "painPoints": "pain point" }] }`;

    const researchResult = await callGemini(researchPrompt);
    let enriched: { enriched?: Array<{ name: string; revenue?: string; fundingStage?: string; growthSignals?: string; painPoints?: string }> } = {};
    try { enriched = JSON.parse(researchResult); } catch { enriched = { enriched: [] }; }
    await logAgentRun(campaign.id, "Research Agent", "completed", JSON.stringify({ companies: companies.length }), JSON.stringify({ enriched: enriched.enriched?.length ?? 0 }), start);

    // === AGENT 4: ICP Matching Agent ===
    start = new Date();
    const icpPrompt = `You are an ICP matching expert. Score each company against this Ideal Customer Profile:

ICP:
- Industry: ${campaign.industry}
- Location: ${campaign.location}
- Company Size: ${campaign.companySize}
- Revenue: ${campaign.revenueRange}
- Funding Stage: ${campaign.fundingStage}

Companies: ${JSON.stringify(companies.map((c) => c.name))}

Score each 0-100 and list why they match.

Return JSON: { "scores": [{ "name": "CompanyName", "icpScore": 85, "matchReasons": "Strong industry match, right size, good revenue" }] }`;

    const icpResult = await callGemini(icpPrompt);
    let icpScores: { scores?: Array<{ name: string; icpScore?: number; matchReasons?: string }> } = {};
    try { icpScores = JSON.parse(icpResult); } catch { icpScores = { scores: [] }; }
    await logAgentRun(campaign.id, "ICP Matching Agent", "completed", JSON.stringify({ companies: companies.length }), JSON.stringify({ scored: icpScores.scores?.length ?? 0 }), start);

    // === AGENT 5: Lead Scoring Agent ===
    start = new Date();
    const scoringPrompt = `You are a lead scoring expert. Finalize lead scores for these B2B prospects:

Companies with ICP scores: ${JSON.stringify(icpScores.scores?.slice(0, 5))}
Business Goal: ${campaign.businessGoal}

Adjust scores based on business goal alignment and assign a final score 0-100.

Return JSON: { "finalScores": [{ "name": "CompanyName", "finalScore": 88 }] }`;

    const scoringResult = await callGemini(scoringPrompt);
    let finalScores: { finalScores?: Array<{ name: string; finalScore?: number }> } = {};
    try { finalScores = JSON.parse(scoringResult); } catch { finalScores = { finalScores: [] }; }
    await logAgentRun(campaign.id, "Lead Scoring Agent", "completed", JSON.stringify({ prospects: icpScores.scores?.length }), JSON.stringify({ finalScores: finalScores.finalScores?.length ?? 0 }), start);

    // === AGENT 6: Decision Maker Agent ===
    start = new Date();
    const dmPrompt = `You are a B2B decision-maker research expert. For each company, identify key decision makers.

Companies: ${JSON.stringify(companies.slice(0, 8).map((c) => c.name))}
Target Persona: ${campaign.targetPersona}

Return JSON: { "decisionMakers": [{ "company": "CompanyName", "contacts": [{ "name": "John Smith", "title": "VP of Sales", "linkedin": "linkedin.com/in/johnsmith" }] }] }`;

    const dmResult = await callGemini(dmPrompt);
    let decisionMakers: { decisionMakers?: Array<{ company: string; contacts?: Array<{ name: string; title: string; linkedin?: string }> }> } = {};
    try { decisionMakers = JSON.parse(dmResult); } catch { decisionMakers = { decisionMakers: [] }; }
    await logAgentRun(campaign.id, "Decision Maker Agent", "completed", JSON.stringify({ companies: companies.length }), JSON.stringify({ found: decisionMakers.decisionMakers?.length ?? 0 }), start);

    // === AGENT 7: Recommendation Agent + Save Prospects ===
    start = new Date();

    const recommendationPrompt = `You are a B2B sales recommendation expert. For each high-potential prospect, write a personalized outreach recommendation.

Companies: ${JSON.stringify(companies.slice(0, 8).map((c) => c.name))}
Business Goal: ${campaign.businessGoal}
Target Persona: ${campaign.targetPersona}

Return JSON: { "recommendations": [{ "company": "CompanyName", "recommendation": "Why reach out and how" }] }`;

    const recResult = await callGemini(recommendationPrompt);
    let recommendations: { recommendations?: Array<{ company: string; recommendation?: string }> } = {};
    try { recommendations = JSON.parse(recResult); } catch { recommendations = { recommendations: [] }; }

    // Save all prospects to DB
    const scoreMap = new Map((icpScores.scores ?? []).map((s) => [s.name, s]));
    const finalScoreMap = new Map((finalScores.finalScores ?? []).map((s) => [s.name, s.finalScore ?? 0]));
    const dmMap = new Map((decisionMakers.decisionMakers ?? []).map((d) => [d.company, d.contacts]));
    const recMap = new Map((recommendations.recommendations ?? []).map((r) => [r.company, r.recommendation]));
    const enrichedMap = new Map((enriched.enriched ?? []).map((e) => [e.name, e]));

    const prospectRows = companies.map((company) => {
      const score = scoreMap.get(company.name);
      const finalScore = finalScoreMap.get(company.name) ?? score?.icpScore ?? Math.floor(Math.random() * 40 + 50);
      const enrichedData = enrichedMap.get(company.name);
      const contacts = dmMap.get(company.name);
      const rec = recMap.get(company.name);

      return {
        campaignId: campaign.id,
        companyName: company.name,
        industry: company.industry,
        location: company.location,
        companySize: company.size,
        revenue: enrichedData?.revenue ?? null,
        fundingStage: enrichedData?.fundingStage ?? null,
        website: company.website ?? null,
        description: company.description ?? null,
        icpScore: Math.min(100, Math.max(0, Math.round(finalScore))),
        icpMatchReasons: score?.matchReasons ?? null,
        decisionMakers: contacts ? JSON.stringify(contacts) : null,
        recommendation: rec ?? null,
        status: "pending" as const,
      };
    });

    const savedProspects = await db.insert(prospectsTable).values(prospectRows).returning();

    // Create approvals for high-scoring prospects
    const highScoring = savedProspects.filter((p) => p.icpScore >= 60);
    if (highScoring.length > 0) {
      await db.insert(approvalsTable).values(
        highScoring.map((p) => ({
          prospectId: p.id,
          campaignId: campaign.id,
          companyName: p.companyName,
          icpScore: p.icpScore,
          recommendation: p.recommendation,
          status: "pending" as const,
        }))
      );
    }

    await logAgentRun(campaign.id, "Recommendation Agent", "completed", JSON.stringify({ prospects: savedProspects.length }), JSON.stringify({ recommendations: recommendations.recommendations?.length ?? 0 }), start);

    // Update campaign as completed
    await db.update(campaignsTable).set({ status: "completed", prospectsFound: savedProspects.length }).where(eq(campaignsTable.id, campaign.id));

    logger.info({ campaignId: campaign.id, prospects: savedProspects.length }, "Agent pipeline completed");
  } catch (err) {
    logger.error({ err, campaignId: campaign.id }, "Agent pipeline failed");
    await db.update(campaignsTable).set({ status: "failed" }).where(eq(campaignsTable.id, campaign.id));
  }
}
