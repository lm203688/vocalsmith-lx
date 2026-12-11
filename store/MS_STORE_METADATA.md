# VocalSmith — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **VocalSmith**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | VocalSmith — BYOK TTS voice-over workbench |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | Everyone (E) — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($19 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/vocalsmith-lx/ |
| Web manifest URL | https://lm203688.github.io/vocalsmith-lx/manifest.webmanifest |
| Package name | com.lxstudio.vocalsmith |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/vocalsmith-lx/ |

## Short description (29 chars, limit 100)

> BYOK TTS voice-over workbench

## Long description

Turn a script into voice-over audio with your own TTS key (ElevenLabs or OpenAI). Split the script into segments, adjust speed, and export the audio script. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry. AI features use your own key (Bring-your-own-key TTS (ElevenLabs / OpenAI)); requests go directly from your app to that provider — we are not in the middle.

**Free** — no account, no sign-up:
- Audio generation (up to 5 minutes of audio/month)
- up to 5 minutes of audio per month

**Pro (one-time, via Paddle)**: Everything in Free, no monthly limits ($19 once).

**FAQ**

- **Does it clone voices? ** No. v1 does not do voice cloning — it is legally sensitive and out of scope.
- **What if a provider endpoint is blocked in my browser?** VocalSmith degrades honestly: it saves the audio script with per-segment timing and links you to the provider console for a manual pass. No audio is invented.
- **Where are my scripts stored?** On your device in IndexedDB. Nothing is uploaded to us; TTS sends only the current script from your browser to your provider.
- **What does Pro cost?** $19 one-time, no subscription.

## Keywords (8)

tts, text to speech, voice, voiceover, narration, audio, elevenlabs, openai

## Screenshots (1920×1080, English captions — CAPTURE ON A REAL DEVICE BEFORE SUBMITTING)

| File | Caption |
|---|---|
| `screenshots/01-shot1.png` | Paste a script and pick a voice (ElevenLabs or OpenAI) |
| `screenshots/02-shot2.png` | Bring-your-own-key TTS — requests go straight to the provider |
| `screenshots/03-shot3.png` | Per-segment speed and gap timing for a natural read |
| `screenshots/04-shot4.png` | Export the audio script with timing notes |
| `screenshots/05-shot5.png` | Honest fallback: if a provider endpoint is unreachable, save the script and link to the provider console |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo `icons/`, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/vocalsmith-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/vocalsmith-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/vocalsmith-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
