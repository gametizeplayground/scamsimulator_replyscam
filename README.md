# ReplySafe: Scam Chat Simulator

Production-ready mobile HTML5 mini-game for Gametize custom deployments, cybersecurity awareness, banking campaigns, enterprise learning, QR-code launches, and public anti-scam activations.

Open `index.html` in a browser or embed the folder in a Gametize custom mini-game container. The game is fully self-contained: plain HTML5, CSS, JavaScript, WebAudio, and a native canvas effect layer. No build step, external CDN, or framework runtime is required.

## 1. Core Gameplay Loop

1. Unknown delivery notification appears.
2. Scammer sends believable chat messages with typing delays.
3. Timer starts for the current decision.
4. Player chooses a reply, verifies, ignores, or reports.
5. Risk and hidden trust update immediately.
6. Scammer reacts with more urgency, vagueness, aggression, or fake helpfulness.
7. Conversation branches across five escalation stages.
8. Player reaches Safe Exit, Scammed, High Risk, or Timeout / Escape.
9. Post-game analysis shows concise red flags and safer alternatives.

The MVP session is tuned for 3 to 5 minutes.

## 2. UI / UX Flow

- Start screen: fast scenario framing with a single `Start Chat` action.
- Chat screen: fake messaging header, unknown contact identity, visible scam risk meter, timer bar, scrollable conversation, response choices, and quick actions.
- Ending screen: outcome, score categories, red flags, tactics, safer move, and replay.

The screen is portrait-first and sized to a maximum mobile shell width for QR-launch consistency.

## 3. Dialogue System Structure

Dialogue lives in `src/scenario.js` as a reusable JSON object:

```js
{
  message: "Text",
  sender: "scammer | player | system",
  delay: 900,
  link: "optional fake URL",
  choices: [{
    text: "Button label",
    reply: "Player bubble text",
    risk: 12,
    trust: 10,
    next: "node_id",
    terminal: "safe | scammed | highRisk | timeout",
    tags: ["analysis tag"]
  }],
  timeout: { risk: 10, trust: 8, next: "node_id" }
}
```

This structure can be extended for bank scams, job scams, romance scams, investment scams, AI impersonation, and phishing simulations.

## 4. Branching Conversation Design

The MVP parcel scam branches around five pressure beats:

- Stage 1: normal failed delivery claim.
- Stage 2: urgency and vague courier identity.
- Stage 3: suspicious link and tiny fee bait.
- Stage 4: emotional pressure and fake helpfulness.
- Stage 5: OTP / final critical decision.

Safe paths reward independent verification, refusing links, protecting OTPs, reporting, and blocking. Dangerous paths escalate when the player asks for links, apologizes under pressure, opens fake domains, enters card details, or shares an OTP.

## 5. Scam Escalation Logic

The scammer adapts based on visible risk and hidden trust:

- Low trust: scammer uses vague reassurance and tries to regain control.
- Mid trust: scammer introduces links, small fees, and operational urgency.
- High trust: scammer becomes more direct, impatient, and emotionally manipulative.
- Critical risk: player enters the High Risk branch unless they decisively recover.

## 6. Scoring System

Final score is computed from:

- `Response Safety`: inverse of final scam risk with bonuses for safe endings.
- `Critical Thinking`: tags earned for challenging identity, fake domains, OTP requests, and suspicious pressure.
- `Emotional Resistance`: inverse of hidden scammer trust.
- `Speed`: fast but safe response bonus within the total session duration.

Scores are exposed through `window.ReplySafeResult` and posted to parent frames.

## 7. Risk Meter System

Visible Scam Risk states:

- Safe: 0-24
- Suspicious: 25-49
- High Risk: 50-74
- Critical: 75-100

Unsafe actions increase risk. Safe verification, reporting, refusing OTP, and using official support reduce it.

## 8. Timer Pressure System

Important decisions use 5 to 8 second timers. Timeout applies the node's default pressure outcome, usually a moderate risk increase or neutral escape. The timer simulates scam urgency and impulsive decision-making without turning the game into a reflex test.

## 9. Comic-Cyber Visual Direction

- Dark mode messaging interface.
- Neon cyan, green, amber, orange, and red risk language.
- Clean chat bubbles with subtle comic panel texture.
- Warning flashes, vibration shake, fake link chips, and notification popups.
- Avoid childish cartoon styling, corporate slide layouts, and heavy text blocks.

## 10. Animation Direction

Implemented:

- Typing indicator.
- Incoming bubble animation.
- Notification drop-in.
- Risk pulse and screen shake on dangerous events.
- Native HTML5 canvas particle atmosphere.
- Reduced-motion support.

Recommended asset-layer additions:

- Comic warning slash overlays.
- Glitch distortions for critical risk.
- Ending screen animated stamps.

## 11. Audio Direction

Implemented with WebAudio:

- Message ping.
- Safe decision tone.
- Warning buzz.
- Tap feedback.
- Ending tone.

Future production audio can replace generated tones with compressed `.mp3` or `.ogg` files under `assets/audio`.

## 12. GPT Image 2 Prompts

Use these prompts as production asset briefs.

### Game Logo

Purpose: mobile game logo for `ReplySafe`.
Prompt: Create a cyber-comic mobile game logo reading “ReplySafe”, modern anti-scam branding, dark mode compatible, neon cyan and warning amber accents, subtle shield/chat motif, crisp vector-like bitmap rendering, portrait mobile readability, transparent background, centered composition, high contrast, game-ready.
Aspect ratio: 1:1.
Transparency: required.
Implementation notes: export as PNG/WebP at 1024px and downscale to 512px.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Main Chat UI Background

