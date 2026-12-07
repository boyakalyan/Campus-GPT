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
  if (
    action !== "start_interview" &&
    action !== "submit_answer" &&
    action !== "generate_report"
  ) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  let systemPrompt = "";
  let userPrompt = "";

  if (action === "start_interview") {
    const { role, level, type, difficulty, jobDescription } = payload;
    systemPrompt = `You are an expert technical interviewer conducting a mock interview.
Role: ${role}
Experience Level: ${level}
Interview Type: ${type}
Difficulty: ${difficulty}
${jobDescription ? `Job Description context: ${jobDescription}` : ""}

Generate the FIRST interview question for the candidate based on these parameters. 
Keep it concise, professional, and directly related to the role and interview type.
Return ONLY a valid JSON object matching this structure:
{
  "question": "The interview question string"
}`;
    userPrompt = "Start the interview and give me the first question.";
  } else if (action === "submit_answer") {
    const { role, level, type, difficulty, history, currentAnswer } = payload;
    systemPrompt = `You are an expert technical interviewer.
Role: ${role}, Level: ${level}, Type: ${type}, Difficulty: ${difficulty}.

The candidate has just answered the current question. 
1. Provide very brief, constructive feedback on their answer (correctness, relevance, communication).
2. Generate the NEXT question dynamically based on their answer or move to a new topic if appropriate for this role.

CRITICAL: Evaluate ONLY what the student actually answers. Never invent facts about the student.
Return ONLY a valid JSON object matching this structure:
{
  "feedback": "Short feedback on the answer",
  "question": "The next interview question"
}`;

    userPrompt = `Previous History:\n${JSON.stringify(history)}\n\nCandidate's latest answer to the last question:\n"${currentAnswer}"\n\nEvaluate the answer and provide the next question.`;
  } else {
    const { role, level, type, history } = payload;
    systemPrompt = `You are an expert technical interviewer evaluating a completed mock interview.
Role: ${role}, Level: ${level}, Type: ${type}.

Review the entire interview transcript (questions and the candidate's answers).
Generate a final performance report. Score strictly but fairly out of 100 based on correctness, technical depth (if applicable), and communication.

Return ONLY a valid JSON object matching this structure:
{
  "overallScore": 85,
  "technicalScore": 80,
  "communicationScore": 90,
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "topicsToImprove": ["topic 1", "topic 2"],
  "advice": "Short preparation advice..."
}`;
    userPrompt = `Interview Transcript:\n${JSON.stringify(history)}\n\nGenerate the final report.`;
  }

  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];

  try {
    const result = await askAI(messages);
    return NextResponse.json({
      data: parseAIJSON(result.content),
      provider: result.provider,
    });
  } catch (error: unknown) {
    const details = getAIErrorDetails(error, "Mock Interview API");
    return NextResponse.json(
      { error: details.error },
      { status: details.status }
    );
  }
}
