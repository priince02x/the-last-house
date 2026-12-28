# The Last House

Developer Prince Singh

[Instagram @priince_singh](https://www.instagram.com/priince_singh/) · [YouTube @TechKaPech](https://www.youtube.com/@TechKaPech) · [GitHub @priince02x](https://github.com/priince02x) · [LinkedIn @priince02x](https://www.linkedin.com/in/priince02x/) · [X @priince02x](https://x.com/priince02x)

[Play The Last House in your browser](https://the-last-house.magiclamb8192.chatgpt.site/)

**Jise ghar se nikala, ab usi se jeet ka vote maango.**

Win challenges and make risky deals inside a 3D villa. The housemates you vote out get to pick the winner.

## Play

On a desktop browser, choose **Play solo**, pick a character and select 4, 6 or 8 housemates. The host, rules, tutorial and featured dialogue support Hindi, Hinglish and English. Most controls are labelled in English. Use **Continue to rules** for the scoring and selection process. Choose **Controls tutorial** to practise in seven steps, or **Explore villa** to walk freely without starting a match.

Each round opens with a discussion. Ask for votes, then start the challenge. In multiplayer, the challenge opens when everyone eligible is ready or the discussion clock runs out. In the finale, the group discussion is shared with the jury. Private messages stay between the original participants. A finalist's first appeal gives a small trust boost with bot jurors.

Across the grand lounge, six doorways lead to the Moon suite, confession room, library, kitchen, dining room and pool terrace. The grid icon shows your location. Use F near a free cushion to sit or stand. V switches between the seated camera and a first-person view.

Choose **Play with friends** to start a room or enter a code. Share the invite before starting. Unfilled seats become bots. **Play online** looks for an open room in the selected language and size, then starts after 25 seconds or when full. Refresh the same tab and use Resume to return to an active room.

## Blackout

In the first round you have 22 seconds to grab three gold seals inside the villa. On desktop, run using WASD and Shift, or press E once for each seal. Tap the gold arrow for the same assistance on a touchscreen. Jump over the red sweep with Space or the jump button. A hit costs seven challenge points before the completion floor. Finishing all three seals guarantees a score of at least 65 and unlocks one extra strength point. Keep it or give it to another contestant. A bot will remember your choice when voting. The route and the featured rival vary between episodes. In a full room the race is against the clock. Each human runs their own timed challenge.

Select a bot for a private talk once per round. Hear them out, offer to make the final together or try a bluff. A failed bluff is revealed to the house. The visible trust meter reflects how that bot feels about you. Secret ballots remain private.

## How to win

1. Place in the top three to earn 3, 2 or 1 strength points. Challenges include Blackout, Memory Lights, Spotlight and Find the Crown.
2. You have one **Pakka?** offer per match. Promise to save another contestant. If they accept and you break your word, only they get proof. They can broadcast it now or hold it for the jury. The screen reveals the broken promise, keeping messages and the actual save choice private.
3. Each secret save vote adds one point. The lowest total leaves. Higher task rank breaks ties. Evicted contestants form the jury. Starting a fight disqualifies the aggressor and costs their jury vote.
4. Each juror casts one vote. Winning the last challenge adds one vote and breaks ties. Select Play again for a fresh episode.

## Controls

| Action | Controls |
| --- | --- |
| Move and look | WASD, mouse drag or touch stick and swipe |
| Run, jump | Shift, Space |
| Go to the next seal in Blackout | E or gold arrow |
| Switch camera | V |
| Sit or stand | F or the button near a sofa |
| Open the map | Grid icon |
| Talk | Click a contestant or name, E, or the housemate list |
| Chat | Private message for a selected player, T for group chat |
| Voice | Mic icon or M in an online room |
| Menu | Esc. Only solo play pauses. |

## Local development

Node.js 22.13 or later is required. All runtime assets are included. Run from the repository root.

```sh
npm test
npm start
```

Open [localhost](http://127.0.0.1:8080/). No dependency installation or service account is needed. For multiplayer testing, open two separate tabs and create a private room. The local server binds to loopback and uses in-memory SQLite. Stopping it clears the rooms.

- **public/** contains the client, villa, animation, renderer, audio, fonts and game assets. The renderer selects WebGL2 or a CPU triangle rasterizer. Lower the graphics quality for slower hardware.
- **lib/house.mjs** contains the shared rules. Keep **public/house.mjs** in sync. The tests check the two files match.
- **app/** and **db/** contain the hosted page, worker endpoint and room schema. **drizzle/** contains the SQLite migration. The standalone **rooms.mjs** is the JavaScript equivalent of the hosted handler with the database passed in. **server.mjs** provides the local HTTP and SQLite adapters.
- **test.mjs** covers 1,050 match simulations, scoring, jury, proof, chat filtering, seal transfers, exposed bluffs and the 132 dialogue clips. **test-villa.mjs** checks doorway traversal and access to 29 seats. **test-audio.mjs** checks speech sequencing and music levels. **test-rooms.mjs** exercises the HTTP server with independent seats and verifies host permissions, private pitches, bonus transfers, direct messages, signal delivery and language matching.

## Privacy and limits

Use fictional cast names. Never share personal details in chat. The room service stores the most recent 72 message entries, including direct messages. A direct message is filtered to its two participants and is readable by the server. Rooms expire after two hours without updates. New room creation clears expired rows. Room credentials stay in tab session storage. Browser preferences are saved locally.

Microphone access is optional and off by default. Both players must opt in. Direct WebRTC audio uses a public STUN service and can expose connection details to peers. The game does not record audio. There is no TURN relay. Some networks block direct calls. Use text when needed.

This is a playable prototype for casual sessions. Challenge scores come from the client. It has no competitive anti-cheat or professional moderation system. The cast uses articulated 3D meshes with portrait textures and jaw motion driven by the volume envelope of each line. Four synthetic cast voices are shared across eight fictional characters, plus a separate host voice.

## Credits

Developer Prince Singh. Built with ChatGPT using original character art, synthetic dialogue, and original music created with Sound. Three.js r180 is distributed under MIT. Local font licenses and library notices are included in [public/lib](public/lib/). This project is an independent fictional game.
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
