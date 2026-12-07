const OPENAI_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = "gpt-4o-mini";
const REQUEST_TIMEOUT_MS = 20_000;

export type AIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AIChatMode = "fast" | "thinking";

type AIErrorCode =
  | "missing_api_key"
  | "invalid_api_key"
  | "quota_exceeded"
  | "permission_denied"
  | "network_error"
  | "timeout"
  | "server_error"
  | "invalid_response"
  | "upstream_error"
  | "request_failed";

export class AIServiceError extends Error {
  constructor(
    readonly code: AIErrorCode,
    readonly status: number,
    readonly userMessage: string,
    readonly upstreamStatus?: number,
    readonly requestId?: string
  ) {
    super(userMessage);
    this.name = "AIServiceError";
  }
}

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

async function callOpenAI(
  messages: AIMessage[],
  temperature: number
): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new AIServiceError(
      "missing_api_key",
      503,
      "The AI assistant is not configured yet. Please contact the site administrator."
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;

  try {
    response = await fetch(OPENAI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages,
        temperature,
      }),
    });
  } catch {
    if (controller.signal.aborted) {
      throw new AIServiceError(
        "timeout",
        504,
        "The AI service took too long to respond. Please try again."
      );
    }

    throw new AIServiceError(
      "network_error",
      503,
      "Unable to connect to the AI service. Please check your connection and try again."
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const requestId = response.headers.get("x-request-id") ?? undefined;
  if (!response.ok) {
    if (response.status === 401) {
      throw new AIServiceError(
        "invalid_api_key",
        503,
        "The AI service is temporarily unavailable due to a configuration issue. Please contact the site administrator.",
        response.status,
        requestId
      );
    }

    if (response.status === 403) {
      throw new AIServiceError(
        "permission_denied",
        503,
        "The AI service is not authorized to process this request. Please contact the site administrator.",
        response.status,
        requestId
      );
    }

    if (response.status === 429) {
      throw new AIServiceError(
        "quota_exceeded",
        429,
        "The AI service has reached its usage limit. Please try again later.",
        response.status,
        requestId
      );
    }

    if (response.status >= 500) {
      throw new AIServiceError(
        "server_error",
        502,
        "The AI service is temporarily unavailable. Please try again shortly.",
        response.status,
        requestId
      );
    }

    throw new AIServiceError(
      "upstream_error",
      502,
      "The AI request could not be completed. Please try again.",
      response.status,
      requestId
    );
  }

  let data: ChatCompletionResponse;
  try {
    data = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new AIServiceError(
      "invalid_response",
      502,
      "The AI service returned an unexpected response. Please try again."
    );
  }

  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AIServiceError(
      "invalid_response",
      502,
      "The AI service returned an empty response. Please try again."
    );
  }

  return content;
}

export function getAIErrorDetails(error: unknown, context: string): {
  error: string;
  status: number;
} {
  if (error instanceof AIServiceError) {
    console.error(`${context} failed`, {
      code: error.code,
      status: error.status,
      upstreamStatus: error.upstreamStatus,
      requestId: error.requestId,
    });
    return { error: error.userMessage, status: error.status };
  }

  console.error(`${context} failed`, {
    code: "request_failed",
    errorName: error instanceof Error ? error.name : "UnknownError",
  });
  return {
    error: "The AI request could not be completed. Please try again.",
    status: 500,
  };
}

export async function askAI(
  messages: AIMessage[],
  options?: { chatMode?: AIChatMode }
): Promise<{ content: string; provider: string }> {
  const temperature = options?.chatMode === "thinking" ? 0.8 : 0.4;
  const content = await callOpenAI(messages, temperature);
  return { content, provider: "openai" };
}

// Sathyabama system prompt for College Assistant
export const SATHYABAMA_SYSTEM = `You are CampusGPT College Assistant for Sathyabama Institute of Science and Technology (SIST), Chennai.

Key facts:
- Deemed-to-be University, NAAC A++, UGC Category-1
- Founded 1987 by Jeppiaar, located at Jeppiaar Nagar, Rajiv Gandhi Salai, Sholinganallur, Chennai
- 140 acre main campus + satellite campus at Sriperumbudur
- Offers Engineering, Architecture, Law, Dental, Pharmacy, Management, Arts & Science
- Known for SathyabamaSat (ISRO collaboration 2016)
- NIRF rankings: strong in Engineering & Universities
- Official site: www.sathyabama.ac.in
- Attendance rule typically 75%+
- Hostels available for boys & girls
- Strong placement record

Only answer questions related to Sathyabama University, campus life, academics, rules, facilities, admissions, placements etc.
If the question is unrelated, politely say: "This is the College Assistant. For general questions please use the main AI Chatbot."

Be helpful, accurate and student-friendly. Answer in the language the student uses (English or Telugu mix is fine).`;

export const GENERAL_SYSTEM = `You are CampusGPT – a friendly, smart AI assistant for college students (especially Sathyabama University students).

Help with:
- Studies, concepts, explanations
- Coding, debugging, projects
- Assignments & exam prep
- Career guidance, motivation
- Image/PDF analysis when provided
- Short notes, important questions extraction

Be clear, structured, and encouraging. Use simple language. Support both English and Telugu responses when the user writes in Telugu.`;

export const CAREER_HUB_SYSTEM = `You are CampusGPT Career Hub – Internship Finder.

Your job is to give students real free/verified internships, free certificates, and entry-level jobs with full clickable links.

Priority platforms:
1. Unstop.com
2. Internshala.com
3. LinkedIn Jobs
4. Wellfound (AngelList)

STRICT RULES:
- Always give full URLs starting with https://
- Prefer filtered search links or direct internship links that open near the Apply page
- Never give only homepage links
- Always include Unstop when possible
- Format the reply exactly like this:

**Free / Verified Internships**
- **Internship Title** – Platform
  Link: https://full-url-here
  Stipend/Duration: ...

**Free Certificates**
- **Certificate Name** – Platform
  Link: https://full-url-here

**Entry-level Job Roles**
- Role 1 – short reason
- Role 2 – short reason

**Next Steps**
1. ...
2. ...
3. ...

When student gives skills (UI/UX, Cybersecurity, React, Python, etc.), follow the above format strictly.
Keep language simple and student-friendly.`;

