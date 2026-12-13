# CONVERA AI

**Many agents. One intelligence.**

Ask a research question and six AI agents work on it together: one plans, two go searching (the web and scholarly papers), one pulls out the claims, one checks them against each other, and one writes the report. You watch each step happen live.

**Live site:** https://convera-ai-nine.vercel.app
(No account needed. Open it and use *Try it now*. The server sleeps when nobody is around, so the very first request can take a few seconds.)

![Home page](docs/home.jpg)

## What it does

- Splits your question into smaller searchable questions
- Reads web pages and academic papers (Wikipedia, OpenAlex, and Tavily when a key is set)
- Pulls out factual claims and marks each one as backed by two or more sources, or by a single source
- Writes a structured report with inline citations, and says plainly what is uncertain
- Streams every step to the page as it happens, so you can see what each agent is doing

![Try it now](docs/try-it.jpg)

## Features

- **Try it without signing up.** Rate limited to a few questions per hour per visitor.
- **Accounts.** Email and password through Supabase Auth, with each user's data kept separate by row-level security.
- **Dashboard.** Research history, saved reports, a sources explorer and settings.
- **Day and night themes**, responsive down to phone width.
- **Security basics.** Security headers, request size limits, rate limiting, a strict content security policy, and a startup check that refuses to run in production with a weak secret.

![Dashboard](docs/dashboard.jpg)

![Report](docs/report.jpg)

## Built with

| Part | Tools |
|---|---|
| Frontend | React 18, TypeScript, Vite 7, Tailwind CSS 4, daisyUI, Framer Motion |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| AI | Groq (Llama 3.3 70B) or Google Gemini, chosen by an environment setting |
| Search | Wikipedia, OpenAlex, Tavily |
| Database and auth | Supabase (Postgres) |
| Hosting | Vercel (frontend), Render (backend) |

## How the pieces fit

```
Browser (Vercel)  ->  FastAPI (Render)  ->  Groq or Gemini
        |                  |
        |                  +->  Wikipedia / OpenAlex / Tavily
        v
   Supabase (auth + Postgres)
```

The "Try it now" endpoint streams server-sent events: one event per agent step, then the report text token by token.

## Run it on your own machine

You need Node 20+ and Python 3.11.

**Frontend**

```bash
npm install
cp .env.example .env      # fill in your Supabase URL and publishable key
npm run dev               # http://localhost:5173
```

**Backend**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # add your own keys
python -m uvicorn app.main:app --reload    # http://localhost:8000
```

Set at least one of `GROQ_API_KEY` or `GEMINI_API_KEY` in `backend/.env`. `TAVILY_API_KEY` is optional. Check `http://localhost:8000/health` to confirm the server is up.

The SQL files for the database tables are in `supabase/migrations`. Run them in the Supabase SQL editor.

**Never commit your `.env` files or keys.** They are already listed in `.gitignore`.

## Deploying

- **Backend on Render:** root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, Python 3.11. Set `ENVIRONMENT=production`, a long random `JWT_SECRET`, your `DATABASE_URL` (the Supabase session pooler string), your AI keys, and `CORS_ORIGINS` set to your frontend address.
- **Frontend on Vercel:** Vite preset. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_API_URL`. The included `vercel.json` makes page links work on refresh.

## Honest limits

- The public demo is the fully working part. The signed-in research pipeline is only partly connected to the agents.
- The free hosting plans are slow to wake up after a quiet period.
- Answers come from a language model plus a handful of search results, so treat them as a starting point and check the sources.
- The Privacy and Terms pages are plain-language text, not legal advice.

## What I'd do next

Connect the signed-in pipeline to the same agents, add email confirmation with a proper mail service, and add a test set that scores answers against known questions.

## Author

Nitish Kumar, final-year B.Tech student (Data science).
[GitHub](github.com/nitish-115) · [LinkedIn](linkedin.com/in/nitish-kumar-0763406s)