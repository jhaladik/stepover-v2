# StepOver v2.0 - Enhanced Decision Intelligence

A philosophical decision-making app that helps you distinguish between decisions worth your energy (💎 Pick Up) and mental loops that waste it (🚶 Step Over).

![StepOver Demo](https://img.shields.io/badge/Version-2.0-green)
![Cloudflare Workers](https://img.shields.io/badge/Powered%20by-Cloudflare%20Workers-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

- **5 Entropy Questions**: Pre-process decisions through reversibility, knowledge, timing, scope, and pattern analysis
- **AI-Powered Analysis**: Uses Cloudflare Workers AI with multiple model options
- **Philosophical Perspectives**: Get insights from Buddha, Jesus, Mohammed, Plato, and Nietzsche
- **Real-time Token Counting**: Stay within AI processing limits
- **Model Selection**: Choose from 6 different AI models for varied insights
- **Usage Tracking**: Monitor daily and monthly API usage with Cloudflare KV

## 🚀 Live Demo

- **App**: https://stepover-app.pages.dev
- **API**: https://stepover-ai.jhaladik.workers.dev

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Cloudflare Workers
- **AI**: Cloudflare Workers AI (LLama, Mistral, Gemma, Qwen, Phi models)
- **Storage**: Cloudflare KV for usage statistics
- **Hosting**: Cloudflare Pages

## 📦 Installation

### Prerequisites

- Node.js and npm installed
- Cloudflare account
- Wrangler CLI (`npm install -g wrangler`)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/stepover-v2.git
cd stepover-v2
```

2. Install dependencies:
```bash
npm install
```

3. Configure Cloudflare:
```bash
wrangler login
```

4. Create KV namespace:
```bash
wrangler kv:namespace create "STEPOVER_KV"
```

5. Update `wrangler.toml` with your KV namespace ID:
```toml
kv_namespaces = [
  { binding = "STEPOVER_KV", id = "your-kv-id-here" }
]
```

## 🚀 Deployment

### Deploy Worker
```bash
wrangler deploy
```

### Deploy Frontend
```bash
wrangler pages deploy . --project-name stepover-app
```

## 🎯 How It Works

1. **Answer 5 Entropy Questions**:
   - Can I undo this? (Reversibility)
   - What do I actually know? (Knowledge)
   - What if I wait? (Timing)
   - Who's affected? (Scope)
   - Is this my pattern? (Behavior)

2. **Describe Your Decision**:
   - Enter your situation in the text field
   - Select an AI model for analysis

3. **Get Philosophical Analysis**:
   - Receive a verdict: Step Over or Pick Up
   - Read perspectives from 5 philosophical viewpoints
   - Get actionable next steps

## 🤖 Available AI Models

- **Llama 3 8B** - Fast, default model
- **Llama 3.1 8B** - Updated version
- **Mistral 7B** - Quick responses
- **Gemma 7B** - Google's model
- **Qwen 1.5 7B** - Strong reasoning
- **Phi-2** - Ultra fast, lightweight

## 📊 Decision Framework

### Step Over (Avoid)
- Mental archaeology (analyzing unchangeable past)
- Rumination loops (repetitive thoughts)
- Validation seeking
- Hypothetical scenarios without action
- Analysis paralysis

### Pick Up (Engage)
- Time-sensitive opportunities
- Health/safety decisions
- Career moves with windows
- Relationship turning points
- High-leverage moments

## 🔧 Configuration

### Environment Variables
Set in Cloudflare dashboard or wrangler.toml:
- `STEPOVER_KV` - KV namespace binding
- `AI` - Cloudflare AI binding

### Customization
- Modify prompt in `worker.js` (lines 77-134)
- Adjust token limits in `app.js`
- Update models in `index.html` and `worker.js`

## 📝 API Documentation

### POST /
Analyze a decision

**Request:**
```json
{
  "input": "Should I quit my job?",
  "entropyContext": {
    "reversibility": 2,
    "knowledge": 1,
    "timing": 0,
    "scope": 2,
    "pattern": 0
  },
  "model": "@cf/meta/llama-3-8b-instruct"
}
```

**Response:**
```json
{
  "verdict": "pickUp",
  "reasoning": "High-stakes career decision requiring thoughtful action",
  "action": "Schedule informational interviews before deciding",
  "perspectives": {
    "buddha": "...",
    "jesus": "...",
    "mohammed": "...",
    "plato": "...",
    "nietzsche": "..."
  },
  "usageStats": {
    "dailyRequests": 150,
    "monthlyRequests": 2500
  }
}
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- Cloudflare for Workers AI platform
- Open source AI model creators
- Philosophical wisdom traditions

## 📮 Contact

- GitHub: [@yourusername](https://github.com/yourusername)
- Project Link: [https://github.com/yourusername/stepover-v2](https://github.com/yourusername/stepover-v2)

---

**Remember**: Some decisions are diamonds to pick up 💎, others are just shit to step over 🚶