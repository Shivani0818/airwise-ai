
import {
  describe, it, expect, vi, beforeEach, afterEach
} from 'vitest';

import {
  buildFamilyPlanRequest,
  buildCommunityPlanRequest,
  buildAssistantRequest,
  requestGemini
} from '../src/services/geminiPlaceholderService.js';

const city = { name: 'Delhi', country: 'India' };

const airQuality = {
  current: { usAqi: 250, pm25: 120 },
  modelTime: '2026-11-29T12:00'
};

const mockFetch = vi.fn();

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal('fetch', mockFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Personalized Gemini requests', () => {
  it('includes household and pollution context', () => {
    const request = buildFamilyPlanRequest({
      adults: 2,
      children: 1,
      elderly: 1,
      commuteKm: 10,
      budget: 'low'
    }, city, airQuality);

    expect(request.endpoint).toBe('/api/gemini/family-routine');
    expect(request.context.city).toBe('Delhi, India');
    expect(request.context.modeledUsAqi).toBe(250);
    expect(request.context.household.children).toBe(1);
    expect(request.context.household.budgetTier).toBe('low');
  });

  it('handles unavailable air quality data', () => {
    const request = buildFamilyPlanRequest({}, city, null);
    expect(request.context.modeledUsAqi).toBeNull();
    expect(request.context.modeledPm25).toBeNull();
  });

  it('includes community-specific configuration', () => {
    const request = buildCommunityPlanRequest('school', {
      memberCount: 100,
      sharedTransitPct: 40,
      focusArea: 'transport'
    }, city, airQuality);

    expect(request.endpoint).toBe('/api/gemini/community-plan');
    expect(request.context.communityType).toBe('school');
    expect(request.context.memberCount).toBe(100);
    expect(request.context.sharedTransportAdoptionPct).toBe(40);
  });

  it('includes user prompt and location context', () => {
    const request = buildAssistantRequest(
      'How can I reduce indoor pollution?',
      city,
      airQuality
    );

    expect(request.endpoint).toBe('/api/gemini/chat');
    expect(request.promptPreview.userMessage)
      .toBe('How can I reduce indoor pollution?');
    expect(request.promptPreview.location).toBe('Delhi');
    expect(request.promptPreview.modeledUsAqi).toBe(250);
  });

  it('handles missing location and pollution data', () => {
    const request = buildAssistantRequest('Help', null, null);
    expect(request.promptPreview.location).toBe('Unknown');
    expect(request.promptPreview.modeledUsAqi).toBeNull();
  });

  it('produces different requests for different prompts', () => {
    const first = buildAssistantRequest('Free solutions', city, airQuality);
    const second = buildAssistantRequest('HEPA solutions', city, airQuality);
    expect(first.promptPreview).not.toEqual(second.promptPreview);
  });
});

describe('Gemini API client', () => {
  const payload = buildAssistantRequest('Help', city, airQuality);

  it('returns successful AI response', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ reply: 'Use HEPA filtration.' })
    });

    expect(await requestGemini(payload))
      .toBe('Use HEPA filtration.');

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('/api/gemini/chat');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual(payload);
    expect(options.headers['Content-Type']).toBe('application/json');
  });

  it('handles backend errors', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Service unavailable' })
    });

    await expect(requestGemini(payload))
      .rejects.toThrow('Service unavailable');
  });

  it('rejects empty AI responses', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({})
    });

    await expect(requestGemini(payload))
      .rejects.toThrow(/AI backend unavailable/);
  });

  it('handles malformed JSON', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => { throw new SyntaxError('Invalid JSON'); }
    });

    await expect(requestGemini(payload))
      .rejects.toThrow(/AI backend unavailable/);
  });

  it('handles network failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));
    await expect(requestGemini(payload))
      .rejects.toThrow('Network error');
  });

  it('handles request timeout', async () => {
    mockFetch.mockRejectedValue(new DOMException(
      'Request timed out', 'TimeoutError'
    ));

    await expect(requestGemini(payload))
      .rejects.toMatchObject({ name: 'TimeoutError' });
  });
});
