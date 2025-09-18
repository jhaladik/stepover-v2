/**
 * Cloudflare Workers function for debiasing using AI binding
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { query, probeAnswers } = await request.json();

    if (!query) {
      return Response.json(
        { error: 'Missing query' },
        { status: 400 }
      );
    }

    // Run all debiasing operations in parallel
    const [cleanFacts, frames, narratives] = await Promise.all([
      extractCleanFacts(query, env),
      generateFrames(query, env),
      generateNarratives(query, env)
    ]);

    return Response.json({
      cleanFacts,
      frames,
      narratives,
      probeAnswers
    });

  } catch (error) {
    console.error('Debiasing error:', error);

    // Return fallback data
    return Response.json({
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
      },
      probeAnswers
    });
  }
}

async function extractCleanFacts(query, env) {
  const prompt = `
    Extract ONLY verifiable facts from this text.
    Remove ALL emotional language, interpretations, and judgments.

    Text: "${query}"

    Return JSON:
    {
      "actors": [roles without adjectives],
      "actions": [what happened, not why],
      "numbers": [all quantities, times, amounts],
      "timeline": [when things happened],
      "current_state": [what IS, not what SHOULD BE]
    }

    Examples:

    Input: "My toxic narcissistic ex who destroyed my life texted 'hey' at 2am"
    Output: {
      "actors": ["ex"],
      "actions": ["sent text"],
      "numbers": ["2am"],
      "timeline": ["recently"],
      "current_state": ["received message"]
    }

    Input: "My amazing boss unfairly rejected my brilliant proposal after 2 weeks"
    Output: {
      "actors": ["boss"],
      "actions": ["rejected proposal"],
      "numbers": ["2 weeks"],
      "timeline": ["after 2 weeks"],
      "current_state": ["proposal rejected"]
    }

    REMOVE all adjectives: toxic, amazing, unfair, brilliant
    REMOVE all interpretations: destroyed my life, unfairly
    KEEP only facts. Return valid JSON.`;

  try {
    const response = await env.AI.run(
      '@cf/meta/llama-3-8b-instruct',
      {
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
      }
    );

    return parseJsonResponse(response.response || '{}');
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

async function generateFrames(query, env) {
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
    const response = await env.AI.run(
      '@cf/meta/llama-3-8b-instruct',
      {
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
      }
    );

    return parseFramesResponse(response.response || '{}');
  } catch (error) {
    console.error('Frame generation error:', error);
    return {
      loss: 'Potential losses in this decision',
      gain: 'Potential gains from this decision',
      neutral: 'A decision to consider'
    };
  }
}

async function generateNarratives(query, env) {
  const prompt = `
    Decision: "${query}"

    Generate FOUR different narratives for this decision:

    1. HERO: User is protagonist overcoming challenge
    2. VICTIM: User is suffering from others' actions
    3. VILLAIN: User caused this situation
    4. RANDOM: No deeper meaning, just events

    Example:
    Decision: "Should I take the promotion?"

    {
      "hero": "You've earned this through hard work and dedication",
      "victim": "They're forcing more responsibility on you",
      "villain": "Your ambition might hurt team dynamics",
      "random": "A promotion opportunity appeared"
    }

    Return valid JSON with hero, victim, villain, and random narratives.`;

  try {
    const response = await env.AI.run(
      '@cf/meta/llama-3-8b-instruct',
      {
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
      }
    );

    return parseNarrativesResponse(response.response || '{}');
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

function parseJsonResponse(response) {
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

function parseFramesResponse(response) {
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

function parseNarrativesResponse(response) {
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