/* ============================================================
   CASIO Scientific Calculators — Multi-Series Controller
   Supports official Casio series designs (MS, ES PLUS, ClassWiz EX,
   ClassWiz CW, Programmable, Standard Solar) with instant switching.
   Uses CalcCore (mathcore.js) for all evaluation.
   ============================================================ */
(function () {
  "use strict";

  const Core = window.CalcCore;

  /* ============================================================
     OFFICIAL CASIO SERIES & MODEL CATALOG
     Source: https://www.casio.com/intl/scientific-calculators/
     ============================================================ */
  const CASIO_SERIES = [
    {
      title: "MS Series (Standard 2-Line)",
      models: [
        {
          id: "fx-100ms",
          name: "fx-100MS",
          series: "ms",
          defaultTheme: "dark",
          subtitle: "S-V.P.A.M.",
          edition: "2nd edition",
          lcdBadge: "SVPAM",
          power: "TWO WAY POWER",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#1e2228",
          swatch: { body: "#252a30", lcd: "#b9c5a4", accent: "#d96a38" },
        },
        {
          id: "fx-991ms-2",
          name: "fx-991MS-2",
          series: "ms",
          defaultTheme: "light",
          subtitle: "S-V.P.A.M.",
          edition: "2nd edition",
          lcdBadge: "SVPAM",
          power: "TWO WAY POWER",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#aeb5bd",
          swatch: { body: "#bcc2c9", lcd: "#b9c5a4", accent: "#d96a38" },
        },
        {
          id: "fx-82ms-2",
          name: "fx-82MS-2",
          series: "ms",
          defaultTheme: "dark",
          subtitle: "S-V.P.A.M.",
          edition: "2nd edition",
          lcdBadge: "SVPAM",
          power: "AAA BATTERY",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#1e2228",
          swatch: { body: "#252a30", lcd: "#b9c5a4", accent: "#c85a2b" },
        },
      ],
    },
    {
      title: "ES PLUS Series (Natural Textbook)",
      models: [
        {
          id: "fx-991es-plus-2",
          name: "fx-991ES PLUS",
          series: "es",
          defaultTheme: "light",
          subtitle: "NATURAL-V.P.A.M.",
          edition: "2nd edition",
          lcdBadge: "Math",
          power: "TWO WAY POWER",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#c8d0d9",
          swatch: { body: "#d5dce3", lcd: "#c9d5c5", accent: "#3979ac" },
        },
        {
          id: "fx-570es-plus-2",
          name: "fx-570ES PLUS",
          series: "es",
          defaultTheme: "dark",
          subtitle: "NATURAL-V.P.A.M.",
          edition: "2nd edition",
          lcdBadge: "Math",
          power: "AAA BATTERY",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#262e38",
          swatch: { body: "#2d3640", lcd: "#c9d5c5", accent: "#3979ac" },
        },
      ],
    },
    {
      title: "ClassWiz EX Series",
      models: [
        {
          id: "fx-991ex",
          name: "fx-991EX",
          series: "ex",
          defaultTheme: "dark",
          subtitle: "ClassWiz",
          edition: "High-Res LCD",
          lcdBadge: "Math",
          power: "TWO WAY POWER",
          replayText: "OK",
          eqText: "=",
          themeColor: "#14161a",
          swatch: { body: "#181a1f", lcd: "#dce5ea", accent: "#2468b0" },
        },
        {
          id: "fx-570ex",
          name: "fx-570EX",
          series: "ex",
          defaultTheme: "dark",
          subtitle: "ClassWiz",
          edition: "High-Res LCD",
          lcdBadge: "Math",
          power: "AAA BATTERY",
          replayText: "OK",
          eqText: "=",
          themeColor: "#14161a",
          swatch: { body: "#1b1e24", lcd: "#dce5ea", accent: "#2468b0" },
        },
      ],
    },
    {
      title: "ClassWiz CW Series (Latest)",
      models: [
        {
          id: "fx-991cw",
          name: "fx-991CW",
          series: "cw",
          defaultTheme: "dark",
          subtitle: "ClassWiz",
          edition: "4-Gradation",
          lcdBadge: "CW",
          power: "TWO WAY POWER",
          replayText: "OK",
          eqText: "EXE",
          themeColor: "#1e2228",
          swatch: { body: "#262b33", lcd: "#e3e8ec", accent: "#3b82d6" },
        },
        {
          id: "fx-570cw",
          name: "fx-570CW",
          series: "cw",
          defaultTheme: "light",
          subtitle: "ClassWiz",
          edition: "4-Gradation",
          lcdBadge: "CW",
          power: "AAA BATTERY",
          replayText: "OK",
          eqText: "EXE",
          themeColor: "#dde2e8",
          swatch: { body: "#e6eaef", lcd: "#e3e8ec", accent: "#3b82d6" },
        },
      ],
    },
    {
      title: "Programmable Series",
      models: [
        {
          id: "fx-5800p",
          name: "fx-5800P",
          series: "prog",
          defaultTheme: "dark",
          subtitle: "PROGRAMMABLE",
          edition: "Super-FX",
          lcdBadge: "PROG",
          power: "AAA BATTERY",
          replayText: "REPLAY",
          eqText: "EXE",
          themeColor: "#181c20",
          swatch: { body: "#1e2328", lcd: "#b8ccc4", accent: "#3f946c" },
        },
      ],
    },
    {
      title: "Standard Solar Series",
      models: [
        {
          id: "fx-82solar-2",
          name: "fx-82SOLAR II",
          series: "solar",
          defaultTheme: "light",
          subtitle: "SOLAR POWER",
          edition: "Standard",
          lcdBadge: "STD",
          power: "SOLAR ONLY",
          replayText: "REPLAY",
          eqText: "=",
          themeColor: "#aeb4bc",
          swatch: { body: "#babfc5", lcd: "#c1c79d", accent: "#d16626" },
        },
      ],
    },
  ];

  const ALL_MODELS = CASIO_SERIES.flatMap((g) => g.models);
  const DEFAULT_MODEL = ALL_MODELS[0];

  /* ---------- DOM ---------- */
  const body = document.body;
  const sciKeypad = document.getElementById("sciKeypad");
  const mainKeypad = document.getElementById("mainKeypad");
  const exprEl = document.getElementById("expr");
  const resultEl = document.getElementById("result");
  const angleToggle = document.getElementById("angleToggle");
  const themeToggle = document.getElementById("themeToggle");

  const modelPickerBtn = document.getElementById("modelPickerBtn");
  const modelNameEl = document.getElementById("modelName");
  const seriesLabelEl = document.getElementById("seriesLabel");
  const editionLabelEl = document.getElementById("editionLabel");
  const powerTextEl = document.getElementById("powerText");
  const indMathEl = document.getElementById("indMath");
  const replayLabelEl = document.getElementById("replayLabel");

  const seriesOverlay = document.getElementById("seriesOverlay");
  const seriesCloseBtn = document.getElementById("seriesCloseBtn");
  const seriesList = document.getElementById("seriesList");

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
  let currentModel = DEFAULT_MODEL;
  let eqButtonEl = null;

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
     KEY DEFINITIONS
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
     SERIES / MODEL SWITCHING
     ============================================================ */
  function applyModel(model, keepTheme) {
    currentModel = model;
    body.dataset.series = model.series;
    if (!keepTheme) body.dataset.theme = model.defaultTheme;

    modelNameEl.textContent = model.name;
    seriesLabelEl.textContent = model.subtitle;
    editionLabelEl.textContent = model.edition;
    powerTextEl.textContent = model.power;
    indMathEl.textContent = model.lcdBadge;
    replayLabelEl.textContent = model.replayText;
    if (eqButtonEl) eqButtonEl.textContent = model.eqText;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", model.themeColor);

    document.querySelectorAll(".model-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.modelId === model.id);
    });
    persist();
  }

  function renderSeriesList() {
    seriesList.innerHTML = "";
    CASIO_SERIES.forEach((group) => {
      const wrap = document.createElement("div");

      const title = document.createElement("h3");
      title.className = "series-group-title";
      title.textContent = group.title;
      wrap.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "series-group-grid";

      group.models.forEach((m) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "model-card" + (m.id === currentModel.id ? " active" : "");
        card.dataset.modelId = m.id;

        const sw = document.createElement("span");
        sw.className = "model-swatch";
        sw.style.background = m.swatch.body;

        const swLcd = document.createElement("span");
        swLcd.className = "model-swatch-lcd";
        swLcd.style.background = m.swatch.lcd;
        sw.appendChild(swLcd);

        const swKeys = document.createElement("span");
        swKeys.className = "model-swatch-keys";
        const dot1 = document.createElement("span");
        dot1.className = "model-swatch-dot";
        dot1.style.background = m.swatch.accent;
        const dot2 = document.createElement("span");
        dot2.className = "model-swatch-dot";
        dot2.style.background = m.swatch.accent;
        swKeys.appendChild(dot1);
        swKeys.appendChild(dot2);
        sw.appendChild(swKeys);

        const info = document.createElement("span");
        info.className = "model-card-info";
        const nm = document.createElement("div");
        nm.className = "model-card-name";
        nm.textContent = m.name;
        const tg = document.createElement("div");
        tg.className = "model-card-tag";
        tg.textContent = m.subtitle;
        info.appendChild(nm);
        info.appendChild(tg);

        card.appendChild(sw);
        card.appendChild(info);
        card.addEventListener("click", () => {
          applyModel(m, false);
          closeSeriesPicker();
        });
        grid.appendChild(card);
      });

      wrap.appendChild(grid);
      seriesList.appendChild(wrap);
    });
  }

  function openSeriesPicker() {
    renderSeriesList();
    seriesOverlay.hidden = false;
    modelPickerBtn.setAttribute("aria-expanded", "true");
  }

  function closeSeriesPicker() {
    seriesOverlay.hidden = true;
    modelPickerBtn.setAttribute("aria-expanded", "false");
  }

  modelPickerBtn.addEventListener("click", openSeriesPicker);
  seriesCloseBtn.addEventListener("click", closeSeriesPicker);
  seriesOverlay.addEventListener("click", (e) => {
    if (e.target === seriesOverlay) closeSeriesPicker();
  });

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

    if (k.act === "eq") eqButtonEl = btn;
    container.appendChild(slot);
  }

  function renderKeypads() {
    sciKeypad.innerHTML = "";
    mainKeypad.innerHTML = "";
    eqButtonEl = null;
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

    if (k.trig) {
      let fn = k.trig;
      if (hypOn) fn = fn + "h";
      else if (shiftOn) fn = "a" + fn;
      hypOn = false;
      clearModifiers();
      insertText(fn + "(", false);
      return;
    }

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
    if (k === "Escape" && !seriesOverlay.hidden) { closeSeriesPicker(); e.preventDefault(); return; }
    if (!seriesOverlay.hidden) return;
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
        modelId: currentModel.id,
        theme: body.dataset.theme,
        angle: body.dataset.angle,
        mem,
      }));
    } catch (_) {}
  }

  let initialModel = DEFAULT_MODEL;
  let initialThemeKeep = false;
  try {
    const saved = JSON.parse(localStorage.getItem("calcpro_fx100") || "{}");
    if (saved.modelId) {
      const found = ALL_MODELS.find((m) => m.id === saved.modelId);
      if (found) initialModel = found;
    }
    if (saved.theme) {
      body.dataset.theme = saved.theme;
      initialThemeKeep = true;
    }
    if (saved.angle) body.dataset.angle = saved.angle;
    if (typeof saved.mem === "number" && Number.isFinite(saved.mem)) mem = saved.mem;
  } catch (_) {}

  /* ============================================================
     BOOT
     ============================================================ */
  renderKeypads();
  applyModel(initialModel, initialThemeKeep);
  renderDisplay();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  window.__calc = Core;
})();
