class StepOverAnalyzer {
    constructor() {
        this.workerURL = 'https://stepover-ai.jhaladik.workers.dev';
        this.useAI = true;
        this.mode = 'philosophy'; // Philosophy only
        this.lastResult = null;

        this.patterns = {
            stepOver: {
                keywords: [
                    'keep thinking about', 'wondering if', 'what if', 'should have',
                    'could have', 'why did', 'why didn\'t', 'analyzing why',
                    'ruminating', 'dwelling on', 'obsessing over', 'can\'t stop thinking',
                    'keeps me up', 'going in circles', 'what they think', 'need validation',
                    'seeking approval', 'comparing myself', 'social media', 'likes',
                    'followers', 'drama', 'gossip', 'he said she said', 'office politics'
                ],
                patterns: [
                    /why (did|didn't|does|doesn't) (he|she|they)/i,
                    /what (if|would|could) (have|had)/i,
                    /should (i|have|they) (have|had)?/i
                ]
            },
            pickUp: {
                keywords: [
                    'opportunity', 'deadline', 'urgent', 'interview', 'offer',
                    'contract', 'deal', 'proposal', 'launch', 'ship', 'deliver',
                    'build', 'create', 'make', 'design', 'implement', 'execute'
                ],
                patterns: [
                    /due (date|by|tomorrow|today|this week)/i,
                    /needs? (to be|immediate)/i,
                    /asap|urgent|critical|important/i
                ]
            }
        };
    }

    async analyzeWithAI(input, entropyContext) {
        if (!this.workerURL) {
            return this.analyze(input);
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

            const modelSelect = document.getElementById('modelSelect');
            const selectedModel = modelSelect ? modelSelect.value : '@cf/meta/llama-3-8b-instruct';

            const response = await fetch(this.workerURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    input,
                    entropyContext,
                    mode: this.mode,
                    model: selectedModel
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error('Worker request failed');
            }

            const data = await response.json();

            const result = {
                verdict: data.verdict,
                icon: data.verdict === 'stepOver' ? '🚶' : '💎',
                text: data.verdict === 'stepOver' ? 'Step Over' : 'Pick Up',
                reason: data.reasoning,
                action: data.action,
                perspectives: data.perspectives,
                usageStats: data.usageStats
            };

            this.lastResult = result;
            return result;
        } catch (error) {
            console.error('AI analysis failed, falling back:', error);
            return this.analyze(input, entropyContext);
        }
    }

    analyze(input, entropyContext) {
        if (!input || input.trim().length < 3) {
            return {
                verdict: 'stepOver',
                icon: '🚶',
                text: 'Step Over',
                reason: 'Not enough context - that\'s usually a sign it doesn\'t matter',
                action: 'Focus on something concrete instead',
                perspectives: this.getDefaultPerspectives('stepOver')
            };
        }

        // Calculate entropy score
        let entropyScore = 0;
        if (entropyContext) {
            entropyScore += entropyContext.reversibility * 2.5; // Higher reversibility difficulty = higher stakes
            entropyScore += (3 - entropyContext.knowledge) * 1.5; // Less knowledge = higher uncertainty/risk
            entropyScore += (entropyContext.timing === 0 || entropyContext.timing === 3) ? 3 : 0;
            entropyScore += entropyContext.scope * 1.5;
            entropyScore -= entropyContext.pattern; // Patterns reduce decision weight
        }

        const lowerInput = input.toLowerCase();
        const scores = { stepOver: 0, pickUp: entropyScore };

        for (const keyword of this.patterns.stepOver.keywords) {
            if (lowerInput.includes(keyword)) scores.stepOver += 2;
        }

        for (const keyword of this.patterns.pickUp.keywords) {
            if (lowerInput.includes(keyword)) scores.pickUp += 2;
        }

        const isStepOver = scores.stepOver > scores.pickUp;

        const result = {
            verdict: isStepOver ? 'stepOver' : 'pickUp',
            icon: isStepOver ? '🚶' : '💎',
            text: isStepOver ? 'Step Over' : 'Pick Up',
            reason: isStepOver ?
                'Low entropy loop - no new information will emerge' :
                'High entropy moment - action shapes outcomes',
            action: isStepOver ?
                'Release this thought and focus on what\'s concrete' :
                'Block 30 minutes right now to handle this',
            perspectives: this.getDefaultPerspectives(isStepOver ? 'stepOver' : 'pickUp')
        };

        this.lastResult = result;
        return result;
    }

