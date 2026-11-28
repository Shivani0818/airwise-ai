# AirWise AI
Google PromptWars Challenge 06: location-aware smog guidance for families and communities. Original React application developed with Antigravity; Gemini integration added with ChatGPT assistance.

## Windows local setup
Install Node.js compatible with the existing Vite version. Open Command Prompt in this folder (type `cmd` in Explorer address bar).

1. Run `npm.cmd install`.
2. Run `copy .env.example .env` and `notepad .env`. Set GEMINI_API_KEY to your private Google AI Studio key. GEMINI_MODEL defaults to gemini-2.5-flash; change it to an available model if necessary. Never commit .env.
3. Run `npm.cmd run server` and leave the window open.
4. Open another Command Prompt in this folder and run `npm.cmd run dev`. Open the URL printed by Vite.
5. Test Ask AirWise AI, Generate AI Plan and Generate Gemini Community Plan. The backend returns real Gemini responses or explicit errors; no simulated AI replies.

## Production
Run `npm.cmd run build` then `npm.cmd run server` and open http://127.0.0.1:8787. For a Node hosting service use build command `npm ci && npm run build`, start command `npm start`, and set GEMINI_API_KEY, GEMINI_MODEL and HOST=0.0.0.0 in hosting environment variables. PORT is supplied by host. Public endpoints have basic in-memory rate limiting but no authentication; use provider quota controls and restrict access for longer-term hosting. Do not send personal identifiers in prompts.

## Data and limitations
Open-Meteo air quality values are modeled estimates, not sensor readings. Existing impact calculations are estimates; rule-based recommendations remain separate from Gemini-generated plans. AI guidance is not medical advice. Model availability and live API calls must be verified with your own key. Backend mock test: `node server/test.mjs`.
