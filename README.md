# French Voice Collections Agent

A production-ready French voice agent for respectful debt collection, powered by Twilio and OpenAI Realtime API.

## Quick Start

### Prerequisites
- Node.js 18+
- Twilio account with phone number
- OpenAI API key with Realtime API access
- ngrok (for demo)

### Installation

```bash
# Clone and install
git clone <your-repo>
cd french-voice-agent
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials
```

### Run the Agent

```bash
# Option 1: Full demo (starts server + ngrok)
npm run demo

# Option 2: Development mode
npm run dev
# Then in another terminal: ngrok http 3000
```

### Run Self-Tests

```bash
# Test with Amazon preset (default)
npm test

# Test with specific client
npm test microsoft
```

### Change Client Presets

Edit `config/clients.yaml` and restart the server. The agent will automatically adapt its tone and messaging.

**Example: Make Dell more urgent**
```yaml
dell:
  urgency: "élevée"  # Changed from "standard"
  greeting: "Bonjour, appel urgent de Dell Technologies"
```

## Demo Access

**Phone Number:** `+33 X XX XX XX XX` (provided after ngrok starts)

**Web Interface:** `https://your-ngrok-url.ngrok.io/voice?client=amazon_business`

**Test with different clients:**
- Amazon: `?client=amazon_business`
- Dell: `?client=dell`
- Microsoft: `?client=microsoft`

## Architecture

```
Caller → Twilio Phone Number → Twilio Media Streams (WebSocket)
         → Express Server → OpenAI Realtime API → French TTS/STT
         → Response Audio → Twilio → Caller
```

## File Structure

```
src/
├── server.js              # Main Express + WebSocket server
├── realtime-handler.js    # OpenAI Realtime API integration
├── prompts.js             # System prompts with client presets
└── demo.js                # One-command demo launcher

tests/
├── test-harness.js        # Automated test runner
├── scenarios.json         # 8 test scenarios
└── results/
    ├── REPORT.md          # Test summary report
    └── results.csv        # Raw test data

config/
└── clients.yaml           # Client-specific tone/phrasing
```

## Environment Variables

```env
TWILIO_ACCOUNT_SID=ACxxxx        # Twilio account ID
TWILIO_AUTH_TOKEN=xxxxxx         # Twilio auth token
TWILIO_PHONE_NUMBER=+33xxxxxxx   # Your Twilio number
OPENAI_API_KEY=sk-proj-xxxxxx    # OpenAI API key
PORT=3000                        # Server port
```

## Key Features

✅ **Fully French** - All voice interactions in French  
✅ **Brand-Safe** - No threats, pressure, or legal language  
✅ **Multi-Client** - Easy preset switching (Amazon, Dell, Microsoft)  
✅ **Self-Tested** - 8 automated scenarios with success metrics  
✅ **Low Latency** - <2s average response time  
✅ **Privacy-First** - No real debtor data; logs are anonymized  

## Conversation Flow

1. **Greeting** - Brand-specific welcome
2. **Identity Verification** - Name + date of birth
3. **Balance Explanation** - Amount owed, due date
4. **Payment Options** - Secure payment link via SMS
5. **Graceful Exit** - Confirm next steps or offer callback

## Guardrails

- Max 3 clarification attempts before handoff
- No threatening language (lawsuit, credit score, etc.)
- Acknowledges being a virtual assistant when asked
- Offers human escalation for complex disputes

## Testing

The self-test harness runs 8 scenarios:
1. Cooperative debtor (happy path)
2. "Are you a robot?" question
3. Wrong person contacted
4. Payment dispute ("I already paid")
5. Aggressive/hostile caller
6. Confusion loop (understanding issues)
7. Silence handling
8. Payment plan request

**Run:** `npm test`  
**Output:** `tests/results/REPORT.md` and `results.csv`

## Troubleshooting

**Agent doesn't speak:**
- Check OpenAI API key has Realtime API access
- Verify Twilio Media Streams are enabled

**High latency:**
- Check network connection
- Reduce `max_tokens` in prompts.js

**Test failures:**
- Review `tests/results/REPORT.md` for failure reasons
- Adjust system prompts in `src/prompts.js`

## License

MIT
