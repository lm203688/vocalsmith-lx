# VocalSmith
> BYOK TTS voice-over workbench
Turn a script into voice-over audio with your own TTS key (ElevenLabs or OpenAI). Split the script into segments, adjust speed, and export the audio script. No servers, no accounts, no telemetry.
## Features
- Paste a script and pick a voice (ElevenLabs or OpenAI)
- Bring-your-own-key TTS — requests go straight to the provider
- Per-segment speed and gap timing for a natural read
- Export the audio script with timing notes
- Honest fallback: if a provider endpoint is unreachable, save the script and link to the provider console
- Local IndexedDB history — your scripts stay local by default; when you generate audio, the script text is sent directly to the provider you configured (your key), and we are not in the middle
## TTS connectivity
Whether ElevenLabs or OpenAI allow browser CORS for their TTS endpoints is not guaranteed by us. VocalSmith calls them directly from your browser; if a provider endpoint is unreachable from the browser, it degrades honestly: it saves the audio script with a manual link to the provider console, and it never fakes audio. Please verify TTS from your device before purchase — that is a real-device check, not something we can guarantee from a lab.
## Privacy
All data stays on your device. No servers, no accounts, no telemetry. Voice generation uses your own key: requests go directly from your browser to the provider you configure. We are not in the middle.
## Pricing
- **Free**: Audio generation (up to 5 minutes of audio/month)
- Free includes up to 5 minutes of audio per month.
- **Pro**: Everything in Free, no monthly limits — $19.
## Scope
v1 does not do voice cloning. Voice cloning is legally sensitive, so it is out of scope.
## Install
- **PWA**: deploy to any static host and install from the browser.
- **Microsoft Store**: packaged via PWABuilder (MSIX).
## License
MIT.
