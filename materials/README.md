# VocalSmith
> BYOK TTS voice-over workbench
Turn a script into voice-over audio with your own TTS key (ElevenLabs or OpenAI). Split the script into segments, adjust speed, and export the audio script. No servers, no accounts, no telemetry.
## Features
- Paste a script and pick a voice (ElevenLabs or OpenAI)
- Bring-your-own-key TTS — requests go straight to the provider
- Per-segment speed and gap timing for a natural read
- Export the audio script with timing notes
- Honest fallback: if a provider endpoint is unreachable, save the script and link to the provider console
- Local IndexedDB history — your scripts never leave your device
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