Purpose: background plate for the chat simulator.
Prompt: Dark mobile messaging app interface background, cyber-comic texture, subtle scanlines, faint neon grid accents near edges, clear empty center area for chat bubbles, modern anti-scam mood, high readability, no actual app branding, no text, game-ready mobile portrait composition.
Aspect ratio: 9:16.
Transparency: not required.
Implementation notes: keep center low contrast so DOM chat remains readable.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Scammer Profile Image

Purpose: suspicious but believable delivery-contact avatar.
Prompt: Semi-realistic illustrated avatar for an unknown parcel delivery contact, modern messaging profile image, ambiguous courier support identity, slightly suspicious lighting, dark cyber-comic style, neutral human silhouette with cap or headset, no real company marks, readable at 48px.
Aspect ratio: 1:1.
Transparency: optional.
Implementation notes: crop-safe circular avatar.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Chat Bubble UI Set

Purpose: reusable incoming, outgoing, warning, and system chat bubble graphics.
Prompt: Game-ready chat bubble UI set, incoming dark graphite bubble, outgoing teal cyber bubble, warning amber system bubble, red scam alert bubble, clean comic-cyber styling, subtle edge glow, rounded 8px-like corners, no text, neatly separated components.
Aspect ratio: 16:9 sheet.
Transparency: required.
Implementation notes: slice as nine-patch or use as CSS reference.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Risk Meter UI

Purpose: four-state scam risk meter.
Prompt: Four horizontal mobile HUD risk meter states labeled visually by color only: Safe green, Suspicious amber, High Risk orange, Scam Triggered red, glowing cyber-comic styling, crisp segmented bars, dark UI compatible, no readable text, game HUD asset sheet.
Aspect ratio: 16:9.
Transparency: required.
Implementation notes: maintain consistent dimensions between states.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Effect Assets

Purpose: warning, glitch, alert, vibration, notification, and danger effects.
Prompt: Cyber-comic mobile game effect asset sheet: warning flash frame, glitch overlay strips, scam alert icon, vibration motion marks, notification popup frame, danger pulse rings, neon cyan amber red palette, transparent background, clean isolated components, high contrast.
Aspect ratio: 16:9.
Transparency: required.
Implementation notes: export individual transparent WebP or PNG sprites.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Safe Ending Screen

Purpose: good ending illustration.
Prompt: Dramatic cyber-comic mobile ending screen for a player safely blocking and reporting a scam chat, glowing shield over a dark phone chat interface, relief and control, modern anti-scam visual language, space for score UI, no readable text.
Aspect ratio: 9:16.
Transparency: not required.
Implementation notes: keep lower third simple for score overlay.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Neutral Ending Screen

Purpose: timeout / escape ending illustration.
Prompt: Cyber-comic mobile ending screen showing a suspicious chat fading into darkness while the user hesitates but avoids damage, ambiguous neutral outcome, muted cyan and amber lighting, modern phone interface mood, space for concise analysis UI, no readable text.
Aspect ratio: 9:16.
Transparency: not required.
Implementation notes: reserve top third for outcome label.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

### Scam Victim Ending Screen

Purpose: bad ending illustration.
Prompt: Dramatic cyber-comic mobile ending screen showing a phishing link trap activating on a phone, red warning glow, fractured chat bubbles, emotional impact without gore or horror, modern anti-scam campaign style, space for score and analysis overlay, no readable text.
Aspect ratio: 9:16.
Transparency: not required.
Implementation notes: use red as accent, not full-screen wash, to preserve readability.
Negative instructions: no watermark, no blurry visuals, no excessive details, no realistic photography, no messy text, no UI clutter.

## 13. Asset Production Guide

- Prefer WebP for full-screen images and PNG/WebP for transparent UI sprites.
- Keep full-screen assets under 250 KB when possible.
- Export 1x and 2x sizes for mobile.
- Avoid baked text except the approved logo.
- Keep UI art modular so CSS/DOM can carry live text, localization, and accessibility.

## 14. Mobile Optimization

- DOM text for crisp chat readability.
- Single-page static deployment.
- No build step required.
- Touch-first controls with 40-48px targets.
- `100dvh` viewport sizing and safe-area padding.
- Reduced-motion compatibility.
- No external game engine dependency; this is static HTML5 for lightweight mobile loading.

## 15. Technical Architecture

- `index.html`: deployment shell.
- `styles.css`: responsive mobile UI and animation.
- `src/scenario.js`: JSON scenario data.
- `src/app.js`: dialogue engine, timer, scoring, audio, ending, and Gametize bridge.

Simulation state is separate from visual rendering. Scenario content can be swapped without changing the engine.

## 16. Gametize Integration Considerations

The game exports:

```js
window.ReplySafeResult = {
  game,
  scenario,
  score,
  ending,
  risk,
  trust
};
```

It also calls `window.Gametize.submitScore(score, payload)` if present and posts `GAMETIZE_MINIGAME_SCORE` to the parent frame for host integrations.

## 17. Replayability Systems

- Multiple branches through the same parcel scam.
- Speed and safety score variance.
- Hidden trust creates different pressure intensity.
- Post-game analysis encourages immediate replay.
- Quick actions can change the outcome before the next branch.

## 18. Future Expansion Recommendations

- Add scenario packs for bank, job, romance, investment, AI impersonation, and phishing simulations.
- Add localization through per-scenario string bundles.
- Add campaign-specific scoring weights.
- Add asset skins for WhatsApp-like, SMS-like, Messenger-like, and Telegram-like visual styles without copying real brands.
- Add analytics events for red flags missed, unsafe clicks, OTP sharing, report rate, and average decision time.
