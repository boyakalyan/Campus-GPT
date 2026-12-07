import { NextRequest, NextResponse } from "next/server";
import {
  AIServiceError,
  askAI,
  getAIErrorDetails,
  type AIMessage,
} from "@/lib/ai";

type RequestBody = {
  action?: unknown;
  payload?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAIJSON(content: string): unknown {
  const cleaned = content.replace(/```json/g, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned) as unknown;
  } catch {
    throw new AIServiceError(
      "invalid_response",
      502,
      "The AI service returned an unexpected response. Please try again."
    );
  }
}

export async function POST(req: NextRequest) {
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (!isRecord(body) || !isRecord(body.payload)) {
    return NextResponse.json(
      { error: "A valid action and payload are required" },
      { status: 400 }
    );
  }

  const { action, payload } = body;
  let systemPrompt = "";
  let userPrompt = "";

  if (action === "analyze_job") {
    systemPrompt = `You are an expert technical recruiter and ATS specialist. Extract key information from the provided Job Description. Return ONLY a valid JSON object with: { "keywords": string[], "requiredSkills": string[], "responsibilities": string[] }`;
    userPrompt = `Analyze this JD and extract requirements:\n\n${payload.jobDescription}`;
  } else if (action === "generate_resume") {
    systemPrompt = `You are a professional resume writer. Your job is to organize and optimize the user's provided information for an ATS-friendly resume targeting the role of ${payload.targetRole}.
      CRITICAL RULE: DO NOT INVENT skills, experience, projects, or achievements. ONLY rewrite, polish, and prioritize the information provided by the user. If the JD requires skills the user does NOT have, add them ONLY to the "recommendedSkillsToLearn" array.
      Return ONLY a valid JSON object matching this structure:
      {
        "summary": "Professional summary...",
        "skills": ["skill1", "skill2"],
        "projects": [{ "id": "1", "title": "...", "description": "Optimized bullet points...", "techStack": "...", "link": "..." }],
        "experience": [{ "id": "1", "company": "...", "role": "...", "duration": "...", "description": "Optimized bullet points..." }],
        "certifications": ["..."],
        "achievements": ["..."],
        "recommendedSkillsToLearn": ["missing skill 1", "missing skill 2"]
      }`;
    userPrompt = `User Profile Data:\n${JSON.stringify(payload.profile)}\n\nJob Analysis:\n${JSON.stringify(payload.jobAnalysis)}\n\nOptimize this profile for the target role. DO NOT hallucinate facts.`;
  } else if (action === "improve_section") {
    systemPrompt = `You are an expert resume reviewer. Improve the provided resume section text to be more professional, impact-driven (use action verbs), and concise. Do NOT invent new facts or metrics. Return the improved text directly without any JSON formatting.`;
    userPrompt = `Improve this ${payload.sectionName} section text:\n\n${payload.text}`;
  } else {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];

  try {
    const result = await askAI(messages);

    if (action === "analyze_job" || action === "generate_resume") {
      return NextResponse.json({
        data: parseAIJSON(result.content),
        provider: result.provider,
      });
    }

    return NextResponse.json({
      data: result.content,
      provider: result.provider,
    });
  } catch (error: unknown) {
    const details = getAIErrorDetails(error, "Resume API");
    return NextResponse.json(
      { error: details.error },
      { status: details.status }
    );
  }
}
