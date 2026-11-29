# 🌿 AirWise AI

### Breathe Smarter. Live Greener.

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933)
![Deployment](https://img.shields.io/badge/Deployment-Render-success)

**Google PromptWars | Virtual Challenge 06**

🚀 [Launch Live Application](https://airwise-ai-otel.onrender.com/)

> Turning air quality data into personalized, sustainable everyday decisions.

---

## 🌍 Problem Statement

Severe winter smog and urban air pollution affect millions
of families worldwide.

Traditional air quality dashboards display pollution levels
but often fail to provide personalized, practical guidance
on how people can protect themselves and reduce their
environmental footprint.

AirWise AI aims to bridge this gap.

## 💡 Our Solution

AirWise AI is a GenAI-powered environmental assistant
that helps families and communities navigate air pollution
through personalized recommendations, sustainable lifestyle
alternatives and interactive environmental impact simulations.

Powered by Google Gemini, AirWise AI transforms environmental
data into meaningful everyday actions.

## ✨ Key Features

| Feature | Description |
|---|---|
| 📊 Air Quality Dashboard | Location-specific modeled AQI, pollutant concentrations and hourly trends. |
| 👨‍👩‍👧 Family Routine Planner | Personalized daily routines based on household needs and outdoor air quality. |
| 🏠 Indoor Air Advisor | Practical recommendations based on room conditions, ventilation, cooking habits and budget. |
| 🌱 Sustainable Swaps | Environmentally responsible alternatives to everyday activities. |
| 📈 Impact Simulator | Interactive estimates of environmental savings from lifestyle changes. |
| 🏫 Community Mode | Action plans for schools, residential societies and communities. |
| 🤖 AI Assistant | Context-aware environmental guidance powered by Google Gemini. |

## 🧠 How Generative AI Is Used

Google Gemini helps AirWise AI:

- Generate personalized daily routines.
- Provide location-aware environmental recommendations.
- Explain the reasoning behind suggested actions.
- Suggest affordable and sustainable alternatives.
- Generate community-level action plans.
- Answer environmental questions using contextual information.

AirWise AI combines generative AI with rule-based
recommendations and deterministic impact calculations.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Families and Communities] --> B[React and Vite Frontend]

    B --> C[Air Quality Dashboard]
    B --> D[Family Routine Planner]
    B --> E[Indoor Air Advisor]
    B --> F[Sustainable Swaps]
    B --> G[Impact Simulator]
    B --> H[Community Mode]
    B --> I[AI Assistant]

    B <--> J[Open-Meteo API]

    D <--> K[Node.js Backend]
    H <--> K
    I <--> K

    K <--> L[Google Gemini API]

    M[GitHub Repository] --> N[Render Deployment]
    N --> B
    N --> K
```

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js |
| Generative AI | Google Gemini API |
| Environmental Data | Open-Meteo |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Version Control | GitHub |
| Deployment | Render |
| AI-Assisted Development | Google Antigravity, ChatGPT |

## 🎯 What Makes AirWise AI Different?

- Actionable guidance beyond conventional AQI dashboards.
- Location-aware environmental recommendations.
- Household and budget-based personalization.
- Affordable indoor air quality strategies.
- Interactive environmental impact estimates.
- Community-level sustainability recommendations.
- Explanations behind recommended actions.
- Responsive desktop and mobile interface.
- Secure server-side Gemini API integration.

## 🌱 Alignment with UN Sustainable Development Goals

AirWise AI supports the objectives of:

- SDG 3 — Good Health and Well-being
- SDG 11 — Sustainable Cities and Communities
- SDG 12 — Responsible Consumption and Production
- SDG 13 — Climate Action

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### Installation

```bash
git clone https://github.com/Shivani0818/airwise-ai.git
cd airwise-ai
npm install
```

### Environment Configuration

Create a `.env` file using `.env.example`.

Configure the following environment variables:

```env
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Never commit your actual API key to GitHub.

### Start the Backend

```bash
npm run server
```

### Start the Frontend

Open a separate terminal:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Production Build

```bash
npm run build
npm start
```

## 🔒 Responsible AI and Data Transparency

- Outdoor air quality information is based on modeled data.
- Indoor air quality is not directly measured.
- Environmental impact calculations are estimates.
- Exposure reduction and emissions reduction are distinct concepts.
- AI-generated guidance does not replace professional medical advice.
- API credentials are managed securely on the backend.

## 📱 Responsive Design

AirWise AI supports desktop and mobile devices, allowing
users to access environmental guidance wherever they are.

## 🌐 Live Deployment

https://airwise-ai-otel.onrender.com/

The application is hosted on Render's free tier.
The first request after inactivity may take approximately
one minute or longer.

AI responses are subject to Gemini API availability
and usage limits.

## 🔮 Future Enhancements

- Real-time indoor air quality sensor integration.
- Multilingual AI assistance.
- Personalized pollution alerts.
- Historical sustainability tracking.
- Community collaboration and participation.
- Personalized environmental impact reports.

## 🏆 Competition

Built for Google PromptWars Virtual Challenge 06.

Developed using Google Antigravity with additional
development and debugging assistance from ChatGPT.

## 💚 Our Vision

Empowering every household to make informed environmental
decisions — one breath, one habit and one sustainable
choice at a time.

---

### AirWise AI — Breathe Smarter. Live Greener. 🌿


## Automated Testing & Quality Assurance

AirWise AI includes 74 automated tests covering AQI calculations, environmental impact, API integration, invalid inputs, and error handling.

### Test Results

| Metric | Result |
|---|---|
| Automated tests | 74/74 passed |
| Test suites | 4/4 passed |
| Statement coverage | 100% |
| Branch coverage | 92.43% |
| Function coverage | 100% |
| Line coverage | 100% |

Coverage applies to the tested utility and service modules.

### Running Tests

- `npm test` - Run automated tests.
- `npm run test:server` - Run backend tests.
- `npm run test:all` - Run all tests.
- `npm run test:coverage` - Generate coverage reports.

External API responses are mocked to avoid consuming API credits.

GitHub Actions is configured for automated testing, coverage reporting and production build validation.


## Performance, Code Quality and Security Improvements

- Implemented route-based lazy loading across all six application modules.
- Reduced the largest JavaScript bundle from 802.52 KB to 391.91 KB, a 51.16% reduction.
- Eliminated all lint warnings and errors.
- Refactored React context and hooks for improved maintainability.
- Improved asynchronous request cancellation and state management.
- Added HTTP security headers to prevent MIME sniffing and clickjacking.
- Verified malformed JSON, oversized requests, unsupported HTTP methods and missing request context handling.
- Verified API response cache prevention.
- Expanded automated testing to 74 unit tests and 11 mocked backend checks.
- Enforced strict lint validation through GitHub Actions.
- Completed manual regression testing across all six application modules.


