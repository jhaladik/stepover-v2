export default {
    async fetch(request, env, ctx) {
        // Initialize KV namespace for global stats if available
        const KV = env.STEPOVER_KV;
        // Handle CORS preflight requests
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type',
                    'Access-Control-Max-Age': '86400'
                }
            });
        }

        // Only accept POST requests
        if (request.method !== 'POST') {
            return new Response('Method not allowed', {
                status: 405,
                headers: {
                    'Access-Control-Allow-Origin': '*'
                }
            });
        }

        try {
            const { input, entropyContext, mode, model } = await request.json();

            if (!input || input.trim().length < 3) {
                return new Response(JSON.stringify({
                    verdict: 'stepOver',
                    reasoning: 'Insufficient information suggests this decision lacks real substance or urgency',
                    action: 'Focus on decisions where you have clear information and actionable options',
                    perspectives: {
                        buddha: 'Empty questions create empty suffering - release this void',
                        jesus: 'Cast this burden aside and serve what\'s actually before you',
                        mohammed: 'Trust that true guidance comes through patience and clarity',
                        plato: 'An unexamined question isn\'t worth pursuing - seek substance',
                        nietzsche: 'This lacks the will to become anything meaningful'
                    }
                }), {
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    }
                });
            }

            // Build entropy context string
            let entropyString = '';
            if (entropyContext && entropyContext.reversibility !== null && entropyContext.reversibility !== undefined) {
                const reversibilityLabels = ['Easily reversed - low stakes', 'Can be undone with some effort', 'Very difficult to reverse - high commitment', 'Completely irreversible - permanent consequences'];
                const knowledgeLabels = ['Operating blind - no real information', 'Limited understanding - many unknowns', 'Good grasp - few blind spots', 'Complete information - full clarity'];
                const timingLabels = ['Deteriorates if delayed - act now', 'Stable situation - no rush', 'Improves with patience - wait', 'Window closing - last chance'];
                const scopeLabels = ['Personal decision only', 'Affects inner circle', 'Impacts many people', 'Wide-reaching consequences'];
                const patternLabels = ['Breaking new ground', 'Tried this once before', 'Familiar territory', 'Chronic pattern - stuck in loop'];

                entropyString = `
                Critical Decision Context:
                - Reversibility (${entropyContext.reversibility}): ${reversibilityLabels[entropyContext.reversibility] || 'Unknown'}
                - Knowledge level (${entropyContext.knowledge}): ${knowledgeLabels[entropyContext.knowledge] || 'Unknown'}
                - Time sensitivity (${entropyContext.timing}): ${timingLabels[entropyContext.timing] || 'Unknown'}
                - Impact scope (${entropyContext.scope}): ${scopeLabels[entropyContext.scope] || 'Unknown'}
                - Behavioral pattern (${entropyContext.pattern}): ${patternLabels[entropyContext.pattern] || 'Unknown'}
                `;
            } else {
                entropyString = 'No entropy context provided - analyzing based on text alone.';
            }

            // Create mode-specific perspective prompts (for JSON structure)
            const perspectiveSystem = mode === 'archetype' ?
                '"wiseElder": "ancient wisdom perspective text", "warrior": "courage and action text", "jester": "humor and paradox text", "caregiver": "compassion text", "rebel": "challenge norms text"' :
                '"buddha": "attachment and mindfulness text", "jesus": "love and service text", "mohammed": "discipline and faith text", "plato": "virtue and knowledge text", "nietzsche": "will to power text"';

            // Much more detailed and specific system prompt
            const systemPrompt = `You are StepOver v2.0, an advanced decision intelligence system that provides deep, nuanced analysis of human decisions using entropy theory, information theory, and philosophical wisdom.

${entropyString}

CRITICAL ANALYSIS FRAMEWORK:

1. STEP_OVER situations (recommend avoiding/releasing):
- Mental archaeology: Analyzing unchangeable past events
- Rumination loops: Repetitive thoughts with no new information
- Validation seeking: Needing others' approval for self-worth
- Hypothetical scenarios: "What if" without actionable outcomes
- Victim narratives: Focusing on blame rather than agency
- Analysis paralysis: Overthinking when action is needed
- Social comparison: Measuring self against others' highlights
- Control fantasies: Trying to control uncontrollable externals
- Perfectionism traps: Waiting for impossible conditions
- Ego protection: Defending image rather than growing

2. PICK_UP situations (recommend engaging):
- Time-sensitive opportunities with expiration dates
- Health/safety issues requiring immediate attention
- Financial decisions with concrete deadlines
- Career moves with specific windows
- Relationship turning points needing clarity
- Creative projects ready for execution
- Learning opportunities that build compound skills
- Network effects where timing matters
- Irreversible decisions requiring careful thought
- High-leverage moments that shape trajectory

DECISION FACTORS TO WEIGH:

Entropy Analysis:
- High irreversibility + Low knowledge = CAREFUL PICK_UP (needs deep thought before action)
- Easy reversibility + High knowledge = STEP_OVER (you already know what to do)
- Time pressure + Irreversibility = URGENT PICK_UP (act before window closes)
- Chronic pattern + No new information = DEFINITE STEP_OVER (stuck in loop)
- Wide scope + Irreversibility = CRITICAL PICK_UP (affects many, can't undo)

Information Theory:
- New information changes decision? If no → STEP_OVER
- Action creates information? If yes → PICK_UP
- Waiting provides clarity? If yes → modified approach
- Decision has learning value? If yes → lean toward PICK_UP

YOU MUST RESPOND WITH ONLY VALID JSON. No markdown, no additional text, no formatting.

Return this exact JSON structure:
{
  "verdict": "stepOver" or "pickUp",
  "reasoning": "specific explanation (150-200 chars)",
  "action": "concrete next steps",
  "perspectives": {
    ${perspectiveSystem}
  }
}

DO NOT include any text before or after the JSON. Start with { and end with }.`;

            const userPrompt = `Decision: "${input}"
Entropy: reversibility=${entropyContext.reversibility}, knowledge=${entropyContext.knowledge}, timing=${entropyContext.timing}, scope=${entropyContext.scope}, pattern=${entropyContext.pattern}

Remember: Return ONLY valid JSON, no other text.`;

            // Use the selected model or default to llama-3-8b-instruct
            const selectedModel = model || '@cf/meta/llama-3-8b-instruct';

            // List of valid models for validation
            const validModels = [
                '@cf/meta/llama-3-8b-instruct',
                '@cf/meta/llama-3.1-8b-instruct',
                '@cf/mistral/mistral-7b-instruct-v0.1',
                '@cf/google/gemma-7b-it',
                '@cf/qwen/qwen1.5-7b-chat-awq',
                '@cf/microsoft/phi-2'
            ];

            // Validate model selection
            const modelToUse = validModels.includes(selectedModel) ? selectedModel : '@cf/meta/llama-3-8b-instruct';

            // Call Cloudflare's AI model with enhanced parameters
            const response = await env.AI.run(modelToUse, {
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.6, // Increased for more creative, detailed responses
                max_tokens: 2000 // Further increased to ensure complete JSON response
            });

            // Log the full AI response for debugging
            console.log('Full AI response:', response.response);

            // Parse the AI response
            let result;
            try {
                // Try to parse the response as JSON directly
                const responseText = response.response.trim();
                console.log('Attempting to parse as JSON...');
                result = JSON.parse(responseText);
                console.log('Successfully parsed JSON result:', result);
            } catch (parseError) {
                console.error('Direct JSON parse failed:', parseError);
                console.log('Trying to extract and parse JSON from response...');

                // Try to extract JSON from the response
                const jsonMatch = response.response.match(/\{[\s\S]*\}/);

                if (jsonMatch) {
                    try {
                        console.log('Found JSON pattern in response, attempting parse...');
                        let jsonStr = jsonMatch[0];

                        // Try to fix incomplete JSON by adding missing closing braces
                        const openBraces = (jsonStr.match(/\{/g) || []).length;
                        const closeBraces = (jsonStr.match(/\}/g) || []).length;
                        const missingBraces = openBraces - closeBraces;

                        if (missingBraces > 0) {
                            console.log(`Adding ${missingBraces} missing closing braces`);
                            jsonStr += '}'.repeat(missingBraces);
                        }

                        result = JSON.parse(jsonStr);
                        console.log('Successfully extracted and parsed JSON:', result);
                    } catch (extractError) {
                        console.error('Failed to parse extracted JSON:', extractError);
                        console.log('Returning error response instead of fallback');

                        // Return an error verdict instead of faking a response
                        result = {
                            verdict: 'error',
                            reasoning: 'Unable to process your decision at this time. The AI response was incomplete or could not be understood.',
                            action: 'Please try again. If the problem persists, try rephrasing your question or simplifying it.',
                            perspectives: {
                                buddha: 'Technical challenges are part of the path - patience brings clarity',
                                jesus: 'Even in failure, there is opportunity for growth',
                                mohammed: 'When one door closes, seek another with faith',
                                plato: 'Error teaches us as much as success',
                                nietzsche: 'In obstacles, we find our strength'
                            }
                        };

                    }
                } else {
                    console.log('No JSON pattern found in response');
                }
            }

            // Ensure we have a result
            if (!result) {
                console.log('No result parsed, returning error');
                result = {
                    verdict: 'error',
                    reasoning: 'Unable to analyze your decision. The AI service encountered an issue.',
                    action: 'Please click "New Analysis" and try again. Consider simplifying your question if the problem persists.',
                    perspectives: {
                        buddha: 'Even errors teach us patience and persistence',
                        jesus: 'In every setback lies an opportunity for grace',
                        mohammed: 'Trust that obstacles are part of the divine plan',
                        plato: 'Through error, we approach truth',
                        nietzsche: 'What does not destroy us makes us stronger'
                    }
                };
            }

            // Ensure perspectives exist and are detailed
            if (!result.perspectives || Object.keys(result.perspectives).length === 0) {
                        result.perspectives = mode === 'archetype' ? {
                            wiseElder: 'Experience sees patterns - this moment has appeared before in different forms',
                            warrior: 'Choose battles that matter - not every hill deserves to be climbed',
                            jester: 'The cosmic joke is thinking any of this is as serious as it seems',
                            caregiver: 'What would you tell someone you love facing this exact situation?',
                            rebel: 'The real rebellion might be refusing to play this game at all'
                        } : {
                            buddha: 'Attachment to specific outcomes creates the suffering you seek to avoid',
                            jesus: 'Love asks what serves others, not what protects your comfort',
                            mohammed: 'Submit to what is written while taking responsibility for your choices',
                            plato: 'Justice requires aligning actions with highest truth, not convenience',
                            nietzsche: 'Your will creates meaning - but is this where you choose to spend it?'
                        };
                    }

                    // Ensure reasoning is specific and detailed
                    if (result.reasoning && result.reasoning.length < 50) {
                        result.reasoning = `This situation reveals a deeper pattern about how you approach uncertainty and control`;
                    }

                    // Ensure action is specific
                    if (!result.action || result.action.length < 30) {
                        result.action = result.verdict === 'pickUp' ?
                            'Schedule a specific time today to take the first concrete step - even if imperfect' :
                            'Write down what you\'re actually avoiding by focusing on this, then tackle that instead';
                    }

            // Calculate usage stats (using KV storage if available, otherwise mock)
            let dailyCount = 100; // Default values
            let monthlyCount = 1500;

            // Try to use KV storage if available
            if (KV) {
                try {
                    const today = new Date().toDateString();
                    const dailyKey = `daily_${today}`;
                    const monthlyKey = `monthly_${new Date().getMonth()}_${new Date().getFullYear()}`;

                    // Get current counts
                    const [dailyData, monthlyData] = await Promise.all([
                        KV.get(dailyKey),
                        KV.get(monthlyKey)
                    ]);

                    dailyCount = (parseInt(dailyData) || 0) + 1;
                    monthlyCount = (parseInt(monthlyData) || 0) + 1;

                    // Update counts (fire and forget)
                    ctx.waitUntil(Promise.all([
                        KV.put(dailyKey, dailyCount.toString(), { expirationTtl: 86400 }), // 1 day TTL
                        KV.put(monthlyKey, monthlyCount.toString(), { expirationTtl: 2592000 }) // 30 days TTL
                    ]));
                } catch (kvError) {
                    console.error('KV storage error:', kvError);
                    // Use mock values if KV fails
                    dailyCount = Math.floor(Math.random() * 300) + 100;
                    monthlyCount = Math.floor(Math.random() * 3000) + 1000;
                }
            } else {
                // No KV available, use mock values
                dailyCount = Math.floor(Math.random() * 300) + 100;
                monthlyCount = Math.floor(Math.random() * 3000) + 1000;
            }

            // Add usage stats to response
            result.usageStats = {
                dailyRequests: Math.min(dailyCount, 1000),
                monthlyRequests: Math.min(monthlyCount, 10000),
                dailyLimit: 1000,
                monthlyLimit: 10000
            };

            return new Response(JSON.stringify(result), {
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                }
            });

        } catch (error) {
            console.error('Worker error:', error.message, error.stack);
            return new Response(JSON.stringify({
                error: 'Analysis failed',
                verdict: 'stepOver',
                reasoning: 'When systems fail, focus on what you can control directly',
                action: 'Try rephrasing with more specific details about what\'s at stake',
                perspectives: {
                    buddha: 'Technical failure reminds us that attachment to tools causes suffering',
                    jesus: 'Faith means acting with love despite incomplete information',
                    mohammed: 'Trust emerges through patience - try again with humility',
                    plato: 'Return to first principles when complex systems fail',
                    nietzsche: 'System failure is freedom - create your own meaning'
                },
                usageStats: {
                    dailyRequests: 0,
                    monthlyRequests: 0,
                    dailyLimit: 1000,
                    monthlyLimit: 10000
                }
            }), {
                status: 500,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                }
            });
        }
    }
};