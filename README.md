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
# Add your OpenAI API key in .env.local
npm run dev
```

Open http://localhost:3000

## Tech

- Next.js 15/16 + Tailwind
- OpenAI API with the gpt-4o-mini model
- Lucide icons

## Notes for Submission

- UI matches the provided design (sidebar, cards, chat)
- All major pages are navigable
- AI features work after setting `OPENAI_API_KEY` in `.env.local`
- Resume / Mock / Career have working UI + demo flow
