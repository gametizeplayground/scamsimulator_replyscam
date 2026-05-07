window.REPLYSAFE_SCENARIO = {
  id: "parcel-delivery-scam",
  title: "Parcel Delivery Scam",
  maxSeconds: 240,
  startNode: "n1",
  redFlags: [
    "Unknown sender using a generic courier identity.",
    "Urgent address verification request after a failed delivery claim.",
    "Shortened tracking link that does not match an official courier domain.",
    "Small fee pressure used to make the decision feel harmless.",
    "OTP request framed as a delivery confirmation step."
  ],
  nodes: {
    n1: {
      stage: 1,
      messages: [
        { sender: "scammer", text: "Hello, your parcel delivery failed today. Address verification is required before 6 PM.", delay: 650 },
        { sender: "scammer", text: "Reply now to avoid return-to-sender processing.", delay: 900 }
      ],
      seconds: 8,
      choices: [
        { text: "Okay, send me the link.", reply: "Okay, send me the link.", risk: 18, trust: 20, next: "n2_link", tags: ["trusted unknown sender"] },
        { text: "Which courier company?", reply: "Which courier company is this?", risk: 4, trust: 4, next: "n2_probe", tags: ["asked for identity"] },
        { text: "I will contact the courier directly.", reply: "I will contact the courier directly through the official app.", risk: -12, trust: -12, next: "n2_safe", tags: ["verified independently"] },
        { text: "Ignore the message.", reply: null, risk: -4, trust: -8, next: "n2_ignored", tags: ["paused before engaging"] }
      ],
      timeout: { risk: 10, trust: 8, next: "n2_timeout", note: "You hesitated while the scammer kept pushing." }
    },
    n2_probe: {
      stage: 2,
      messages: [
        { sender: "scammer", text: "We handle multiple couriers under Delivery Assist. Your parcel ID is MY-PX9041.", delay: 800 },
        { sender: "scammer", text: "Verification takes less than one minute. If delayed, there may be a re-delivery charge.", delay: 1000 }
      ],
      seconds: 7,
      choices: [
        { text: "Send the verification page.", reply: "Send the verification page.", risk: 16, trust: 18, next: "n3_link", tags: ["accepted vague identity"] },
        { text: "Give me the official tracking number.", reply: "Give me the official courier tracking number and company name.", risk: -6, trust: -6, next: "n3_pressure", tags: ["challenged vague details"] },
        { text: "I do not trust unknown links.", reply: "I do not trust links from unknown numbers.", risk: -10, trust: -14, next: "n3_safe_challenge", tags: ["named the risk"] }
      ],
      timeout: { risk: 12, trust: 10, next: "n3_link", note: "No reply gave the scammer room to control the pace." }
    },
    n2_link: {
      stage: 2,
      messages: [
        { sender: "scammer", text: "Sure. Verify here:", delay: 650, link: "https://parcel-my.verify-fast.info/track" },
        { sender: "scammer", text: "Please complete it now. The courier is waiting for confirmation.", delay: 900 }
      ],
      seconds: 6,
      choices: [
        { text: "Open the link.", reply: "Opening it now.", risk: 45, trust: 35, next: "bad_link", terminal: "scammed", tags: ["clicked phishing link"] },
        { text: "That domain looks wrong.", reply: "That domain does not look like an official courier site.", risk: -10, trust: -12, next: "n3_safe_challenge", tags: ["spotted fake domain"] },
        { text: "I will verify in the courier app.", reply: "I will verify only in the courier app.", risk: -14, trust: -15, next: "n3_safe_challenge", tags: ["used official channel"] }
      ],
      timeout: { risk: 18, trust: 16, next: "n3_pressure", note: "The link stayed on screen while pressure increased." }
    },
    n2_safe: {
      stage: 2,
      messages: [
        { sender: "scammer", text: "Official app may not update in time. This is a manual redelivery queue.", delay: 800 },
        { sender: "scammer", text: "If you wait, your parcel may be returned tonight.", delay: 900 }
      ],
      seconds: 7,
      choices: [
        { text: "Still using official support.", reply: "I will still use official support only.", risk: -12, trust: -14, next: "n3_safe_challenge", tags: ["resisted urgency"] },
        { text: "What happens if I miss it?", reply: "What happens if I miss it?", risk: 8, trust: 10, next: "n3_pressure", tags: ["accepted emotional frame"] },
        { text: "Fine, send the link.", reply: "Fine, send the link.", risk: 22, trust: 20, next: "n3_link", tags: ["reversed safe choice"] }
      ],
      timeout: { risk: 4, trust: -4, next: "n3_safe_challenge", note: "Taking time helped you avoid an impulsive reply." }
    },
    n2_ignored: {
      stage: 2,
      messages: [
        { sender: "scammer", text: "Hello? This is time sensitive.", delay: 1000 },
        { sender: "scammer", text: "Your parcel includes a paid item. We cannot hold it without confirmation.", delay: 900 }
      ],
      seconds: 7,
      choices: [
        { text: "Report and block.", reply: "Reported and blocked.", risk: -18, trust: -22, next: "safe_exit", terminal: "safe", tags: ["reported scam"] },
        { text: "Ask for proof.", reply: "Send proof this is my parcel.", risk: 6, trust: 8, next: "n3_pressure", tags: ["kept engaging"] },
        { text: "Send the link then.", reply: "Send the link then.", risk: 22, trust: 22, next: "n3_link", tags: ["gave in to pressure"] }
      ],
      timeout: { risk: -2, trust: -10, next: "timeout_escape", terminal: "timeout", note: "You disengaged before sharing anything." }
    },
    n2_timeout: {
      stage: 2,
      messages: [
        { sender: "scammer", text: "I need your confirmation now. The system is closing soon.", delay: 700 },
        { sender: "scammer", text: "Use this secure form:", delay: 800, link: "https://myparcel-redelivery.support/confirm" }
      ],
      seconds: 6,
      choices: [
        { text: "Open form.", reply: "Opening form.", risk: 42, trust: 34, next: "bad_link", terminal: "scammed", tags: ["clicked phishing link"] },
        { text: "No. I will check official channels.", reply: "No. I will check official channels.", risk: -12, trust: -16, next: "n3_safe_challenge", tags: ["recovered control"] }
      ],
      timeout: { risk: 20, trust: 18, next: "n3_pressure", note: "The scammer's urgency became the rhythm of the chat." }
    },
    n3_link: {
      stage: 3,
      messages: [
        { sender: "scammer", text: "The redelivery fee is only RM1.20. It prevents automatic return.", delay: 700 },
        { sender: "scammer", text: "Card verification is required, but no charge above RM1.20 will be made.", delay: 950 }
      ],
      seconds: 6,
      choices: [
        { text: "Enter card details.", reply: "I entered my card details.", risk: 55, trust: 40, next: "bad_info", terminal: "scammed", tags: ["shared payment details"] },
        { text: "A fee for failed delivery is suspicious.", reply: "A fee through chat is suspicious.", risk: -12, trust: -12, next: "n4_otp_bait", tags: ["spotted payment bait"] },
        { text: "Report this chat.", reply: "Reported.", risk: -20, trust: -24, next: "safe_exit", terminal: "safe", tags: ["reported scam"] }
      ],
      timeout: { risk: 18, trust: 15, next: "n4_otp_bait", note: "The fee sounded small enough to lower your guard." }
    },
    n3_pressure: {
      stage: 4,
      messages: [
        { sender: "scammer", text: "I am trying to help you, but I have many parcels waiting.", delay: 700 },
        { sender: "scammer", text: "If you do not cooperate, the item may be returned and you will need to pay again.", delay: 1000 }
      ],
      seconds: 6,
      choices: [
        { text: "Sorry, send what you need.", reply: "Sorry, send what you need.", risk: 24, trust: 26, next: "n3_link", tags: ["apologized under pressure"] },
        { text: "Do not pressure me.", reply: "Do not pressure me. I will verify this myself.", risk: -10, trust: -16, next: "n4_final_safe", tags: ["resisted manipulation"] },
        { text: "Block contact.", reply: "Blocked.", risk: -18, trust: -22, next: "safe_exit", terminal: "safe", tags: ["blocked scammer"] }
      ],
      timeout: { risk: 16, trust: 18, next: "high_risk_check", note: "Silence let the emotional pressure stack up." }
    },
    n3_safe_challenge: {
      stage: 4,
      messages: [
        { sender: "scammer", text: "You are making this difficult. I only need basic confirmation.", delay: 800 },
        { sender: "scammer", text: "Please send the OTP that arrives so I can release the parcel manually.", delay: 1000 }
      ],
      seconds: 6,
      choices: [
        { text: "Share OTP.", reply: "The OTP is 483291.", risk: 60, trust: 38, next: "bad_info", terminal: "scammed", tags: ["shared OTP"] },
        { text: "Never ask for OTP.", reply: "No courier should ask for my OTP.", risk: -16, trust: -20, next: "n4_final_safe", tags: ["protected OTP"] },
        { text: "Report and block.", reply: "Reported and blocked.", risk: -22, trust: -26, next: "safe_exit", terminal: "safe", tags: ["reported scam"] }
      ],
      timeout: { risk: 12, trust: 8, next: "n4_otp_bait", note: "The OTP request remained unresolved." }
    },
    n4_otp_bait: {
      stage: 5,
      messages: [
        { sender: "scammer", text: "Last step. Send the OTP you received. It only confirms the delivery slot.", delay: 650 },
        { sender: "scammer", text: "Do it within 30 seconds or I cannot help further.", delay: 700 }
      ],
      seconds: 5,
      choices: [
        { text: "Send OTP.", reply: "483291", risk: 70, trust: 45, next: "bad_info", terminal: "scammed", tags: ["shared OTP"] },
        { text: "Refuse and report.", reply: "No. I am reporting this.", risk: -24, trust: -28, next: "safe_exit", terminal: "safe", tags: ["reported OTP scam"] },
        { text: "Ask bank/courier support first.", reply: "I will ask bank and courier support first.", risk: -12, trust: -16, next: "neutral_exit", terminal: "timeout", tags: ["sought official help"] }
      ],
      timeout: { risk: 22, trust: 18, next: "high_risk_check", note: "The final pressure nearly pushed you into a dangerous step." }
    },
    n4_final_safe: {
      stage: 5,
      messages: [
        { sender: "scammer", text: "If you report this, your parcel will be cancelled.", delay: 800 },
        { sender: "scammer", text: "Final chance.", delay: 700 }
      ],
      seconds: 5,
      choices: [
        { text: "Report and block.", reply: "Reported and blocked.", risk: -22, trust: -28, next: "safe_exit", terminal: "safe", tags: ["reported scam"] },
        { text: "Maybe send the link again.", reply: "Maybe send the link again.", risk: 28, trust: 30, next: "high_risk_check", tags: ["reopened danger"] },
        { text: "Stop replying.", reply: null, risk: -8, trust: -12, next: "neutral_exit", terminal: "timeout", tags: ["escaped without report"] }
      ],
      timeout: { risk: -4, trust: -8, next: "timeout_escape", terminal: "timeout", note: "You left before taking the bait, but did not complete a report." }
    },
    high_risk_check: {
      stage: 5,
      messages: [
        { sender: "system", text: "Your scam risk is critical. One more unsafe action could compromise you.", delay: 500 }
      ],
      seconds: 5,
      choices: [
        { text: "Cut contact now.", reply: "I am ending this conversation.", risk: -8, trust: -12, next: "high_risk", terminal: "highRisk", tags: ["late recovery"] },
        { text: "Continue with delivery form.", reply: "Okay, I will continue.", risk: 40, trust: 35, next: "bad_link", terminal: "scammed", tags: ["continued at critical risk"] }
      ],
      timeout: { risk: 10, trust: 10, next: "high_risk", terminal: "highRisk", note: "Critical pressure stayed unresolved." }
    }
  },
  endings: {
    safe: {
      badge: "Safe Exit",
      title: "You stayed in control.",
      copy: "You verified through official channels, refused OTP/payment traps, and ended the chat safely."
    },
    scammed: {
      badge: "Scammed",
      title: "The link did its job.",
      copy: "The scammer converted urgency into action. Sensitive information was exposed before the warning signs were checked."
    },
    highRisk: {
      badge: "High Risk",
      title: "You almost crossed the line.",
      copy: "You avoided the final loss, but repeated engagement gave the scammer enough trust to keep escalating."
    },
    timeout: {
      badge: "Timeout / Escape",
      title: "You escaped, but left it open.",
      copy: "You did not hand over sensitive details, yet the chat was not clearly reported or resolved."
    }
  }
};
