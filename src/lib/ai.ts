/**
 * Multi-provider AI service
 * Order: Gemini → OpenAI → Grok
 * Add your keys in .env.local
 */

export type AIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type Provider = "grok" | "openai" | "gemini";

async function callGrok(messages: AIMessage[], temperature = 0.5): Promise<string> {
  const key = process.env.GROK_API_KEY;
  if (!key) throw new Error("GROK_API_KEY missing");

  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "grok-2-latest",
      messages,
      temperature,
      stream: false,
    }),
  });

  if (!res.ok) throw new Error(`Grok error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "No response from Grok";
}

async function callOpenAI(messages: AIMessage[], temperature = 0.5): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY missing");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "No response from OpenAI";
}

async function callGemini(messages: AIMessage[], temperature = 0.5): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const systemInstruction = messages.find((m) => m.role === "system")?.content;

  // Use confirmed working models, placing the fastest/most stable first.
  const models = [
    "gemini-3.5-flash",        // very fast (~2s)
    "gemini-3.6-flash",        // fast, but sometimes hits 429 or takes >8s
    "gemini-3.5-flash-lite",   // fallback
  ];

  let lastError = "";
  for (const model of models) {
    // 12s timeout: enough to reply, but doesn't hang forever
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents,
            systemInstruction: systemInstruction
              ? { parts: [{ text: systemInstruction }] }
              : undefined,
            generationConfig: { temperature },
          }),
        }
      );

      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      } else {
        lastError = `Gemini (${model}) error: ${res.status}`;
      }
    } catch (e: any) {
      clearTimeout(timeoutId);
      lastError = e.name === "AbortError" ? `Gemini (${model}) timed out` : e.message;
    }
  }

  throw new Error(lastError || "All Gemini models failed");
}

const providers: { name: Provider; fn: (m: AIMessage[], temp: number) => Promise<string> }[] =
  [
    { name: "gemini", fn: callGemini },
    { name: "openai", fn: callOpenAI },
    { name: "grok", fn: callGrok },
  ];

/**
 * Ask AI with automatic fallback
 * chatMode "fast"     → temperature 0.4 (snappy, concise)
 * chatMode "thinking" → temperature 0.8 (more exploration, depth)
 */
export async function askAI(
  messages: AIMessage[],
  options?: { preferred?: Provider; chatMode?: "fast" | "thinking" }
): Promise<{ content: string; provider: string }> {
  const temperature = options?.chatMode === "thinking" ? 0.8 : 0.4;

  const order = options?.preferred
    ? [
        providers.find((p) => p.name === options.preferred)!,
        ...providers.filter((p) => p.name !== options.preferred),
      ]
    : providers;

  const errors: string[] = [];

  for (const provider of order) {
    try {
      const content = await provider.fn(messages, temperature);
      return { content, provider: provider.name };
    } catch (err: any) {
      errors.push(`${provider.name}: ${err.message}`);
      console.warn(`Provider ${provider.name} failed:`, err.message);
    }
  }

  throw new Error(
    `All AI providers failed.\n${errors.join("\n")}\n\nPlease check your API keys in .env.local`
  );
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

