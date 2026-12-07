import { NextRequest, NextResponse } from "next/server";
import {
  askAI,
  CAREER_HUB_SYSTEM,
  GENERAL_SYSTEM,
  getAIErrorDetails,
  SATHYABAMA_SYSTEM,
  type AIChatMode,
  type AIMessage,
} from "@/lib/ai";

type ChatRequest = {
  messages: AIMessage[];
  mode?: "general" | "college" | "career";
  chatMode?: AIChatMode;
};

function isAIMessage(value: unknown): value is AIMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    (message.role === "system" ||
      message.role === "user" ||
      message.role === "assistant") &&
    typeof message.content === "string"
  );
}

export async function POST(req: NextRequest) {
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (!Array.isArray(body?.messages) || !body.messages.every(isAIMessage)) {
    return NextResponse.json(
      { error: "A valid messages array is required" },
      { status: 400 }
    );
  }

  const mode = body.mode === "college" || body.mode === "career" ? body.mode : "general";
  const chatMode = body.chatMode === "thinking" ? "thinking" : "fast";
  const systemPrompt =
    mode === "college"
      ? SATHYABAMA_SYSTEM
      : mode === "career"
        ? CAREER_HUB_SYSTEM
        : GENERAL_SYSTEM;

  const fullMessages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    ...body.messages,
  ];

  try {
    const result = await askAI(fullMessages, { chatMode });
    return NextResponse.json({
      content: result.content,
      provider: result.provider,
    });
  } catch (error: unknown) {
    const details = getAIErrorDetails(error, "Chat API");
    return NextResponse.json(
      { error: details.error, content: details.error },
      { status: details.status }
    );
  }
}
