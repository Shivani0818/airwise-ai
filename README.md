# 🌿 AirWise AI
### Breathe Smarter. Live Greener.

A GenAI-powered environmental assistant that transforms air quality data into personalized, actionable and sustainable everyday decisions for families and communities.

**Google PromptWars — Virtual Challenge 06**

[Live Application](https://airwise-ai-otel.onrender.com/) | [Source Code](https://github.com/Shivani0818/airwise-ai)

## The Problem

Millions of people experience severe winter smog and urban air pollution. While conventional AQI dashboards tell users how polluted their surroundings are, they often fail to explain what individuals can do about it.

Families need practical, affordable and personalized recommendations that protect their health while reducing their environmental footprint.

## Our Solution

AirWise AI bridges the gap between environmental data and everyday action through generative AI, interactive simulations and personalized recommendations.

## Key Features

| Feature | Description |
|---|---|
| Air Quality Dashboard | Location-specific modeled AQI, pollutant concentrations and trends. |
| Family Routine Planner | Personalized daily routines based on household needs and outdoor air quality. |
| Indoor Air Advisor | Budget-conscious indoor air quality recommendations. |
| Sustainable Swaps | Environmentally responsible alternatives to everyday activities. |
| Impact Simulator | Interactive estimates of the environmental impact of lifestyle choices. |
| Community Mode | Actionable recommendations for schools, residential societies and communities. |
| AirWise AI Assistant | Gemini-powered contextual environmental guidance. |

## Technology Stack

- React.js
- Vite
- Node.js
- Google Gemini API
- Open-Meteo air quality data
- Recharts
- Lucide React
- GitHub
- Render

## What Makes AirWise AI Different?

- Goes beyond displaying AQI by recommending practical actions.
- Considers location, household requirements and budget.
- Explains the reasoning behind environmental recommendations.
- Distinguishes personal pollution exposure from emissions reduction.
- Combines generative AI with deterministic calculations and rule-based recommendations.
- Extends individual sustainability efforts to community-level action.

## Run Locally

Clone the repository:

```bash
git clone https://github.com/Shivani0818/airwise-ai.git
cd airwise-ai
npm install
```

Create a `.env` file using `.env.example` and configure your Gemini API key and supported model.

Start the backend:

```bash
npm run server
```

In a separate terminal, start the frontend:

```bash
npm run dev
```

## Responsible AI and Data Transparency

AirWise AI distinguishes modeled outdoor air quality data from direct indoor measurements. Environmental impact calculations are estimates rather than guaranteed outcomes.

AI-generated recommendations are informational and do not replace professional medical or environmental advice.

API credentials are managed on the server and are not exposed through frontend configuration.

## Deployment

The application is publicly hosted on Render.

As the application uses a free hosting instance, the initial request after inactivity may take approximately one minute or longer.

## Future Scope

- Real-time indoor air quality sensor integration
- Multilingual environmental guidance
- Personalized pollution alerts
- Historical household sustainability tracking
- Expanded community collaboration

## Vision

Empowering every household to make informed environmental decisions — one breath, one habit and one sustainable choice at a time.

**Built for Google PromptWars Virtual Challenge 06.**
