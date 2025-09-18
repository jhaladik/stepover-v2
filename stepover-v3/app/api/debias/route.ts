import { NextRequest, NextResponse } from 'next/server';
import { SessionManager } from '@/lib/session/sessionManager';

interface DebiasRequest {
  query: string;
  probeAnswers?: Record<string, string>;
}

interface CleanFacts {
  actors: string[];
  actions: string[];
  numbers: string[];
  timeline: string[];
  current_state: string[];
}

interface Frames {
  loss: string;
  gain: string;
  neutral: string;
}

interface Narratives {
  hero: string;
  victim: string;
  villain: string;
  random: string;
}

export async function POST(request: NextRequest) {
  try {
    let { query, probeAnswers } = await request.json() as DebiasRequest;

    // Try to get session data for complete context
    const sessionId = SessionManager.getSessionId(request);
    const session = SessionManager.getLocalSession(sessionId);

    if (session) {
      console.log('Using session data for debiasing');
      query = query || session.query;

      // Build probe answers from session if not provided
      if (!probeAnswers && session.dimensions) {
        probeAnswers = {};
        Object.keys(session.dimensions).forEach(key => {
          probeAnswers![key] = session.dimensions[key].probe;
        });
      }
    }

    if (!query) {
      return NextResponse.json(
        { error: 'Missing query' },
        { status: 400 }
      );
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return NextResponse.json(
        { error: 'Cloudflare Workers AI not configured' },
        { status: 500 }
      );
    }

    const [cleanFacts, frames, narratives] = await Promise.all([
      extractCleanFacts(query, accountId, apiToken),
      generateFrames(query, accountId, apiToken),
      generateNarratives(query, accountId, apiToken)
    ]);

    return NextResponse.json({
      cleanFacts,
      frames,
      narratives,
      probeAnswers
    });

  } catch (error) {
    console.error('Debiasing error:', error);

    return NextResponse.json({
      cleanFacts: {
        actors: [],
        actions: [],
        numbers: [],
        timeline: [],
        current_state: []
      },
      frames: {
        loss: 'Potential losses involved',
        gain: 'Potential gains available',
        neutral: 'A decision to be made'
      },
      narratives: {
        hero: 'You face a challenge',
        victim: 'Circumstances affect you',
        villain: 'Your actions have consequences',
        random: 'Things happen'
      }
    });
  }
}

async function extractCleanFacts(
  query: string,
  accountId: string,
  apiToken: string
): Promise<CleanFacts> {
  const prompt = `
    Extract ONLY verifiable facts from this decision query.
    Remove ALL emotional language, interpretations, and judgments.

    Decision: "${query}"

    Return JSON with the core facts:
    {
      "actors": [who is involved - no adjectives],
      "actions": [what actions are being considered],
      "numbers": [any quantities, times, amounts mentioned],
      "timeline": [any time references],
      "current_state": [current situation - just facts]
    }

    Examples:

    Input: "Should I quit my toxic job to pursue my dream of starting a business?"
    Output: {
      "actors": ["self", "employer"],
      "actions": ["quit job", "start business"],
      "numbers": [],
      "timeline": [],
      "current_state": ["employed", "considering business"]
    }

    Input: "Should I forgive my ex who cheated on me 3 times?"
    Output: {
      "actors": ["self", "ex"],
      "actions": ["forgive", "not forgive"],
      "numbers": ["3"],
      "timeline": ["past events"],
      "current_state": ["separated", "decision pending"]
    }

    REMOVE all adjectives: toxic, dream, etc.
    REMOVE all judgments: cheated (use "was with others")
    KEEP only observable facts. Return valid JSON.`;

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'Extract only verifiable facts. Return valid JSON only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 200
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Cloudflare API error: ${response.status}`);
    }

    const data = await response.json();
    return parseJsonResponse(data.result?.response || '{}');
  } catch (error) {
    console.error('Fact extraction error:', error);
    return {
      actors: [],
      actions: [],
      numbers: [],
      timeline: [],
      current_state: []
    };
  }
}

async function generateFrames(
  query: string,
  accountId: string,
  apiToken: string
): Promise<Frames> {
  const prompt = `
    Decision: "${query}"

    Generate THREE different framings of this SPECIFIC decision:

    1. LOSS FRAME: Focus on what's being lost/threatened/risked
    2. GAIN FRAME: Focus on what's being gained/achieved/freed
    3. NEUTRAL FRAME: Just the facts without any emotional language

    IMPORTANT: Be SPECIFIC to the actual decision "${query}"
    DO NOT give generic answers.

    Example:
    Decision: "Should I quit my job to start a business?"

    {
      "loss": "You'll lose your stable income, health insurance, 401k matching, and the security of a regular paycheck. Starting a business has a 90% failure rate.",
      "gain": "You'll gain complete freedom over your time, unlimited earning potential, the ability to build something meaningful, and escape the corporate grind.",
      "neutral": "This involves leaving employment to start a business venture."
    }

    Now generate frames for: "${query}"
    Return valid JSON with specific loss, gain, and neutral frames.`;

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'Generate alternative frames for decisions. Return valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 150
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Cloudflare API error: ${response.status}`);
    }

    const data = await response.json();
    return parseFramesResponse(data.result?.response || '{}');
  } catch (error) {
    console.error('Frame generation error:', error);
    return {
      loss: 'Potential losses in this decision',
      gain: 'Potential gains from this decision',
      neutral: 'A decision to consider'
    };
  }
}

