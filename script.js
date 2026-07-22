(function () {
  "use strict";
  const Engine = window.MotoCalcEngine;
  const Voice = window.MotoVoiceParser;
  const Store = window.MotoStorage;
  const elements = {
    expression: document.getElementById("expression-display"), result: document.getElementById("result-display"),
    message: document.getElementById("display-message"), modeLabel: document.getElementById("mode-label"),
    memory: document.getElementById("memory-indicator"), theme: document.getElementById("theme-toggle"),
    historyToggle: document.getElementById("history-toggle"), historyPanel: document.getElementById("history-panel"),
    historyList: document.getElementById("history-list"), historyEmpty: document.getElementById("history-empty"),
    clearHistory: document.getElementById("clear-history"), scientificToggle: document.getElementById("scientific-toggle"),
    scientificKeys: document.getElementById("scientific-keys"), voiceButton: document.getElementById("voice-button"),
    voiceState: document.getElementById("voice-state"), transcript: document.getElementById("voice-transcript")
  };
  const state = {
    expression: "", result: 0, ans: Number(Store.load("answer", 0)), angleMode: Store.load("angle-mode", "DEG"),
    memory: Number(Store.load("memory", 0)), history: Store.load("history", []),
    theme: Store.load("theme", "dark"), justEvaluated: false, recognition: null, listening: false
  };
  if (!Array.isArray(state.history)) state.history = [];
  if (!["DEG", "RAD"].includes(state.angleMode)) state.angleMode = "DEG";
  if (!Number.isFinite(state.memory)) state.memory = 0;

  function setMessage(message, isError = false) {
    elements.message.textContent = message;
    elements.message.classList.toggle("error", isError);
  }
  function updateDisplay() {
    elements.expression.textContent = state.expression || "0";
    elements.expression.title = state.expression || "0";
    elements.modeLabel.textContent = state.angleMode === "DEG" ? "Degrees" : "Radians";
    elements.memory.hidden = state.memory === 0;
  }
  function showResult(value) { elements.result.textContent = Engine.formatResult(value); }
  function resetForInput(value) {
    if (state.justEvaluated && (/^[\d.(πe]/.test(value) || /^[a-z]/i.test(value))) state.expression = "";
    state.justEvaluated = false;
  }
  function appendInput(value) {
    resetForInput(value);
    if (value === "." && /(?:^|[+−×÷^,(])\d*\.[\d]*$/.test(state.expression)) {
      setMessage("A number can only contain one decimal point", true); return;
    }
    if (["+", "−", "×", "÷", "^"].includes(value) && ["+", "−", "×", "÷", "^"].includes(state.expression.slice(-1))) {
      if (value === "−" && state.expression.slice(-1) !== "−") state.expression += value;
      else state.expression = state.expression.slice(0, -1) + value;
    } else state.expression += value;
    setMessage("Ready"); updateDisplay();
  }
  function wrapExpression(prefix, suffix = ")") {
    if (!state.expression) { setMessage("Enter a value first", true); return; }
    state.expression = `${prefix}${state.expression}${suffix}`; state.justEvaluated = false; updateDisplay();
  }
  function square(power) {
    if (!state.expression || /[+−×÷^,(]$/.test(state.expression)) { setMessage("Enter a value before applying a power", true); return; }
    state.expression += power === 2 ? "²" : "³"; state.justEvaluated = false; setMessage(power === 2 ? "Squared" : "Cubed"); updateDisplay();
  }
  function clearCalculator() {
    state.expression = ""; state.result = 0; state.justEvaluated = false; showResult(0); setMessage("Cleared"); updateDisplay();
  }
  function deleteInput() {
    if (state.justEvaluated) { clearCalculator(); return; }
    const functionMatch = state.expression.match(/(?:sqrt|cbrt|asin|acos|atan|sin|cos|tan|log2|log|ln|abs|nCr|nPr)\($/);
    state.expression = functionMatch ? state.expression.slice(0, -functionMatch[0].length) : state.expression.slice(0, -1);
    setMessage("Deleted"); updateDisplay();
  }
  function toggleSign() {
    if (!state.expression) { state.expression = "−"; updateDisplay(); return; }
    if (/^−\(.+\)$/.test(state.expression)) state.expression = state.expression.slice(2, -1);
    else state.expression = `−(${state.expression})`;
    state.justEvaluated = false; updateDisplay();
  }
  function evaluateCurrent(source = "manual") {
    if (!state.expression) { setMessage("Enter an expression", true); return false; }
    try {
      const visibleExpression = state.expression;
      const value = Engine.evaluate(visibleExpression, { angleMode: state.angleMode, ans: state.ans });
      state.result = value; state.ans = value; showResult(value);
      const entry = { id: Date.now() + Math.random(), expression: visibleExpression, result: Engine.formatResult(value), angleMode: state.angleMode, timestamp: new Date().toISOString() };
      state.history.unshift(entry); state.history = state.history.slice(0, 50);
      Store.save("history", state.history); Store.save("answer", state.ans);
      state.expression = Engine.formatResult(value).replace("e+", "e"); state.justEvaluated = true;
      setMessage(source === "voice" ? "Voice calculation complete" : "Calculated"); renderHistory(); updateDisplay(); return true;
    } catch (error) {
      setMessage(error instanceof Engine.CalculatorError ? error.message : "Invalid expression", true);
      elements.result.textContent = "Error"; state.justEvaluated = false; return false;
    }
  }
  function memoryAction(action) {
    if (action === "memory-clear") state.memory = 0;
    if (action === "memory-recall") appendInput(`(${Engine.formatResult(state.memory)})`);
    if (action === "memory-add") state.memory += state.result;
    if (action === "memory-subtract") state.memory -= state.result;
    Store.save("memory", state.memory); updateDisplay();
    if (action !== "memory-recall") setMessage(action === "memory-clear" ? "Memory cleared" : "Memory updated");
  }
  function handleAction(action) {
    if (action === "clear") clearCalculator();
    else if (action === "delete") deleteInput();
    else if (action === "equals") evaluateCurrent();
    else if (action === "square") square(2);
    else if (action === "cube") square(3);
    else if (action === "reciprocal") wrapExpression("1÷(");
    else if (action === "sign") toggleSign();
    else if (action.startsWith("memory-")) memoryAction(action);
  }

  document.querySelectorAll("[data-input], [data-action]").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.input !== undefined) appendInput(button.dataset.input); else handleAction(button.dataset.action);
  }));
  document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => {
    state.angleMode = button.dataset.mode; Store.save("angle-mode", state.angleMode);
    document.querySelectorAll("[data-mode]").forEach(item => { const active = item.dataset.mode === state.angleMode; item.classList.toggle("active", active); item.setAttribute("aria-pressed", String(active)); });
    setMessage(`${state.angleMode === "DEG" ? "Degree" : "Radian"} mode`); updateDisplay();
  }));

  function renderHistory() {
    elements.historyList.replaceChildren(); elements.historyEmpty.hidden = state.history.length > 0;
    state.history.forEach(entry => {
      const item = document.createElement("li"); item.className = "history-item";
      const reuse = document.createElement("button"); reuse.type = "button"; reuse.className = "history-reuse";
      const expression = document.createElement("span"); expression.textContent = entry.expression;
      const result = document.createElement("strong"); result.textContent = `= ${entry.result}`;
      const meta = document.createElement("small"); meta.textContent = `${entry.angleMode} · ${new Date(entry.timestamp).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}`;
      reuse.append(expression, result, meta); reuse.addEventListener("click", () => { state.expression = entry.expression; state.justEvaluated = false; updateDisplay(); setMessage("History expression restored"); });
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "history-delete"; remove.setAttribute("aria-label", `Delete ${entry.expression} from history`); remove.textContent = "×";
      remove.addEventListener("click", () => { state.history = state.history.filter(value => value.id !== entry.id); Store.save("history", state.history); renderHistory(); });
      item.append(reuse, remove); elements.historyList.append(item);
    });
  }
  elements.clearHistory.addEventListener("click", () => { state.history = []; Store.remove("history"); renderHistory(); setMessage("History cleared"); });
  elements.historyToggle.addEventListener("click", () => {
    const open = elements.historyPanel.classList.toggle("open"); elements.historyToggle.setAttribute("aria-expanded", String(open));
  });
  elements.scientificToggle.addEventListener("click", () => {
    const collapsed = elements.scientificKeys.classList.toggle("collapsed"); elements.scientificToggle.setAttribute("aria-expanded", String(!collapsed)); elements.scientificToggle.querySelector("span").textContent = collapsed ? "⌄" : "⌃";
  });

  function applyTheme(theme) {
    state.theme = theme; document.documentElement.dataset.theme = theme; Store.save("theme", theme);
    const next = theme === "dark" ? "light" : "dark"; elements.theme.setAttribute("aria-label", `Switch to ${next} theme`);
  }
  elements.theme.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));

  function setVoiceState(value, message) {
    elements.voiceState.dataset.state = value; elements.voiceState.textContent = message;
    elements.voiceButton.classList.toggle("listening", value === "listening"); elements.voiceButton.setAttribute("aria-pressed", String(value === "listening"));
  }
  function processTranscript(transcript) {
    elements.transcript.textContent = `Heard: “${transcript}”`;
    const command = Voice.parseVoiceCommand(transcript);
    if (command.type === "action") { handleAction(command.action); setVoiceState("success", "Command applied"); return; }
    if (command.type === "expression") {
      state.expression = Engine.displayExpression(command.expression); state.justEvaluated = false; updateDisplay();
      if (evaluateCurrent("voice")) setVoiceState("success", "Voice result ready"); else setVoiceState("error", "Could not calculate");
      return;
    }
    setVoiceState("error", "Command not recognized"); setMessage(command.message, true);
  }
  function createRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return null;
    const recognition = new Recognition(); recognition.lang = "en-US"; recognition.interimResults = false; recognition.continuous = false;
    recognition.onstart = () => { state.listening = true; setVoiceState("listening", "Listening…"); setMessage("Speak a calculation"); };
    recognition.onresult = event => { setVoiceState("processing", "Processing…"); processTranscript(event.results[0][0].transcript); };
    recognition.onerror = event => {
      state.listening = false; const denied = ["not-allowed", "service-not-allowed"].includes(event.error);
      setVoiceState("error", denied ? "Microphone denied" : "Voice error"); setMessage(denied ? "Microphone access was denied" : "Voice recognition could not continue", true);
    };
    recognition.onend = () => { state.listening = false; if (elements.voiceState.dataset.state === "listening") setVoiceState("idle", "Voice ready"); };
    return recognition;
  }
  elements.voiceButton.addEventListener("click", () => {
    if (state.listening && state.recognition) { state.recognition.abort(); state.listening = false; setVoiceState("idle", "Voice cancelled"); return; }
    if (!state.recognition) state.recognition = createRecognition();
    if (!state.recognition) { setVoiceState("error", "Voice unavailable"); setMessage("Voice recognition is not supported in this browser", true); return; }
    try { state.recognition.start(); } catch { setMessage("Voice recognition is already active", true); }
  });

  document.addEventListener("keydown", event => {
    if (event.target.matches("input, textarea, select")) return;
    const keyMap = { "*":"×", "/":"÷", "-":"−", "^":"^" };
    if (/^[0-9+().,%!]$/.test(event.key) || keyMap[event.key]) { event.preventDefault(); appendInput(keyMap[event.key] || event.key); }
    else if (event.key === "Enter" || event.key === "=") { event.preventDefault(); evaluateCurrent(); }
    else if (event.key === "Backspace") { event.preventDefault(); deleteInput(); }
    else if (event.key === "Escape") { event.preventDefault(); clearCalculator(); }
  });

  applyTheme(state.theme === "light" ? "light" : "dark"); renderHistory(); updateDisplay(); showResult(0);
  document.querySelectorAll("[data-mode]").forEach(item => { const active = item.dataset.mode === state.angleMode; item.classList.toggle("active", active); item.setAttribute("aria-pressed", String(active)); });
})();
