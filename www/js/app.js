/* ============================================================
   CASIO fx-100MS — UI / input controller
   Supports SHIFT, ALPHA, HYP, M+/M-/STO/RCL, Ans, DEG/RAD,
   cursor editing via REPLAY pad, and history recall.
   Uses CalcCore (mathcore.js) for all evaluation.
   ============================================================ */
(function () {
  "use strict";

  const Core = window.CalcCore;

  /* ---------- DOM ---------- */
  const body = document.body;
  const sciKeypad = document.getElementById("sciKeypad");
  const mainKeypad = document.getElementById("mainKeypad");
  const exprEl = document.getElementById("expr");
  const resultEl = document.getElementById("result");
  const angleToggle = document.getElementById("angleToggle");
  const themeToggle = document.getElementById("themeToggle");

  const btnShift = document.getElementById("btnShift");
  const btnAlpha = document.getElementById("btnAlpha");
  const btnMode = document.getElementById("btnMode");
  const btnOn = document.getElementById("btnOn");

  const replayUp = document.getElementById("replayUp");
  const replayDown = document.getElementById("replayDown");
  const replayLeft = document.getElementById("replayLeft");
  const replayRight = document.getElementById("replayRight");

  const indShift = document.getElementById("indShift");
  const indAlpha = document.getElementById("indAlpha");
  const indHyp = document.getElementById("indHyp");
  const indMem = document.getElementById("indMem");
  const indSto = document.getElementById("indSto");
  const indRcl = document.getElementById("indRcl");

  /* ---------- State ---------- */
  let expr = "";
  let cursor = 0;
  let lastResult = "0.";
  let isError = false;
  let justEvaluated = false;

  let shiftOn = false;
  let alphaOn = false;
  let hypOn = false;
  let stoPending = false;
  let rclPending = false;

  let ans = 0;
  let mem = 0;
  let history = [];
  let histIdx = -1;

  /* ============================================================
     KEY DEFINITIONS (Authentic Casio fx-100MS layout)
     Each key: { l, s, a, t, run(), sRun(), aRun() }
     ============================================================ */
  const SCI_KEYS = [
    // Row 1
    { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
    { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
    { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
    { l: "x³", s: "∛", t: "sci", ins: "^(3)", sIns: "cbrt(" },
    { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },
    { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },
    // Row 2
    { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
    { l: "√", s: "min", t: "sci", ins: "sqrt(", sIns: "min(" },
    { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
    { l: "^", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
    { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
    { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },
    // Row 3
    { l: "hyp", s: "", t: "sci", act: "hyp" },
    { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
    { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
    { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },
    { l: "RCL", s: "STO", t: "sci", act: "rcl" },
    { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
  ];

  const MAIN_KEYS = [
    // Row 1
    { l: "7", t: "main", ins: "7" },
    { l: "8", t: "main", ins: "8" },
    { l: "9", t: "main", ins: "9" },
    { l: "DEL", s: "INS", t: "main is-ac", act: "del" },
    { l: "AC", s: "CLR", t: "main is-ac", act: "ac" },
    // Row 2
    { l: "4", t: "main", ins: "4" },
    { l: "5", t: "main", ins: "5" },
    { l: "6", t: "main", ins: "6" },
    { l: "×", t: "main is-op", ins: "×", isOp: true },
    { l: "÷", t: "main is-op", ins: "÷", isOp: true },
    // Row 3
    { l: "1", t: "main", ins: "1" },
    { l: "2", t: "main", ins: "2" },
    { l: "3", t: "main", ins: "3" },
    { l: "+", t: "main is-op", ins: "+", isOp: true },
    { l: "−", t: "main is-op", ins: "−", isOp: true },
    // Row 4
    { l: "0", t: "main", ins: "0" },
    { l: ".", t: "main", ins: "." },
    { l: "EXP", s: "π", a: "e", t: "main is-text", ins: "E", sIns: "π", aIns: "e" },
    { l: "Ans", t: "main is-text", ins: "Ans" },
    { l: "=", t: "main is-eq", act: "eq" },
  ];

  /* ============================================================
     RENDER KEYPADS
     ============================================================ */
  function buildSlot(k, container, btnClass) {
    const slot = document.createElement("div");
    slot.className = "key-slot";

    const legs = document.createElement("div");
    legs.className = "key-legends";
    if (k.s) {
      const s = document.createElement("span");
      s.className = "leg-s";
      s.textContent = k.s;
      legs.appendChild(s);
    }
    if (k.a) {
      const a = document.createElement("span");
      a.className = "leg-a";
      a.textContent = k.a;
      legs.appendChild(a);
    }
    slot.appendChild(legs);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-btn " + btnClass;
    btn.textContent = k.l;
    btn.addEventListener("click", () => onKey(k));
    slot.appendChild(btn);

    container.appendChild(slot);
  }

  function renderKeypads() {
    sciKeypad.innerHTML = "";
    mainKeypad.innerHTML = "";
    SCI_KEYS.forEach((k) => buildSlot(k, sciKeypad, "key-sci"));
    MAIN_KEYS.forEach((k) => buildSlot(k, mainKeypad, k.t));
  }

  /* ============================================================
     DISPLAY / INDICATORS
     ============================================================ */
  function syncIndicators() {
    indShift.classList.toggle("active", shiftOn);
    indAlpha.classList.toggle("active", alphaOn);
    indHyp.classList.toggle("active", hypOn);
    indMem.classList.toggle("active", mem !== 0);
    indSto.classList.toggle("active", stoPending);
    indRcl.classList.toggle("active", rclPending);

    btnShift.classList.toggle("latched", shiftOn);
    btnAlpha.classList.toggle("latched", alphaOn);

    angleToggle.textContent = body.dataset.angle === "deg" ? "D" : "R";
  }

  function formatCasioResult(val) {
    if (val === null || val === undefined || !Number.isFinite(val)) return "Math ERROR";
    if (val === 0) return "0.";
    const s = Core.format(val);
    if (!s.includes(".") && !s.includes("e") && !s.includes("E")) return s + ".";
    return s;
  }

  function renderDisplay() {
    // Render expression with blinking cursor at `cursor`
    exprEl.innerHTML = "";
    if (!justEvaluated) {
      const before = document.createTextNode(expr.slice(0, cursor));
      const cur = document.createElement("span");
      cur.className = "lcd-cursor";
      const after = document.createTextNode(expr.slice(cursor));
      exprEl.appendChild(before);
      exprEl.appendChild(cur);
      exprEl.appendChild(after);
    } else {
      exprEl.textContent = expr;
    }

    resultEl.textContent = lastResult;
    resultEl.classList.toggle("is-error", isError);
    syncIndicators();

    // Auto-scroll expression line to end when typing near the end
    const wrap = exprEl.parentElement;
    if (wrap && cursor >= expr.length - 1) {
      wrap.scrollLeft = wrap.scrollWidth;
    }
  }

  function clearModifiers() {
    shiftOn = false;
    alphaOn = false;
  }

  function clearPending() {
    stoPending = false;
    rclPending = false;
  }

  /* ============================================================
     EVALUATION HELPER
     ============================================================ */
  function prepareExpression(raw) {
    let s = raw
      .replace(/Ans/g, "(" + String(ans) + ")")
      .replace(/\bM\b/g, "(" + String(mem) + ")")
      .replace(/(\d+(?:\.\d+)?)E([+-]?\d+)/g, "$1*10^($2)")
      .replace(/E(?=[+-]?\d)/g, "*10^")
      .replace(/(\d|\)|π|e)([a-zA-Zπ(])/g, "$1*$2");

    // Auto-close unmatched opening parentheses (just like Casio fx-100MS)
    const opens = (s.match(/\(/g) || []).length;
    const closes = (s.match(/\)/g) || []).length;
    if (opens > closes) s += ")".repeat(opens - closes);
    return s;
  }

  function computeExpr(raw) {
    const prepared = prepareExpression(raw);
    return Core.compute(prepared, body.dataset.angle);
  }

  function evaluateNow() {
    if (!expr.trim()) {
      renderDisplay();
      return;
    }
    try {
      const val = computeExpr(expr);
      if (val === null || !Number.isFinite(val)) throw new Error("Math ERROR");
      ans = val;
      lastResult = formatCasioResult(val);
      isError = false;
      justEvaluated = true;
      history.push(expr);
      if (history.length > 40) history.shift();
      histIdx = history.length;
    } catch (e) {
      isError = true;
      const msg = (e && e.message) || "";
      if (/divide|factorial|finite|domain|NaN|large/i.test(msg)) {
        lastResult = "Math ERROR";
      } else {
        lastResult = "Syntax ERROR";
      }
      justEvaluated = true;
    }
    clearModifiers();
    clearPending();
    hypOn = false;
    renderDisplay();
  }

  /* ============================================================
     INPUT HANDLING
     ============================================================ */
  function insertText(text, isOp) {
    if (isError) {
      expr = "";
      cursor = 0;
      isError = false;
      lastResult = "0.";
      justEvaluated = false;
    } else if (justEvaluated) {
      if (isOp) {
        expr = "Ans";
        cursor = expr.length;
      } else {
        expr = "";
        cursor = 0;
      }
      justEvaluated = false;
    }
    expr = expr.slice(0, cursor) + text + expr.slice(cursor);
    cursor += text.length;
    renderDisplay();
  }

  function onKey(k) {
    // Handle special actions first
    if (k.act === "ac") {
      expr = "";
      cursor = 0;
      lastResult = "0.";
      isError = false;
      justEvaluated = false;
      clearModifiers();
      clearPending();
      hypOn = false;
      histIdx = history.length;
      renderDisplay();
      return;
    }

    if (k.act === "del") {
      clearModifiers();
      clearPending();
      if (justEvaluated || isError) {
        isError = false;
        justEvaluated = false;
        cursor = expr.length;
        renderDisplay();
        return;
      }
      if (cursor > 0) {
        // Delete whole token for Ans if directly before cursor
        if (expr.slice(0, cursor).endsWith("Ans")) {
          expr = expr.slice(0, cursor - 3) + expr.slice(cursor);
          cursor -= 3;
        } else {
          expr = expr.slice(0, cursor - 1) + expr.slice(cursor);
          cursor -= 1;
        }
      }
      renderDisplay();
      return;
    }

    if (k.act === "eq") {
      evaluateNow();
      return;
    }

    if (k.act === "hyp") {
      hypOn = !hypOn;
      clearModifiers();
      renderDisplay();
      return;
    }

    if (k.act === "rcl") {
      if (shiftOn) {
        // SHIFT + RCL = STO -> store current value into M
        stoPending = true;
        rclPending = false;
        clearModifiers();
        if (expr.trim()) {
          try {
            const val = justEvaluated ? ans : computeExpr(expr);
            if (Number.isFinite(val)) {
              mem = val;
              ans = val;
              lastResult = formatCasioResult(val);
              isError = false;
              justEvaluated = true;
              persist();
            }
          } catch (_) {
            lastResult = "Math ERROR";
            isError = true;
            justEvaluated = true;
          }
        } else {
          mem = ans;
          lastResult = formatCasioResult(mem);
          persist();
        }
        stoPending = false;
        renderDisplay();
        return;
      }
      // RCL -> recall M
      rclPending = false;
      stoPending = false;
      clearModifiers();
      insertText("M", false);
      return;
    }

    if (k.act === "mplus") {
      if (alphaOn) {
        clearModifiers();
        insertText("M", false);
        return;
      }
      const sign = shiftOn ? -1 : 1;
      clearModifiers();
      try {
        const val = expr.trim() ? (justEvaluated ? ans : computeExpr(expr)) : ans;
        if (Number.isFinite(val)) {
          mem += sign * val;
          ans = val;
          lastResult = formatCasioResult(val);
          isError = false;
          justEvaluated = true;
          persist();
        }
      } catch (_) {
        lastResult = "Math ERROR";
        isError = true;
        justEvaluated = true;
      }
      renderDisplay();
      return;
    }

    // Trig functions (respect SHIFT and HYP)
    if (k.trig) {
      let fn = k.trig;
      if (hypOn) fn = fn + "h";
      else if (shiftOn) fn = "a" + fn;
      hypOn = false;
      clearModifiers();
      insertText(fn + "(", false);
      return;
    }

    // Normal / SHIFT / ALPHA text insertion
    if (alphaOn && k.aIns) {
      clearModifiers();
      insertText(k.aIns, false);
      return;
    }
    if (shiftOn && k.sIns) {
      clearModifiers();
      insertText(k.sIns, false);
      return;
    }
    if (k.ins !== undefined) {
      clearModifiers();
      insertText(k.ins, !!k.isOp);
    }
  }

  /* ============================================================
     TOP BAR CONTROLS & REPLAY D-PAD
     ============================================================ */
  btnShift.addEventListener("click", () => {
    shiftOn = !shiftOn;
    if (shiftOn) alphaOn = false;
    syncIndicators();
  });

  btnAlpha.addEventListener("click", () => {
    alphaOn = !alphaOn;
    if (alphaOn) shiftOn = false;
    syncIndicators();
  });

  btnMode.addEventListener("click", () => {
    if (shiftOn) {
      // SHIFT + MODE (CLR) resets memory + state
      mem = 0;
      ans = 0;
      history = [];
      histIdx = -1;
      clearModifiers();
      persist();
      onKey({ act: "ac" });
      return;
    }
    body.dataset.angle = body.dataset.angle === "deg" ? "rad" : "deg";
    persist();
    syncIndicators();
  });

  btnOn.addEventListener("click", () => onKey({ act: "ac" }));

  angleToggle.addEventListener("click", () => {
    body.dataset.angle = body.dataset.angle === "deg" ? "rad" : "deg";
    persist();
    syncIndicators();
  });

  themeToggle.addEventListener("click", () => {
    body.dataset.theme = body.dataset.theme === "dark" ? "light" : "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", body.dataset.theme === "dark" ? "#1e2228" : "#c4cad1");
    persist();
  });

  replayLeft.addEventListener("click", () => {
    if (justEvaluated) {
      justEvaluated = false;
      isError = false;
      cursor = expr.length;
    } else if (cursor > 0) {
      cursor -= 1;
    }
    renderDisplay();
  });

  replayRight.addEventListener("click", () => {
    if (justEvaluated) {
      justEvaluated = false;
      isError = false;
      cursor = 0;
    } else if (cursor < expr.length) {
      cursor += 1;
    }
    renderDisplay();
  });

  replayUp.addEventListener("click", () => {
    if (!history.length) return;
    if (histIdx > 0) histIdx -= 1;
    else histIdx = 0;
    expr = history[histIdx];
    cursor = expr.length;
    isError = false;
    justEvaluated = false;
    renderDisplay();
  });

  replayDown.addEventListener("click", () => {
    if (!history.length) return;
    if (histIdx < history.length - 1) {
      histIdx += 1;
      expr = history[histIdx];
      cursor = expr.length;
      isError = false;
      justEvaluated = false;
      renderDisplay();
    } else {
      histIdx = history.length;
      expr = "";
      cursor = 0;
      lastResult = "0.";
      isError = false;
      justEvaluated = false;
      renderDisplay();
    }
  });

  /* ============================================================
     KEYBOARD SUPPORT
     ============================================================ */
  document.addEventListener("keydown", (e) => {
    const k = e.key;
    if ((k >= "0" && k <= "9") || k === ".") { insertText(k, false); e.preventDefault(); }
    else if (k === "+") { insertText("+", true); e.preventDefault(); }
    else if (k === "-") { insertText("−", true); e.preventDefault(); }
    else if (k === "*") { insertText("×", true); e.preventDefault(); }
    else if (k === "/") { insertText("÷", true); e.preventDefault(); }
    else if (k === "^" || k === "(" || k === ")" || k === "," || k === "%") { insertText(k, false); e.preventDefault(); }
    else if (k === "Enter" || k === "=") { evaluateNow(); e.preventDefault(); }
    else if (k === "Backspace") { onKey({ act: "del" }); e.preventDefault(); }
    else if (k === "Escape") { onKey({ act: "ac" }); e.preventDefault(); }
    else if (k === "ArrowLeft") { replayLeft.click(); e.preventDefault(); }
    else if (k === "ArrowRight") { replayRight.click(); e.preventDefault(); }
    else if (k === "ArrowUp") { replayUp.click(); e.preventDefault(); }
    else if (k === "ArrowDown") { replayDown.click(); e.preventDefault(); }
  });

  /* ============================================================
     PERSISTENCE
     ============================================================ */
  function persist() {
    try {
      localStorage.setItem("calcpro_fx100", JSON.stringify({
        theme: body.dataset.theme,
        angle: body.dataset.angle,
        mem,
      }));
    } catch (_) {}
  }

  try {
    const saved = JSON.parse(localStorage.getItem("calcpro_fx100") || "{}");
    if (saved.theme) body.dataset.theme = saved.theme;
    if (saved.angle) body.dataset.angle = saved.angle;
    if (typeof saved.mem === "number" && Number.isFinite(saved.mem)) mem = saved.mem;
  } catch (_) {}

  /* ============================================================
     BOOT
     ============================================================ */
  renderKeypads();
  renderDisplay();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  window.__calc = Core;
})();
