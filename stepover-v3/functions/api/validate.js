/**
 * Cloudflare Workers function for validation using AI binding
 * This runs on Cloudflare's edge network with direct AI access
 */

// Helper function for exponential backoff
async function retryWithBackoff(fn, maxRetries = 3) {
  let lastError;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { dimension, userChoice, validationText } = await request.json();

    if (!dimension || !userChoice || !validationText) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the appropriate validation prompt
    const prompt = getValidationPrompt(dimension, userChoice, validationText);

    // Try to call AI with retry logic for rate limits
    const response = await retryWithBackoff(async () => {
      return await env.AI.run(
        '@cf/meta/llama-3-8b-instruct',
        {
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
          max_tokens: 10
        }
      );
    });

    // Check if we got a valid response from AI
    if (!response || !response.response) {
      throw new Error('No response from AI');
    }

    const validationScore = parseValidationScore(response.response);

    // If parsing failed, indicate validation couldn't be performed
    if (validationScore === null) {
      return Response.json({
        validationScore: null,
        dimension,
        adjusted: false,
        error: 'Could not parse validation score'
      });
    }

    return Response.json({
      validationScore,
      dimension,
      adjusted: validationScore < 0.3
    });

  } catch (error) {
    console.error('Validation error:', error);

    // Check if it's a rate limit error
    if (error.message?.includes('rate') || error.message?.includes('limit')) {
      return Response.json(
        {
          validationScore: null,
          dimension,
          adjusted: false,
          error: 'Rate limit reached. Validation skipped.',
          rateLimited: true
        },
        { status: 429 }
      );
    }

    // For other errors, return validation unavailable
    return Response.json(
      {
        validationScore: null,
        dimension,
        adjusted: false,
        error: 'Validation service unavailable',
        details: error.message
      },
      { status: 503 }
    );
  }
}

function getValidationPrompt(dimension, userChoice, validationText) {
  const prompts = {
    // Map frontend dimension names to prompts
    loss: `
      User claims: "${userChoice}"
      User writes: "${validationText}"

      Analyze for contradictions:
      If they claim "Major loss possible" but write about minor things, return 0.3
      If they claim "Minor inconvenience" but describe career/relationship/health, return 0.3
      If their text confirms their choice, return 1.0

      Examples:
      Choice: "Major loss possible"
      Text: "I'd lose my parking spot"
      RETURN: 0.3 (contradiction - not major)

      Choice: "Major loss possible"
      Text: "My marriage would end, kids would hate me"
      RETURN: 1.0 (confirmed - truly major)

      Return ONLY a number 0-1.`,

    uncertainty: `
      User claims: "${userChoice}"
      User predicts: "${validationText}"

      Check consistency:
      If they claim "Complete mystery" but give specific prediction, return 0.2
      If they claim "Know what will happen" but write "not sure" or "maybe", return 0.3
      If they write "I don't know" but claimed certainty, return 0.1

      Examples:
      Choice: "Complete mystery"
      Text: "She'll probably say yes and we'll get married"
      RETURN: 0.2 (contradiction - has clear expectation)

      Choice: "Know what will happen"
      Text: "They'll reject it, always do, 100% certain"
      RETURN: 1.0 (confirmed - certain)

      Return number 0-1.`,

    temporal: `
      Choice: "${userChoice}"
      When stops mattering: "${validationText}"

      Detect self-deception:
      If they say "immediate" but write about waiting/patience/timing, return 0.2
      If they say "delayed" but write about urgency/now/immediately, return 0.2
      If they say "Forever" but write about next year or specific time, return 0.2
      If they say "Days or weeks" but write "I'll never forget", return 0.2

      Examples:
      Choice: "immediate"
      Text: "I need to wait and be patient for the right timing"
      RETURN: 0.2 (contradiction - not immediate)

      Choice: "Forever"
      Text: "This will haunt me till I die"
      RETURN: 1.0 (confirmed)

      Return 0-1.`,

    optionality: `
      Choice: "${userChoice}"
      Door mentioned: "${validationText}"

      Validate specificity:
      If they can't name specific door, return 0.4
      If door contradicts choice (opens when they said closes), return 0.2

      Examples:
      Choice: "Closes many doors"
      Text: "Can't really think of any"
      RETURN: 0.3 (can't specify)

      Choice: "Opens many doors"
      Text: "Could start my own business, travel, go back to school"
      RETURN: 1.0 (specific doors)

      Return 0-1.`,

    identity: `
      Choice: "${userChoice}"
      They complete: "A person who does this is ${validationText}"

      Analyze identity coherence:
      If choice is "Betrays my values" but they write positive traits, return 0.3
      If choice is "Deeply authentic" but they write negative traits, return 0.3

      Examples:
      Choice: "Betrays my values"
      Text: "brave and following their dreams"
      RETURN: 0.2 (contradiction)

      Choice: "Deeply authentic"
      Text: "true to themselves"
      RETURN: 1.0 (aligned)

      Return 0-1.`,

    social: `
      Choice: "${userChoice}"
      Who matters: "${validationText}"

      Detect hidden stakes:
      If they say "alone" but write about team/family/consulting others, return 0.2
      If they say "group" but write "no one really", return 0.3
      If they say "Social disaster" but write "no one really", return 0.3
      If they say "Socially neutral" but name specific important person, return 0.5

      Examples:
      Choice: "alone"
      Text: "This decision involves consulting with my team and family"
      RETURN: 0.2 (contradiction - not alone)

      Choice: "Social disaster"
      Text: "My mother would never speak to me again"
      RETURN: 1.0 (confirmed high stakes)

      Return 0-1.`,

    cognitive: `
      Choice: "${userChoice}"
      People asked: "${validationText}"

      Detect rumination:
      If they say "Barely think about it" but asked 5+ people, return 0.1
      If they say "Can't think of anything else" but asked nobody, return 0.7

      Examples:
      Choice: "Barely think about it"
      Text: "Asked my mom, dad, therapist, best friend, coworker, reddit"
      RETURN: 0.1 (major contradiction)

      Choice: "Can't think of anything else"
      Text: "Posted on 3 forums, asked 10 friends"
      RETURN: 1.0 (confirmed obsession)

      Return 0-1.`
  };

  return prompts[dimension] || prompts.loss;
}

function parseValidationScore(response) {
  const match = response.match(/([0-9]*\.?[0-9]+)/);
  if (match) {
    const score = parseFloat(match[1]);
    return Math.max(0, Math.min(1, score));
  }
  // Return null instead of 0.5 to indicate parsing failed
  return null;
}