export const GEMINI_STATUS = {
  
  providerLabel: 'Gemini API',
  notice:
    'AI guidance is based on modeled outdoor data, not indoor measurements or medical advice.',
};

export function buildFamilyPlanRequest(profile, city, airQuality) {
  return {
    feature: 'family-routine-planner',
    
    endpoint: '/api/gemini/family-routine',
    context: {
      city: `${city.name}${city.country ? `, ${city.country}` : ''}`,
      modeledUsAqi: airQuality?.current?.usAqi ?? null,
      modeledPm25: airQuality?.current?.pm25 ?? null,
      modelTime: airQuality?.modelTime ?? null,
      household: {
        adults: profile.adults,
        children: profile.children,
        elderly: profile.elderly,
        dailyCommuteKm: profile.commuteKm,
        transportPreference: profile.transport,
        morningActivity: profile.morningActivity,
        eveningActivity: profile.eveningActivity,
        budgetTier: profile.budget,
      },
    },
  };
}

export function buildCommunityPlanRequest(profileType, config, city, airQuality) {
  return {
    feature: 'community-mode',
    
    endpoint: '/api/gemini/community-plan',
    context: {
      communityType: profileType,
      city: `${city.name}${city.country ? `, ${city.country}` : ''}`,
      modeledUsAqi: airQuality?.current?.usAqi ?? null,
      memberCount: config.memberCount,
      sharedTransportAdoptionPct: config.sharedTransitPct,
      focusArea: config.focusArea,
    },
  };
}

export function buildAssistantRequest(userMessage, city, airQuality) {
  return {
    
    endpoint: '/api/gemini/chat',
    promptPreview: {
      userMessage,
      location: city?.name || 'Unknown',
      modeledUsAqi: airQuality?.current?.usAqi ?? null,
      modeledPm25: airQuality?.current?.pm25 ?? null,
      modelTime: airQuality?.modelTime ?? null,
    },
  };
}

export async function requestGemini(payload) {
  const response = await fetch(payload.endpoint, {method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload), signal: AbortSignal.timeout(55000)});
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.reply) throw new Error(data.error || 'AI backend unavailable. Start the backend and try again.');
  return data.reply;
}