    getDefaultPerspectives(verdict) {
        return verdict === 'stepOver' ? {
            buddha: 'This grasping creates your suffering',
            jesus: 'Give this burden to higher power',
            mohammed: 'Surrender to what is written',
            plato: 'These are shadows on the cave wall',
            nietzsche: 'This slave morality weakens you'
        } : {
            buddha: 'Right action prevents future suffering',
            jesus: 'Your neighbor needs you now',
            mohammed: 'Allah opens doors briefly',
            plato: 'Justice demands timely action',
            nietzsche: 'Power emerges through decisive action'
        };
    }

}

class TokenCounter {
    constructor(maxTokens = 500) {
        this.maxTokens = maxTokens;
        this.tokenCountEl = document.querySelector('.token-count');
        this.tokenLimitEl = document.querySelector('.token-limit');
        this.tokenFillEl = document.getElementById('tokenFill');

        if (this.tokenLimitEl) {
            this.tokenLimitEl.textContent = maxTokens;
        }
    }

    // Simple token estimation (roughly 1 token per 4 characters)
    estimateTokens(text) {
        // More accurate estimation based on spaces and punctuation
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        // Rough estimate: 1.3 tokens per word for English
        return Math.ceil(words.length * 1.3);
    }

    updateCounter(text) {
        const tokens = this.estimateTokens(text);
        const percentage = (tokens / this.maxTokens) * 100;

        if (this.tokenCountEl) {
            this.tokenCountEl.textContent = tokens;
        }

        if (this.tokenFillEl) {
            this.tokenFillEl.style.width = Math.min(percentage, 100) + '%';

            // Add warning class if over 80%
            if (percentage > 80) {
                this.tokenFillEl.classList.add('warning');
            } else {
                this.tokenFillEl.classList.remove('warning');
            }
        }

        return tokens;
    }
}

class StepOverApp {
    constructor() {
        this.analyzer = new StepOverAnalyzer();
        this.tokenCounter = new TokenCounter(500);
        this.entropyContext = {
            reversibility: null,
            knowledge: null,
            timing: null,
            scope: null,
            pattern: null
        };
        this.currentQuery = '';
        this.initializeElements();
        this.attachEventListeners();
        this.loadUsageStats();
    }

    initializeElements() {
        this.inputText = document.getElementById('inputText');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.resultSection = document.getElementById('result');
        this.placeholderPanel = document.getElementById('placeholderPanel');
        this.loadingQuotes = document.getElementById('loadingQuotes');
        this.quoteText = document.getElementById('quoteText');
        this.verdictIcon = document.getElementById('verdictIcon');
        this.verdictText = document.getElementById('verdictText');
        this.verdictDiv = document.querySelector('.verdict');
        this.reasonText = document.getElementById('reason');
        this.actionText = document.getElementById('action');
        this.perspectivesDiv = document.getElementById('perspectives');
        this.queryText = document.getElementById('queryText');
        this.entropyRecap = document.getElementById('entropyRecap');

        // New v2.0 elements
        this.modeBtns = document.querySelectorAll('.mode-btn');
        this.entropyQuestions = document.getElementById('entropyQuestions');
        this.optionBtns = document.querySelectorAll('.option-btn');
        this.aboutToggle = document.getElementById('aboutToggle');
        this.aboutContent = document.getElementById('aboutContent');
        this.newAnalysisBtn = document.getElementById('newAnalysis');

        // Stats elements
        this.aiRequestsToday = document.getElementById('aiRequestsToday');
        this.monthlyRequests = document.getElementById('monthlyRequests');
        this.trendingTopics = document.getElementById('trendingTopics');
    }

