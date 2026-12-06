import { NextRequest, NextResponse } from "next/server";
import { askAI, AIMessage } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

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
      // history is an array of { question: string, answer: string }
      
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
    } else if (action === "generate_report") {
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
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const messages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    const result = await askAI(messages);
    
    // Clean up potential markdown formatting
    let content = result.content;
    content = content.replace(/```json/g, "").replace(/```/g, "").trim();
    
    try {
      const parsed = JSON.parse(content);
      return NextResponse.json({ data: parsed, provider: result.provider });
    } catch (e) {
      console.error("Failed to parse AI JSON response:", content);
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

  } catch (error: any) {
    console.error("Mock Interview API error:", error);
    return NextResponse.json(
      { error: error.message || "AI request failed" },
      { status: 500 }
    );
  }
}
