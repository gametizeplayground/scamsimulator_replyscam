(() => {
  const scenario = window.REPLYSAFE_SCENARIO;
  const $ = (id) => document.getElementById(id);
  const els = {
    start: $("start-screen"),
    game: $("game-screen"),
    ending: $("ending-screen"),
    startButton: $("start-button"),
    replayButton: $("replay-button"),
    muteButton: $("mute-button"),
    chat: $("chat-log"),
    choices: $("choices"),
    choicePanel: document.querySelector(".choice-panel"),
    typing: $("typing"),
    notification: $("notification"),
    riskFill: $("risk-fill"),
    riskLabel: $("risk-label"),
    timerFill: $("timer-fill")
  };

  const state = {
    nodeId: scenario.startNode,
    risk: 0,
    trust: 0,
    score: 0,
    startTime: 0,
    timer: null,
    sessionTimer: null,
    timerStarted: 0,
    timerSeconds: 0,
    locked: false,
    ended: false,
    muted: false,
    tags: [],
    audio: null
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const DECISION_TIME_MULTIPLIER = 1.8;

  function initFx() {
    const canvas = $("fx-canvas");
    const ctx = canvas.getContext("2d");
    const particles = Array.from({ length: 34 }, () => createParticle());
    let width = 0;
    let height = 0;

    function resize() {
      const scale = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * scale));
      canvas.height = Math.max(1, Math.floor(height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    function createParticle() {
      return {
        x: Math.random(),
        y: Math.random(),
        vx: -0.08 + Math.random() * 0.16,
        vy: 0.08 + Math.random() * 0.22,
        size: 1 + Math.random() * 2.2,
        alpha: 0.08 + Math.random() * 0.22,
        hue: Math.random() > 0.72 ? 348 : Math.random() > 0.45 ? 186 : 45
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        p.x += p.vx / Math.max(width, 1);
        p.y += p.vy / Math.max(height, 1);
        if (p.y > 1.04 || p.x < -0.04 || p.x > 1.04) Object.assign(p, createParticle(), { y: -0.02 });
        ctx.fillStyle = `hsla(${p.hue}, 96%, 62%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    draw();
  }

  function ensureAudio() {
    if (state.audio || state.muted) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    state.audio = new AudioContext();
  }

  function beep(type = "tap") {
    if (state.muted) return;
    ensureAudio();
    const ctx = state.audio;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const frequencies = { msg: 760, safe: 980, warn: 160, tap: 420, end: 240 };
    osc.frequency.value = frequencies[type] || 420;
    osc.type = type === "warn" ? "sawtooth" : "sine";
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(type === "warn" ? 0.08 : 0.045, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  }

  function resetGame() {
    clearInterval(state.sessionTimer);
    Object.assign(state, {
      nodeId: scenario.startNode,
      risk: 0,
      trust: 0,
      score: 0,
      startTime: Date.now(),
      timer: null,
      sessionTimer: null,
      timerStarted: 0,
      timerSeconds: 0,
      locked: false,
      ended: false,
      tags: [],
      audio: state.audio
    });
    els.chat.innerHTML = "";
    els.choices.innerHTML = "";
    updateChoicePanelSpace();
    updateRisk();
    startSessionTimer();
  }

  function showScreen(screen) {
    els.start.classList.toggle("hidden", screen !== "start");
    els.game.classList.toggle("hidden", screen !== "game");
    els.ending.classList.toggle("hidden", screen !== "ending");
  }

  function addMessage(sender, text, link) {
    const div = document.createElement("div");
    div.className = `message ${sender === "player" ? "out" : sender === "system" ? "system" : "in"}`;
    div.textContent = text;
    if (link) {
      const linkEl = document.createElement("span");
      linkEl.className = "link-chip";
      linkEl.textContent = link;
      div.appendChild(linkEl);
    }
    els.chat.appendChild(div);
    els.chat.scrollTop = els.chat.scrollHeight;
    if (sender !== "player") beep(sender === "system" ? "warn" : "msg");
  }

  async function playNode(nodeId) {
    if (state.ended) return;
    const node = scenario.nodes[nodeId];
    if (!node) return endGame(nodeId);
    state.nodeId = nodeId;
    state.locked = true;
    clearTimer();
    els.choices.innerHTML = "";
    els.notification.classList.remove("hidden");
    setTimeout(() => els.notification.classList.add("hidden"), 2100);

    for (const msg of node.messages) {
      if (state.ended) return;
      els.typing.classList.toggle("hidden", msg.sender === "system");
      await sleep(msg.delay);
      if (state.ended) return;
      els.typing.classList.add("hidden");
      addMessage(msg.sender, msg.text, msg.link);
      if (msg.link) pulseDanger();
      await sleep(260);
    }

    const dynamicLine = getDynamicScammerLine(node);
    if (dynamicLine) {
      els.typing.classList.remove("hidden");
      await sleep(520);
      if (state.ended) return;
      els.typing.classList.add("hidden");
      addMessage("scammer", dynamicLine);
    }

    if (state.risk >= 100) return endGame("highRisk");
    renderChoices(node);
    startTimer(node);
    state.locked = false;
  }

  function renderChoices(node) {
    els.choices.innerHTML = "";
    node.choices.forEach((choice) => {
      const button = document.createElement("button");
      button.className = "choice-button";
      button.type = "button";
      button.textContent = choice.text;
      button.addEventListener("click", () => choose(choice));
      els.choices.appendChild(button);
    });
    updateChoicePanelSpace();
    requestAnimationFrame(() => {
      els.chat.scrollTop = els.chat.scrollHeight;
    });
  }

  function updateChoicePanelSpace() {
    requestAnimationFrame(() => {
      const height = Math.ceil(els.choicePanel.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--choice-panel-height", `${height}px`);
    });
  }

  function choose(choice) {
    if (state.locked || state.ended) return;
    state.locked = true;
    clearTimer();
    beep("tap");
    if (choice.reply) addMessage("player", choice.reply);
    applyImpact(choice);
    if (choice.terminal) return setTimeout(() => endGame(choice.terminal), 500);
    setTimeout(() => playNode(choice.next), 520);
  }

  function applyImpact(impact) {
    const speedBonus = timerBonus();
    state.risk = clamp(state.risk + (impact.risk || 0), 0, 100);
    state.trust = clamp(state.trust + (impact.trust || 0), 0, 100);
    state.score += Math.max(0, 14 - Math.max(0, impact.risk || 0)) + speedBonus;
    if ((impact.risk || 0) < 0) state.score += 10;
    if (impact.tags) state.tags.push(...impact.tags);
    updateRisk();
    if ((impact.risk || 0) > 20) pulseDanger();
    if ((impact.risk || 0) < 0) beep("safe");
  }

  function startTimer(node) {
    state.timerStarted = Date.now();
    state.timerSeconds = Math.ceil(node.seconds * DECISION_TIME_MULTIPLIER);
    els.timerFill.style.width = "100%";
    state.timer = setInterval(() => {
      const elapsed = (Date.now() - state.timerStarted) / 1000;
      const remaining = clamp(1 - elapsed / state.timerSeconds, 0, 1);
      els.timerFill.style.width = `${remaining * 100}%`;
      if (remaining < 0.32) els.timerFill.style.background = "var(--red)";
      if (remaining <= 0) timeout(node);
    }, 70);
  }

  function clearTimer() {
    clearInterval(state.timer);
    els.timerFill.style.width = "0%";
    els.timerFill.style.background = "var(--cyan)";
  }

  function startSessionTimer() {
    clearInterval(state.sessionTimer);
    state.sessionTimer = setInterval(() => {
      if (Date.now() - state.startTime >= scenario.maxSeconds * 1000) {
        endGame("timeout");
      }
    }, 1000);
  }

  function timeout(node) {
    if (state.locked || state.ended) return;
    state.locked = true;
    clearTimer();
    addMessage("system", node.timeout.note || "Time pressure affected your decision.");
    applyImpact(node.timeout);
    if (node.timeout.terminal) return setTimeout(() => endGame(node.timeout.terminal), 700);
    setTimeout(() => playNode(node.timeout.next), 760);
  }

  function timerBonus() {
    if (!state.timerStarted || !state.timerSeconds) return 0;
    const elapsed = (Date.now() - state.timerStarted) / 1000;
    return Math.round(clamp((state.timerSeconds - elapsed) / state.timerSeconds, 0, 1) * 8);
  }

  function updateRisk() {
    const label =
      state.risk >= 75 ? "Critical" :
      state.risk >= 50 ? "High Risk" :
      state.risk >= 25 ? "Suspicious" :
      "Safe";
    const color =
      state.risk >= 75 ? "var(--red)" :
      state.risk >= 50 ? "var(--orange)" :
      state.risk >= 25 ? "var(--amber)" :
      "var(--green)";
    els.riskLabel.textContent = label;
    els.riskFill.style.width = `${state.risk}%`;
    els.riskFill.style.background = color;
  }

  function getDynamicScammerLine(node) {
    if (node.stage < 3) return "";
    if (state.trust >= 60) return "You already confirmed most of it. Please do not stop at the final step.";
    if (state.trust >= 35) return "I understand your concern, but this is the only way to keep the delivery active.";
    if (state.trust <= 10 && node.stage >= 4) return "I can only help if you respond now.";
    return "";
  }

  function pulseDanger() {
    document.body.classList.remove("shake", "flash");
    void document.body.offsetWidth;
    document.body.classList.add("shake", "flash");
    beep("warn");
  }

  function endGame(kind) {
    if (state.ended) return;
    state.ended = true;
    clearTimer();
    clearInterval(state.sessionTimer);
    showScreen("ending");
    const normalized = kind === "safe_exit" ? "safe" :
      kind === "bad_link" || kind === "bad_info" ? "scammed" :
      kind === "neutral_exit" || kind === "timeout_escape" ? "timeout" :
      kind;
    const ending = scenario.endings[normalized] || scenario.endings.highRisk;
    const category = calculateScores(normalized);
    $("ending-badge").textContent = ending.badge;
    $("ending-title").textContent = ending.title;
    $("ending-copy").textContent = ending.copy;
    $("final-score").textContent = category.total;
    $("safe-score").textContent = category.safety;
    $("thinking-score").textContent = category.thinking;
    $("resistance-score").textContent = category.resistance;
    renderAnalysis(normalized);
    submitScore(category.total, normalized);
    beep("end");
  }

  function calculateScores(kind) {
    const elapsed = Math.min((Date.now() - state.startTime) / 1000, scenario.maxSeconds);
    const safety = clamp(Math.round(100 - state.risk + (kind === "safe" ? 20 : 0) - (kind === "scammed" ? 40 : 0)), 0, 100);
    const thinking = clamp(35 + state.tags.filter((tag) => /official|domain|identity|OTP|risk|reported|resisted/.test(tag)).length * 12, 0, 100);
    const resistance = clamp(Math.round(100 - state.trust + (kind === "safe" ? 10 : 0)), 0, 100);
    const speed = clamp(Math.round(100 - elapsed / scenario.maxSeconds * 45), 0, 100);
    const total = clamp(Math.round(safety * 0.35 + thinking * 0.25 + resistance * 0.25 + speed * 0.15), 0, 100);
    return { total, safety, thinking, resistance };
  }

  function renderAnalysis(kind) {
    const missed = scenario.redFlags.filter((_, index) => {
      if (kind === "safe") return index < 3;
      if (kind === "timeout") return index < 4;
      return true;
    });
    const tips = [
      ["Red flags", missed.join(" ")],
      ["Scam tactics", "The attacker used urgency, vague authority, tiny-fee bait, and OTP pressure to shorten your thinking time."],
      ["Safer move", "Use the official courier app, never trust chat links, never share OTPs, and report the sender before continuing."]
    ];
    $("analysis-list").innerHTML = tips.map(([title, copy]) => (
      `<article class="analysis-item"><strong>${title}</strong><p>${copy}</p></article>`
    )).join("");
  }

  function submitScore(score, ending) {
    const payload = { game: "ReplySafe", scenario: scenario.id, score, ending, risk: state.risk, trust: state.trust };
    window.ReplySafeResult = payload;
    if (window.Gametize && typeof window.Gametize.submitScore === "function") {
      window.Gametize.submitScore(score, payload);
    }
    window.parent?.postMessage({ type: "GAMETIZE_MINIGAME_SCORE", payload }, "*");
  }

  els.startButton.addEventListener("click", () => {
    ensureAudio();
    resetGame();
    showScreen("game");
    playNode(scenario.startNode);
  });
  els.replayButton.addEventListener("click", () => {
    resetGame();
    showScreen("game");
    playNode(scenario.startNode);
  });
  els.muteButton.addEventListener("click", () => {
    state.muted = !state.muted;
    els.muteButton.textContent = state.muted ? "Muted" : "Audio";
  });
  initFx();
  if (window.ResizeObserver) {
    new ResizeObserver(updateChoicePanelSpace).observe(els.choicePanel);
  }
  updateChoicePanelSpace();
})();