async function generateNarratives(
  query: string,
  accountId: string,
  apiToken: string
): Promise<Narratives> {
  const prompt = `
    Decision: "${query}"

    Generate FOUR different narrative interpretations of this SPECIFIC decision:

    1. HERO: User is the protagonist courageously facing a challenge
    2. VICTIM: User is suffering from circumstances beyond their control
    3. VILLAIN: User's own actions/choices created this situation
    4. RANDOM: Just random events with no causal story

    IMPORTANT: Be SPECIFIC to "${query}"
    Each narrative should tell a different story about the SAME decision.

    Example:
    Decision: "Should I confront my neighbor about the noise?"

    {
      "hero": "You're standing up for your rights and peace of mind after tolerating disruption for too long. This is about setting healthy boundaries.",
      "victim": "Your inconsiderate neighbor forces you into this uncomfortable position. You shouldn't have to deal with their lack of respect.",
      "villain": "You've been too passive-aggressive instead of addressing this earlier. Your avoidance created this tense situation.",
      "random": "A neighbor makes noise. You're considering talking to them. No deeper meaning."
    }

    Now generate narratives for: "${query}"
    Return valid JSON with specific hero, victim, villain, and random narratives.`;

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'Generate alternative narratives for decisions. Return valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 150
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Cloudflare API error: ${response.status}`);
    }

    const data = await response.json();
    return parseNarrativesResponse(data.result?.response || '{}');
  } catch (error) {
    console.error('Narrative generation error:', error);
    return {
      hero: 'You face this challenge',
      victim: 'Circumstances affect you',
      villain: 'Your choices have impact',
      random: 'Events unfold'
    };
  }
}

function parseJsonResponse(response: string): CleanFacts {
  try {
    const match = response.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      return {
        actors: Array.isArray(parsed.actors) ? parsed.actors : [],
        actions: Array.isArray(parsed.actions) ? parsed.actions : [],
        numbers: Array.isArray(parsed.numbers) ? parsed.numbers : [],
        timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
        current_state: Array.isArray(parsed.current_state) ? parsed.current_state : []
      };
    }
  } catch (error) {
    console.error('JSON parsing error:', error);
  }

  return {
    actors: [],
    actions: [],
    numbers: [],
    timeline: [],
    current_state: []
  };
}

function parseFramesResponse(response: string): Frames {
  try {
    const match = response.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      return {
        loss: parsed.loss || 'Potential losses',
        gain: parsed.gain || 'Potential gains',
        neutral: parsed.neutral || 'A decision'
      };
    }
  } catch (error) {
    console.error('Frames parsing error:', error);
  }

  return {
    loss: 'Potential losses in this decision',
    gain: 'Potential gains from this decision',
    neutral: 'A decision to consider'
  };
}

function parseNarrativesResponse(response: string): Narratives {
  try {
    const match = response.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      return {
        hero: parsed.hero || 'You face a challenge',
        victim: parsed.victim || 'Circumstances affect you',
        villain: parsed.villain || 'Your choices matter',
        random: parsed.random || 'Events happen'
      };
    }
  } catch (error) {
    console.error('Narratives parsing error:', error);
  }

  return {
    hero: 'You face this challenge',
    victim: 'Circumstances affect you',
    villain: 'Your choices have impact',
    random: 'Events unfold'
  };
}