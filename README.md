# CampusGPT – Your AI College Assistant

AI-powered web app for Sathyabama University students.

## Features

- **AI Chatbot** – General studies, coding, assignments, Image & PDF support
- **College Assistant** – Sathyabama specific info only
- **Resume Builder** – ATS score + JD tailoring
- **Mock Interview** – AI interviewer
- **Career Hub** – Genuine free internships & certificates

## Setup

```bash
cd campus-gpt
npm install
cp .env.example .env.local
# Add your API keys in .env.local
npm run dev
```

Open http://localhost:3000

## Tech

- Next.js 15/16 + Tailwind
- Multi AI: Grok → OpenAI → Gemini fallback
- Lucide icons

## Notes for Submission

- UI matches the provided design (sidebar, cards, chat)
- All major pages are navigable
- Real AI works after adding at least one API key
- Resume / Mock / Career have working UI + demo flow
