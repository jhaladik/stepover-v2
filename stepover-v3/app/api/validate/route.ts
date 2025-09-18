import { NextRequest, NextResponse } from 'next/server';
import { SessionManager } from '@/lib/session/sessionManager';

interface ValidationRequest {
  dimension: string;
  userChoice: string;
  validationText: string;
  sessionId?: string;
  query?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { dimension, userChoice, validationText, query } = await request.json() as ValidationRequest;

    // Get or create session
    const sessionId = SessionManager.getSessionId(request);
    let session = SessionManager.getLocalSession(sessionId);

    if (!session) {
      session = SessionManager.createSession(sessionId, query);
    }

    if (query) {
      session.query = query;
    }

    if (!dimension || !userChoice || !validationText) {
      return NextResponse.json(
        { error: 'Missing required fields' },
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

    const prompt = getValidationPrompt(dimension, userChoice, validationText);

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
              content: 'You are a validation system that detects contradictions between user choices and their explanations. Return ONLY a number between 0 and 1.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 50
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Cloudflare API error: ${response.status}`);
    }

    const data = await response.json();

    // Log for debugging
    console.log('Llama response:', data.result?.response);

    // If we don't get a response, it's a validation failure, not neutral
    if (!data.result?.response) {
      // Return null to indicate validation couldn't be performed
      return NextResponse.json({
        validationScore: null,
        dimension,
        adjusted: false,
        error: 'No response from validation model'
      });
    }

    const validationScore = parseValidationScore(data.result.response);
    const adjusted = validationScore < 0.3;

    // Update session with validation result
    const dimensionValue = getDimensionValue(userChoice);
    SessionManager.updateDimension(session, dimension, {
      choice: userChoice,
      value: dimensionValue,
      probe: validationText,
      validationScore,
      adjusted
    });

    // Save session
    SessionManager.saveLocalSession(session);

    // Create response with session cookie
    const responseData = NextResponse.json({
      validationScore,
      dimension,
      adjusted,
      sessionId,
      raw: data.result.response // Include raw response for debugging
    });

    // Set session cookie
    responseData.cookies.set('stepover_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 3600 // 1 hour
    });

    return responseData;

  } catch (error) {
    console.error('Validation error:', error);
    // Don't hide errors with fake success - return null to indicate failure
    return NextResponse.json(
      {
        validationScore: null,
        dimension: '',
        adjusted: false,
        error: error instanceof Error ? error.message : 'Unknown validation error'
      },
      { status: 200 } // Keep 200 to not break frontend, but include error field
    );
  }
}

function getValidationPrompt(dimension: string, userChoice: string, validationText: string): string {
  const prompts: Record<string, string> = {
    lossFrame: `User claims: "${userChoice}"
User writes: "${validationText}"

If the text contradicts the claim (e.g., claims major loss but describes minor issue), return 0.3
If the text strongly confirms the claim, return 0.9
Return ONLY a number.`,

    uncertainty: `User claims: "${userChoice}"
User predicts: "${validationText}"

If they claim uncertainty but give specific predictions, return 0.2
If they claim certainty but express doubt, return 0.3
If text confirms claim, return 0.9
Return ONLY a number.`,

    timeHorizon: `Choice: "${userChoice}"
When stops mattering: "${validationText}"

If they say "Forever" but mention specific timeframe, return 0.3
If they say "Days/weeks" but mention "never forget", return 0.2
If text confirms choice, return 0.9
Return ONLY a number.`,

    optionValue: `Choice: "${userChoice}"
Door mentioned: "${validationText}"

If they can't name specific doors, return 0.4
If door contradicts choice, return 0.2
If they name specific relevant doors, return 0.9
Return ONLY a number.`,

    identityFit: `Choice: "${userChoice}"
They write: "A person who does this is ${validationText}"

If "Betrays values" but describes positive traits, return 0.2
If "Authentic" but describes negative traits, return 0.3
If text aligns with choice, return 0.9
Return ONLY a number.`,

    socialDimension: `Choice: "${userChoice}"
Who matters: "${validationText}"

If "Social disaster" but mentions "no one", return 0.3
If "Socially neutral" but names important people, return 0.2
If text confirms choice, return 0.9
Return ONLY a number.`,

    cognitiveLoad: `Claim: "${userChoice}"
Evidence: "${validationText}"

Rate alignment 0-1:
- "Barely think" + asked many people = 0.2
- "Can't stop thinking" + asked nobody = 0.8
- "Obsessed" + consulted many sources = 1.0
- "Barely think" + asked nobody = 1.0
Return number only.`
  };

  return prompts[dimension] || prompts.lossFrame;
}

function parseValidationScore(response: string): number {
  // First try to find a standalone number
  const cleanResponse = response.trim();

  // If response is just a number, use it directly
  if (/^[0-9]*\.?[0-9]+$/.test(cleanResponse)) {
    const score = parseFloat(cleanResponse);
    return Math.max(0, Math.min(1, score));
  }

  // Otherwise extract first number from text
  const match = response.match(/([0-9]*\.?[0-9]+)/);
  if (match) {
    const score = parseFloat(match[1]);
    return Math.max(0, Math.min(1, score));
  }

  // This should never happen if Llama is working
  console.error('Could not parse validation score from:', response);
  throw new Error('Invalid validation response format');
}

// Helper function to get dimension value from choice
function getDimensionValue(choice: string): number {
  const choiceMap: Record<string, number> = {
    // Loss Frame
    'Major loss possible': 1.0,
    'Something important': 0.7,
    'Minor inconvenience': 0.3,
    'Potential gain only': 0.0,

    // Uncertainty
    'Complete mystery': 1.0,
    'Can imagine scenarios': 0.7,
    'Probable outcome clear': 0.3,
    'Know what will happen': 0.0,

    // Time Horizon
    'Forever': 1.0,
    'Years': 0.7,
    'Months': 0.3,
    'Days or weeks': 0.0,

    // Option Value
    'Closes many doors': 1.0,
    'Closes some doors': 0.7,
    'Opens some doors': 0.3,
    'Opens many doors': 0.0,

    // Identity Fit
    'Betrays my values': 1.0,
    'Feels uncomfortable': 0.7,
    'Feels neutral': 0.5,
    'Deeply authentic': 0.0,

    // Social Dimension
    'Social disaster': 1.0,
    'Some will disapprove': 0.7,
    'Socially neutral': 0.3,
    'Social approval': 0.0,

    // Cognitive Load
    'Can\'t think of anything else': 1.0,
    'Frequently on my mind': 0.7,
    'Occasional thoughts': 0.3,
    'Barely think about it': 0.0
  };

  return choiceMap[choice] ?? 0.5;
}