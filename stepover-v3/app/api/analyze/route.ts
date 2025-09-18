import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { EntropyVector, Verdict, Pattern } from '@/lib/physics/DecisionPhysics';
import { SessionManager } from '@/lib/session/sessionManager';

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

    let { query, vector, verdict, pattern, probeAnswers } = await request.json();

    // Try to get session data for more complete context
    const sessionId = SessionManager.getSessionId(request);
    const session = SessionManager.getLocalSession(sessionId);

    if (session) {
      // Use session data if available (more complete)
      console.log('Using session data for analysis');
      query = query || session.query;
      vector = session.adjustedVector || vector;

      // Build probe answers from session dimensions
      if (!probeAnswers && session.dimensions) {
        probeAnswers = {};
        Object.keys(session.dimensions).forEach(key => {
          probeAnswers[key] = session.dimensions[key].probe;
        });
      }
    }

    // Validate input
    if (!query || !vector || !verdict || !pattern) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Call debias API if probe answers available
    let debiasData = null;
    if (probeAnswers) {
      try {
        const debiasResponse = await fetch(`${request.nextUrl.origin}/api/debias`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, probeAnswers })
        });

        if (debiasResponse.ok) {
          debiasData = await debiasResponse.json();
        }
      } catch (error) {
        console.error('Debias API error:', error);
      }
    }

    // Build enhanced prompt with debiasing data
    const systemPrompt = `You are a philosophical advisor analyzing decisions through multiple lenses.

IMMUTABLE VERDICT FROM ENTROPY: ${verdict}
DETECTED PATTERN: ${pattern}
VALIDATED ENTROPY COORDINATES: [${vector.join(', ')}]
${debiasData ? `
CLEAN FACTS (all emotional language removed):
${JSON.stringify(debiasData.cleanFacts || {})}

FRAME INDEPENDENCE PROOF - Same facts, different framings:
• Loss frame: "${debiasData.frames?.loss || 'N/A'}"
• Gain frame: "${debiasData.frames?.gain || 'N/A'}"
• Neutral frame: "${debiasData.frames?.neutral || 'N/A'}

NARRATIVE INDEPENDENCE PROOF - Same facts, different stories:
• Hero narrative: "${debiasData.narratives?.hero || 'N/A'}"
• Victim narrative: "${debiasData.narratives?.victim || 'N/A'}"
• Villain narrative: "${debiasData.narratives?.villain || 'N/A'}"
• Random narrative: "${debiasData.narratives?.random || 'N/A'}"

CRITICAL: ALL framings and ALL narratives must lead to ${verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}.
This proves the verdict is determined by entropy coordinates, NOT by how the story is told.
` : ''}

The entropy vector has mathematically determined this is ${verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}.
Your role is to PROVE why ALL framings inevitably lead to ${verdict}.
${debiasData ? `
You MUST show that:
1. The loss frame leads to ${verdict}
2. The gain frame ALSO leads to ${verdict}
3. The hero story leads to ${verdict}
4. The victim story ALSO leads to ${verdict}
5. Even the random interpretation leads to ${verdict}

This demonstrates the verdict is frame-independent and narrative-independent.` : ''}

Provide exactly 5 perspectives that support and explain this verdict:
1. Buddhist - Through attachment, suffering, and mindfulness
2. Stoic - Through virtue, control, and wisdom
3. Jungian - Through shadow, individuation, and the Self
4. Game Theory - Through payoffs, strategies, and equilibrium
5. Evolutionary - Through adaptive behavior and survival

Each perspective should:
- Use ONLY the clean facts, not emotional interpretations
- Show why ALL framings lead to ${verdict}
- Reference the detected ${pattern} pattern
- Be 2-3 sentences maximum
- Prove frame independence`;

    const userPrompt = `Decision: "${query}"

The entropy coordinates [${vector.join(', ')}] reveal ${pattern} pattern.
${debiasData ? `
Regardless of framing (loss/gain/neutral) or narrative (hero/victim/villain/random),
ALL interpretations lead to the same conclusion: ${verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}.

Prove this frame independence by showing how each perspective reaches ${verdict} regardless of how the story is told.` : `
Explain why this is clearly a ${verdict === 'stepOver' ? 'STEP OVER (avoid/release)' : 'PICK UP (engage/act)'} situation.`}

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