import { NextRequest, NextResponse } from "next/server";
import { askAI, AIMessage } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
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
    }
    else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const messages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    const result = await askAI(messages);
    
    // For actions expecting JSON, clean up potential markdown formatting
    let content = result.content;
    if (action === "analyze_job" || action === "generate_resume") {
       content = content.replace(/```json/g, "").replace(/```/g, "").trim();
       try {
           const parsed = JSON.parse(content);
           return NextResponse.json({ data: parsed, provider: result.provider });
       } catch (e) {
           console.error("Failed to parse AI JSON response:", content);
           return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
       }
    }

    return NextResponse.json({
      data: content,
      provider: result.provider,
    });
  } catch (error: any) {
    console.error("Resume API error:", error);
    return NextResponse.json(
      {
        error: error.message || "AI request failed",
      },
      { status: 500 }
    );
  }
}
