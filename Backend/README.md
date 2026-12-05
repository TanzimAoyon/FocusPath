# focuspath-backend-Prototype

## Setup

1. Create a Google AI Studio API key at https://aistudio.google.com/apikey
2. Add it to `Backend/.env`:
   `GEMINI_API_KEY=your_google_ai_studio_key`
3. Keep `SUPABASE_URL`, `SUPABASE_KEY`, and `GEMINI_API_KEY` on the backend only.
4. Run:
   `npm install`
   `npm start`

The roadmap endpoint is `POST /api/ai/roadmap` with JSON:
`{"title":"Learn Python","why":"Build a portfolio and automation skills"}`