# VocalSmith — Social share & comparison

## Share line
VocalSmith: BYOK TTS voice-over workbench, $19 once, local-first.

## VocalSmith vs TTS SaaS

| | VocalSmith | TTS SaaS |
|---|---|---|
| Price | $19 once | $20–40+/month (typical subscription) |
| Voice engine | BYOK TTS, local | Cloud voice library + hosting |
| Access | No account needed | Per-user cloud account required |

## Facts
- Storage: Local by default (IndexedDB)
- AI: Bring-your-own-key TTS (ElevenLabs / OpenAI) — we are not in the middle
- Export: Audio script + per-segment timing
- Price: $19 one-time (Pro); Free tier with soft monthly limits
- Privacy: No servers, no accounts, no telemetry

## FAQ
- **Does it clone voices?** No. v1 does not do voice cloning — it is legally sensitive and out of scope.
- **What if a provider endpoint is blocked in my browser?** VocalSmith degrades honestly: it saves the audio script with per-segment timing and links you to the provider console for a manual pass. No audio is invented.
- **Where are my scripts stored?** On your device in IndexedDB. Nothing is uploaded to us; TTS sends only the current script from your browser to your provider.
- **What does Pro cost?** $19 one-time, no subscription.