    loadUsageStats() {
        // Load stored usage stats
        const today = new Date().toDateString();
        const dailyKey = `ai_requests_${today}`;
        const monthlyKey = 'ai_requests_monthly';

        const daily = parseInt(localStorage.getItem(dailyKey) || '0');
        const monthly = parseInt(localStorage.getItem(monthlyKey) || '0');

        this.updateUsageDisplay(daily, monthly);
    }

    updateUsageDisplay(daily, monthly) {
        if (this.aiRequestsToday) {
            this.aiRequestsToday.textContent = daily;
            // Add warning color if approaching limit
            if (daily > 900) {
                this.aiRequestsToday.style.color = '#FF6B6B';
            } else if (daily > 700) {
                this.aiRequestsToday.style.color = '#FFA726';
            }
        }

        if (this.monthlyRequests) {
            const monthlyK = (monthly / 1000).toFixed(1);
            this.monthlyRequests.textContent = monthlyK + 'k';
            // Add warning color if approaching limit
            if (monthly > 9000) {
                this.monthlyRequests.style.color = '#FF6B6B';
            } else if (monthly > 7000) {
                this.monthlyRequests.style.color = '#FFA726';
            }
        }
    }

    saveUsageStats(stats) {
        if (!stats) return;

        const today = new Date().toDateString();
        const dailyKey = `ai_requests_${today}`;
        const monthlyKey = 'ai_requests_monthly';

        // Store the new counts
        localStorage.setItem(dailyKey, stats.dailyRequests.toString());
        localStorage.setItem(monthlyKey, stats.monthlyRequests.toString());

        // Update display
        this.updateUsageDisplay(stats.dailyRequests, stats.monthlyRequests);
    }

