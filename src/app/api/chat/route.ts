import { NextRequest, NextResponse } from "next/server";
import { askAI, AIMessage, SATHYABAMA_SYSTEM, GENERAL_SYSTEM, CAREER_HUB_SYSTEM } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, mode = "general", chatMode = "fast" } = body as {
      messages: AIMessage[];
      mode?: "general" | "college" | "career";
      chatMode?: "fast" | "thinking";
    };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages array required" },
        { status: 400 }
      );
    }

    const systemPrompt =
      mode === "college"
        ? SATHYABAMA_SYSTEM
        : mode === "career"
        ? CAREER_HUB_SYSTEM
        : GENERAL_SYSTEM;

    const fullMessages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    const result = await askAI(fullMessages, { chatMode });

    return NextResponse.json({
      content: result.content,
      provider: result.provider,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error: error.message || "AI request failed",
        content:
          "Sorry, all AI providers are currently unavailable. Please check your API keys in .env.local and try again.",
      },
      { status: 500 }
    );
  }
}
