# The Last House

Developer Prince Singh

[Instagram @priince_singh](https://www.instagram.com/priince_singh/) · [YouTube @TechKaPech](https://www.youtube.com/@TechKaPech) · [GitHub @priince02x](https://github.com/priince02x) · [LinkedIn @priince02x](https://www.linkedin.com/in/priince02x/) · [X @priince02x](https://x.com/priince02x)

Win challenges, make a promise, and persuade the people you sent home to put you on the throne.

Browser-based social survival game with local Three.js assets, synthesized dialogue and original music. Run `node test.mjs` for deterministic simulation, voting, privacy and asset checks. The room endpoint is in app/api/room/route.ts. The worker uses the DB binding and the checked-in migration. The browser and server share the rules in lib/house.mjs and public/house.mjs.

The game uses fictional contestants. The public build requires no game account. For camera and movement controls see How to play. The optional mic uses direct WebRTC and may fail where peer-to-peer connections are blocked. WebGL2 is preferred. Older devices can use Lite in Settings.

## V4 – Strategy house
Eight distinct bot personalities remember up to 40 witnessed round events each. Offers and private strategy are excluded from other players' views. Trust, commitments, evidence, task scores and self-interest determine votes. Bots can betray an accepted pledge; the existing evidence and jury systems still decide the consequences. Dialogue chooses unused context-specific replies in Hindi, Hinglish or English. Recorded announcements remain; generated replies use available **local** device voices only, otherwise captions.

The expanded house adds a conservatory and a strategy suite with new seating, eight accessible doorways, five physical developer boards and a baked confession room in WebGL. CPU fallback retains the earlier confession geometry. Drag to orbit while seated and during conversation; V toggles camera. The room map shows the additions.

## V5 — independent agent development lab

The public web release and public room API deliberately do not call Gemini. They retain the local strategy engine, with expanded contextual multilingual replies and private bot-to-bot planning. No public data is sent to Google.

Google's [Gemini API terms](https://ai.google.dev/gemini-api/terms) restrict API clients likely to be accessed by under-18 users and restrict regional use of free services. The following is a separate, developer-only synthetic simulation for eligible adults working on the game in an eligible free-tier region. It does not use the public game or real player chats. Do not expose the lab as a public service.

### Running the lab without a key

Node 22+; run from the repository root.

```sh
node private-ai.mjs 8 mix
```

The runner completes a full episode with 4, 6 or 8 fictional contestants, collecting separate alliance plans, short contextual conversations, votes and jury decisions. It applies legal model decisions to the same match engine as the game. Languages: en, hi, mix. Without a key it uses local intelligence.

### Optional real Gemini testing

Use a **new** Gemini API key, never one previously exposed in a chat or repository. Verify in Google AI Studio that the project remains eligible for the free tier with no billing linked and verify the current terms and model quota. Do not enable billing, autopay or a payment method. The selected model is gemini-3.1-flash-lite. Availability is provider-dependent.

Set the secret only in a local process environment, not the public Site, GitHub, client JavaScript, game chat or logs. In a Bash terminal:

```sh
read -rs -p "Fresh Gemini key: " GEMINI_API_KEY; echo
export GEMINI_API_KEY
PRIVATE_AI_TEST=1 ADULT_PRIVATE_TEST=1 GEMINI_FREE_TIER_CONFIRMED=1 node private-ai.mjs 4 hi
unset GEMINI_API_KEY
```

The flags are developer attestations, not an age or billing verification service. Leave them unset unless the conditions are actually satisfied. No HTTP API or public AI endpoint is provided. The adapter sends only numeric fictional traits, scores, game-defined memory categories and alliance IDs — no real messages, identity, or audio. It validates JSON responses, checks allowed targets, uses an eight-second timeout and stops further calls after authentication/quota errors. Up to 10 attempted calls per UTC day per local quota directory are reserved atomically across processes and restarts. The directory is in the current developer's home and should not be cleared to bypass quotas. Google limits may be lower; the adapter falls back on failure and never retries. The lab logs the source of each decision. The free-tier attestation does not independently verify the provider's billing status.

### Testing

`node test-v5.mjs` exercises full matches with mocked Gemini responses, legal application of alliance/vote decisions, multilingual lines, private memory isolation, invalid outputs, HTTP 429 fallback and concurrent persistent quota. No live Gemini request is made by the tests.

## V6 — 3D creator gallery and private dashboard

In **Explore villa**, select **3D poster tour** to cycle through five physical developer boards. Each board has a validated clear viewing point; four are freestanding with collision and the main lounge board is mounted above the sofa. Layered metal frames, a raised nameplate, bolted feet and lit hoods are real geometry. Normal movement and existing room routes are unchanged. The tour shortcut is unavailable in competitive matches.

For the separate private AI development dashboard, run:

```sh
node private-lab.mjs
```

Open http://127.0.0.1:4782 in the same computer's browser. Select cast size and language, start an episode and watch the streamed bot decisions and dialogue. The server binds only to loopback, rejects cross-origin requests and arbitrary inputs, and reads the optional fresh Gemini key only from its process environment. Use the same developer eligibility and unbilled-project checks in V5 above; replace the CLI command with `node private-lab.mjs` if starting the graphical dashboard. It remains a synthetic developer simulation, not a public AI endpoint. Actual live model use is unverified until the developer supplies a valid, eligible key. No API key entry is accepted in the page.

## V7 — Social drama and friend-room access

The home screen now includes **Join room with code** directly, and **Play with friends** opens a Create/Join choice. The host can copy either the six-character code or an invite link; the guest enters the code, picks a character, reviews the rules and joins the waiting room. Only the host starts the show.

The local dialogue engine classifies greetings, jokes, food, thanks, repair, proof, votes and alliances; it considers witnessed commitments, score gaps and individual trust, and chooses unused lines across the cast where possible. Fictional contestants have distinct signatures and speech/gesture settings. Device voices depend on installed local speech synthesis; captions remain available. This is rule-based dialogue, not a public LLM. The private Gemini lab uses the same emotional context and richer prompts, retains its ten-attempt daily cap, and fixes Windows startup and benign URL query parameters. No new secret, billing, or service is required.

Run `node test-v7.mjs` alongside the existing tests. For private Gemini testing, use the V5 instructions; users who previously exposed a key must revoke it before testing a fresh one.

## V8 — Final: on-device conversations and contextual strategy

Standard AI composes topic-specific replies using personality, witnessed promises, trust and the remaining cast. Independent voting remains authoritative in the rules engine. No account or download is required for Standard AI.

Home → **On-device AI** optionally downloads Qwen2.5-1.5B-Instruct and the pinned WebLLM runtime to a compatible WebGPU computer. This mode provides generated private solo conversations without an API key or paid inference. Downloads may be GB-scale and need network access to the model/CDN hosts; prompts are processed on device. Unsupported hardware, failed/slow generation or invalid/repeated replies fall back to Standard AI; online rooms use Standard AI. Bot decisions, alliances and scoring remain rule-based. Speech uses available device voices. Do not enter personal information or secrets into game chat.

`npm test` includes the V8 repeated-topic and simulated worker tests. Real model inference requires compatible hardware and is not established by simulated tests. Private Gemini lab remains optional, with the existing cap; exposed keys must be revoked.
