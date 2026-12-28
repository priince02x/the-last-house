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
