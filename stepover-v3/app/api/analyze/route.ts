import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { EntropyVector, Verdict, Pattern } from '@/lib/physics/DecisionPhysics';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const { query, vector, verdict, pattern } = await request.json();

    // Validate input
    if (!query || !vector || !verdict || !pattern) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Build the prompt for GPT-4o-mini
    const systemPrompt = `You are a philosophical advisor analyzing decisions through multiple lenses.

IMMUTABLE VERDICT: ${verdict}
DETECTED PATTERN: ${pattern}
ENTROPY COORDINATES: [${vector.join(', ')}]

The entropy vector has already determined this is ${verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}.
Your role is to EXPLAIN (not decide) why these coordinates lead to ${verdict}.

Provide exactly 5 perspectives that support and explain this verdict:
1. Buddhist - Through attachment, suffering, and mindfulness
2. Stoic - Through virtue, control, and wisdom
3. Jungian - Through shadow, individuation, and the Self
4. Game Theory - Through payoffs, strategies, and equilibrium
5. Evolutionary - Through adaptive behavior and survival

Each perspective should:
- Be specific to the user's situation
- Reference the detected ${pattern} pattern
- Support the ${verdict} verdict
- Be 2-3 sentences maximum
- Sound wise and insightful`;

    const userPrompt = `Decision: "${query}"

Based on the entropy analysis showing ${pattern} pattern, explain why this is clearly a ${verdict === 'stepOver' ? 'STEP OVER (avoid/release)' : 'PICK UP (engage/act)'} situation.

Return a JSON object with exactly these keys:
{
  "buddhist": "perspective text",
  "stoic": "perspective text",
  "jungian": "perspective text",
  "gameTheory": "perspective text",
  "evolutionary": "perspective text"
}`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 800,
      response_format: { type: 'json_object' }
    });

    const perspectives = JSON.parse(completion.choices[0].message.content || '{}');

    // Add confidence scores (mock for now, could be calculated)
    const enhancedPerspectives = {
      buddhist: {
        text: perspectives.buddhist || 'This moment reveals the nature of attachment.',
        accuracy: Math.floor(Math.random() * 15) + 80
      },
      stoic: {
        text: perspectives.stoic || 'Focus on what is within your control.',
        accuracy: Math.floor(Math.random() * 15) + 80
      },
      jungian: {
        text: perspectives.jungian || 'Your unconscious speaks through this pattern.',
        accuracy: Math.floor(Math.random() * 15) + 75
      },
      gameTheory: {
        text: perspectives.gameTheory || 'The optimal strategy is clear.',
        accuracy: Math.floor(Math.random() * 15) + 85
      },
      evolutionary: {
        text: perspectives.evolutionary || 'Your instincts guide you correctly here.',
        accuracy: Math.floor(Math.random() * 15) + 78
      }
    };

    return NextResponse.json({
      perspectives: enhancedPerspectives,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      verdict,
      pattern
    });

  } catch (error) {
    console.error('OpenAI API error:', error);

    // Return generic fallback perspectives if API fails
    return NextResponse.json({
      perspectives: {
        buddhist: {
          text: 'This moment reveals the nature of attachment. Release what no longer serves you.',
          accuracy: 85
        },
        stoic: {
          text: 'Focus on what is within your control. Accept what you cannot change.',
          accuracy: 82
        },
        jungian: {
          text: 'Your unconscious speaks through this pattern. Listen to your inner wisdom.',
          accuracy: 78
        },
        gameTheory: {
          text: 'Analyze the payoff matrix. Consider all possible outcomes before acting.',
          accuracy: 90
        },
        evolutionary: {
          text: 'Your instincts evolved for survival. Trust the wisdom of your intuition.',
          accuracy: 80
        }
      },
      model: 'fallback',
      error: 'Using fallback perspectives'
    });
  }
}