    attachEventListeners() {
        this.analyzeBtn.addEventListener('click', () => this.analyze());

        this.inputText.addEventListener('input', (e) => {
            this.tokenCounter.updateCounter(e.target.value);
        });

        this.inputText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.analyze();
            }
        });


        // Trending topics click handler
        if (this.trendingTopics) {
            this.trendingTopics.addEventListener('click', (e) => {
                if (e.target.classList.contains('trending-tag')) {
                    const topic = e.target.textContent;
                    this.inputText.value = `Should I make a decision about ${topic.toLowerCase()}?`;
                    this.tokenCounter.updateCounter(this.inputText.value);
                }
            });
        }

        // About section toggle
        if (this.aboutToggle) {
            this.aboutToggle.addEventListener('click', () => {
                this.aboutContent.classList.toggle('hidden');
                this.aboutToggle.textContent = this.aboutContent.classList.contains('hidden') ?
                    'What is StepOver? ℹ️' : 'Hide Info ✕';
            });
        }

        // New Analysis button
        if (this.newAnalysisBtn) {
            this.newAnalysisBtn.addEventListener('click', () => {
                this.resetAnalysis();
            });
        }


        // Entropy questions
        this.optionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.parentElement.dataset.question;
                const value = parseInt(btn.dataset.value);

                // Clear previous selection in this group
                btn.parentElement.querySelectorAll('.option-btn').forEach(b => {
                    b.classList.remove('selected');
                });

                // Select this button
                btn.classList.add('selected');

                // Store the value
                this.entropyContext[question] = value;
            });
        });
    }


    async analyze() {
        const input = this.inputText.value.trim();
        if (!input) return;

        // Check token limit
        const tokens = this.tokenCounter.estimateTokens(input);
        if (tokens > 500) {
            alert('Your input exceeds the 500 token limit. Please shorten your text.');
            return;
        }

        // Check if all entropy questions are answered
        const hasAllEntropy = Object.values(this.entropyContext).every(v => v !== null);

        if (!hasAllEntropy) {
            // Highlight unanswered questions
            document.querySelectorAll('.question-group').forEach(group => {
                const question = group.querySelector('.options').dataset.question;
                if (this.entropyContext[question] === null) {
                    group.style.border = '1px solid #ff6b6b';
                    group.style.borderRadius = '8px';
                    group.style.padding = '8px';
                    setTimeout(() => {
                        group.style.border = '';
                        group.style.padding = '';
                    }, 2000);
                }
            });
            return;
        }

        // Store current query
        this.currentQuery = input;

        // Show loading state with philosopher quotes
        this.showLoadingQuotes();
        this.analyzeBtn.textContent = 'Analyzing with Enhanced Intelligence...';
        this.analyzeBtn.disabled = true;

        try {
            const result = this.analyzer.useAI ?
                await this.analyzer.analyzeWithAI(input, this.entropyContext) :
                this.analyzer.analyze(input, this.entropyContext);

            this.displayResult(result);

            // Update usage stats if provided
            if (result.usageStats) {
                this.saveUsageStats(result.usageStats);
            }
        } finally {
            this.analyzeBtn.textContent = 'Analyze with Enhanced Intelligence';
            this.analyzeBtn.disabled = false;
        }
    }

    displayResult(result) {
        // Hide loading quotes and show result
        this.hideLoadingQuotes();
        this.placeholderPanel.classList.add('hidden');
        this.resultSection.classList.remove('hidden');

        this.verdictIcon.textContent = result.icon;
        this.verdictText.textContent = result.text;

        this.verdictDiv.className = 'verdict';
        if (result.verdict === 'error') {
            this.verdictDiv.classList.add('error');
            this.verdictIcon.textContent = '⚠️';
            this.verdictText.textContent = 'Error';
        } else if (result.verdict === 'stepOver') {
            this.verdictDiv.classList.add('step-over');
        } else {
            this.verdictDiv.classList.add('pick-up');
        }

        this.reasonText.textContent = result.reason;
        this.actionText.textContent = result.action;

        // Display perspectives
        this.displayPerspectives(result.perspectives);

        // Display query recap
        this.displayQueryRecap();
    }

    displayPerspectives(perspectives) {
        // Philosophy mode only
        this.perspectivesDiv.innerHTML = `
            <h3>Five Philosophical Perspectives:</h3>
            <div class="perspective-item">
                <span class="perspective-icon">☸️</span>
                <strong>Buddha:</strong>
                <span>${perspectives.buddha || 'Attachment creates suffering'}</span>
            </div>
            <div class="perspective-item">
                <span class="perspective-icon">✝️</span>
                <strong>Jesus:</strong>
                <span>${perspectives.jesus || 'Love through action'}</span>
            </div>
            <div class="perspective-item">
                <span class="perspective-icon">☪️</span>
                <strong>Mohammed:</strong>
                <span>${perspectives.mohammed || 'Trust in divine wisdom'}</span>
            </div>
            <div class="perspective-item">
                <span class="perspective-icon">🏛️</span>
                <strong>Plato/Socrates:</strong>
                <span>${perspectives.plato || 'Seek virtue through knowledge'}</span>
            </div>
            <div class="perspective-item">
                <span class="perspective-icon">⚡</span>
                <strong>Nietzsche:</strong>
                <span>${perspectives.nietzsche || 'Will creates meaning'}</span>
            </div>
        `;
    }

    displayQueryRecap() {
        // Display the query text
        this.queryText.textContent = this.currentQuery;

        // Display entropy context as tags
        const entropyLabels = {
            reversibility: ['Easily undone', 'With effort', 'Very hard', 'Impossible'],
            knowledge: ['Know nothing', 'Know a little', 'Know most', 'Know everything'],
            timing: ['Gets worse', 'Stays same', 'Gets better', 'Opportunity gone'],
            scope: ['Just me', 'Few people', 'Many people', 'Everyone'],
            pattern: ['Never done', 'Done once', 'Done sometimes', 'Always do this']
        };

        this.entropyRecap.innerHTML = '';
        for (const [key, value] of Object.entries(this.entropyContext)) {
            if (value !== null) {
                const tag = document.createElement('span');
                tag.className = 'entropy-tag';
                tag.textContent = entropyLabels[key][value];
                this.entropyRecap.appendChild(tag);
            }
        }
    }

    showLoadingQuotes() {
        this.placeholderPanel.classList.add('hidden');
        this.resultSection.classList.add('hidden');
        this.loadingQuotes.classList.remove('hidden');

        // Array of philosopher quotes about decision-making
        const philosopherQuotes = [
            { text: "The unexamined life is not worth living.", author: "Socrates" },
            { text: "In any moment of decision, the best thing you can do is the right thing.", author: "Theodore Roosevelt" },
            { text: "Life is the sum of all your choices.", author: "Albert Camus" },
            { text: "You are free to choose, but you are not free from the consequence of your choice.", author: "Unknown" },
            { text: "The hardest thing to learn in life is which bridge to cross and which to burn.", author: "David Russell" },
            { text: "Decision is a risk rooted in the courage of being free.", author: "Paul Tillich" },
            { text: "The risk of a wrong decision is preferable to the terror of indecision.", author: "Maimonides" },
            { text: "Nothing is more difficult, and therefore more precious, than to be able to decide.", author: "Napoleon Bonaparte" },
            { text: "When you have to make a choice and don't make it, that is in itself a choice.", author: "William James" },
            { text: "May your choices reflect your hopes, not your fears.", author: "Nelson Mandela" },
            { text: "It is our choices that show what we truly are, far more than our abilities.", author: "J.K. Rowling" },
            { text: "The doors we open and close each day decide the lives we live.", author: "Flora Whittemore" },
            { text: "Every decision brings with it some good, some bad, some lessons, and some luck.", author: "Deepak Chopra" },
            { text: "Once you make a decision, the universe conspires to make it happen.", author: "Ralph Waldo Emerson" },
            { text: "Be willing to make decisions. That's the most important quality in a good leader.", author: "George S. Patton" }
        ];

        // Start with a random quote
        let currentQuoteIndex = Math.floor(Math.random() * philosopherQuotes.length);
        this.updateQuote(philosopherQuotes[currentQuoteIndex]);

        // Rotate quotes every 7 seconds to give users time to read
        this.quoteInterval = setInterval(() => {
            currentQuoteIndex = (currentQuoteIndex + 1) % philosopherQuotes.length;
            this.updateQuote(philosopherQuotes[currentQuoteIndex]);
        }, 7000);
    }

    updateQuote(quote) {
        if (this.quoteText) {
            this.quoteText.style.opacity = '0';
            setTimeout(() => {
                this.quoteText.textContent = `"${quote.text}" - ${quote.author}`;
                this.quoteText.style.opacity = '1';
            }, 300);
        }
    }

    hideLoadingQuotes() {
        if (this.quoteInterval) {
            clearInterval(this.quoteInterval);
            this.quoteInterval = null;
        }
        this.loadingQuotes.classList.add('hidden');
    }

    resetAnalysis() {
        // Clear input
        this.inputText.value = '';
        this.tokenCounter.updateCounter('');

        // Reset entropy selections
        this.optionBtns.forEach(btn => btn.classList.remove('selected'));
        this.entropyContext = {
            reversibility: null,
            knowledge: null,
            timing: null,
            scope: null,
            pattern: null
        };

        // Hide result, show placeholder
        this.resultSection.classList.add('hidden');
        this.placeholderPanel.classList.remove('hidden');

        // Scroll to top on mobile
        if (window.innerWidth <= 768) {
            window.scrollTo(0, 0);
        }
    }

}

document.addEventListener('DOMContentLoaded', () => {
    new StepOverApp();
});