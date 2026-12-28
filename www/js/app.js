/* ============================================================
   Calc Pro — profile-driven CASIO UI controller
   ============================================================ */
(function () {
  "use strict";

  const Core = window.CalcCore;
  const Catalog = window.CasioModels;
  if (!Core || !Catalog) return;

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const els = {
    keypad: $("keypad"), expr: $("expr"), result: $("result"), status: $("status"),
    modeToggle: $("modeToggle"), themeToggle: $("themeToggle"), angleToggle: $("angleToggle"),
    modelSelect: $("modelSelect"), modelCount: $("modelCount"), browserToggle: $("browserToggle"),
    browserPanel: $("browserPanel"), modelSearch: $("modelSearch"), categoryFilter: $("categoryFilter"),
    modelResults: $("modelResults"), browserResultCount: $("browserResultCount"),
    seriesName: $("seriesName"), modelName: $("modelName"), categoryBadge: $("categoryBadge"),
    displaySeries: $("displaySeries"), displayMemory: $("displayMemory"), displayAns: $("displayAns"),
    displayMode: $("displayMode"), displayPrecision: $("displayPrecision"), profileHint: $("profileHint"),
    toolTabs: $("toolTabs"), toolPanel: $("toolPanel"), modelDetails: $("modelDetails"),
    resetButton: $("resetButton"), fx100msShell: $("fx100msShell"),
  };

  const DEFAULT_MODEL = "fx-100ms";
  const state = {
    modelId: DEFAULT_MODEL,
    mode: "scientific",
    angle: "deg",
    theme: "dark",
    expr: "",
    result: "",
    lastValue: null,
    ans: null,
    justEvaluated: false,
    shift: false,
    alpha: false,
    hyp: false,
    sto: false,
    sciFormat: false,
    modeMenu: 0, // 0=off, 1=COMP/SD/REG, 2=Deg/Rad/Gra, 3=Fix/Sci/Norm, 4=CLR(Mcl/Mode/All)
    historyIndex: -1,
    displayOff: false,
    status: "",
    memory: 0,
    grandTotal: 0,
    variables: {},
    history: [],
    activePanel: null,
    statsInput: "1, 2, 3, 4, 5",
    statsOutput: "",
    graphExpression: "x^2",
    graphMin: "-10",
    graphMax: "10",
    graphOutput: "",
    solveExpression: "x^2-4",
    solveOutput: "",
    tableExpression: "x^2",
    tableStart: "-2",
    tableStep: "1",
    tableCount: "5",
    program: "x^2+1",
    programX: "2",
    programOutput: "",
    baseValue: "FF",
    baseFrom: "16",
    baseTo: "10",
    baseOutput: "",
    finance: {
      principal: "1000", rate: "5", periods: "10", payment: "100",
      salvage: "200", life: "5", face: "1000", coupon: "5", discount: "4", frequency: "2",
    },
    financeOutput: "",
  };

  const FUNCTION_LABELS = {
    sin: "sin", cos: "cos", tan: "tan", asin: "sin⁻¹", acos: "cos⁻¹", atan: "tan⁻¹",
    sinh: "sinh", cosh: "cosh", tanh: "tanh", log: "log", ln: "ln", sqrt: "√", cbrt: "∛",
    exp: "eˣ", abs: "Abs", floor: "floor", ceil: "ceil", round: "round", reciprocal: "1/x",
    percent: "%", percentOf: "percentOf", rand: "rand", randint: "randint", pow: "pow",
    atan2: "atan2", mod: "mod", logn: "logₙ", root: "root", ncr: "nCr", npr: "nPr",
    gcd: "GCD", lcm: "LCM", mean: "mean", sum: "sum", stdev: "standard deviation",
    variance: "variance", median: "median", max: "max", min: "min",
    simpleInterest: "simple interest", compoundInterest: "compound interest",
    compoundAmount: "compound amount", futureValue: "future value", presentValue: "present value",
    annuityPayment: "annuity payment", depreciation: "depreciation", bondPrice: "bond price",
  };

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function currentModel() { return Catalog.getModel(state.modelId) || Catalog.MODELS[0]; }
  function currentProfile() { return currentModel().profile; }
  function hasCapability(capability) { return currentProfile().capabilities.indexOf(capability) !== -1; }
  function hasAnyCapability(capabilities) { return capabilities.some(hasCapability); }
  function finiteNumber(value) { const number = Number(value); return Number.isFinite(number) ? number : null; }

  function loadPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem("calcpro") || "{}");
      if (Catalog.getModel(saved.modelId)) state.modelId = Catalog.getModel(saved.modelId).id;
      if (saved.mode === "basic" || saved.mode === "scientific") state.mode = saved.mode;
      if (["deg", "rad", "grad"].indexOf(saved.angle) !== -1) state.angle = saved.angle;
      if (saved.theme === "light" || saved.theme === "dark") state.theme = saved.theme;
      if (Number.isFinite(Number(saved.memory))) state.memory = Number(saved.memory);
      if (saved.variables && typeof saved.variables === "object") state.variables = saved.variables;
    } catch (_) { /* Storage can be unavailable in a private WebView. */ }
  }

  function persist() {
    try {
      localStorage.setItem("calcpro", JSON.stringify({
        modelId: state.modelId, mode: state.mode, angle: state.angle, theme: state.theme,
        memory: state.memory, variables: state.variables,
      }));
    } catch (_) { /* Preferences are optional. */ }
  }

  function isExactFx100ms() {
    return true;
  }

  function hasSolarPanel(model) {
    if (model.series === "cw" && (model.tier === "991" || model.tier === "85")) return true;
    if (model.series === "ex" && (model.tier === "991" || model.tier === "85")) return true;
    if (model.series === "esplus" && (model.tier === "991" || model.tier === "85")) return true;
    if (model.series === "ms" && (model.tier === "991" || model.tier === "85")) return true;
    if (model.series === "financial" && model.tier === "200V") return true;
    return false;
  }

  function seriesHeaderLabel(model) {
    switch (model.series) {
      case "cg": return "COLOUR GRAPHING";
      case "graphic": return "GRAPHING CALCULATOR";
      case "cp": return "ClassPad II CAS";
      case "program": return "PROGRAMMABLE";
      case "financial": return "FINANCIAL CONSULTANT";
      default: return "SCIENTIFIC CALCULATOR";
    }
  }

  function seriesBadgeSvg(model) {
    if (model.series === "ms") {
      return '<svg viewBox="0 0 218 20" width="136" height="13" aria-label="S-V.P.A.M." role="img" fill="#32d1a3">'
        + '<path d="M2 2h18v3.6H7.2c-1 0-1.5.4-1.5 1s.5 1 1.5 1h9c3.4 0 5.3 1.8 5.3 4.8S19.6 18 16.2 18H1.5v-3.6h14.2c1 0 1.6-.4 1.6-1.1s-.6-1.1-1.6-1.1h-9C3.3 12.2 1.5 10.5 1.5 7.2 1.5 4 3.4 2 2 2z"/>'
        + '<rect x="26" y="8.8" width="9" height="3"/>'
        + '<path d="M39 2h5.2l5.2 11.4L54.6 2h5.2l-8 16h-4.8L39 2z"/>'
        + '<circle cx="62" cy="16" r="2.1"/>'
        + '<path d="M68 2h13.5c3.8 0 6 2 6 5.4s-2.2 5.4-6 5.4H73V18h-5V2zm5 3.6v3.7h7.7c1.2 0 1.9-.7 1.9-1.8s-.7-1.9-1.9-1.9H73z"/>'
        + '<circle cx="92" cy="16" r="2.1"/>'
        + '<path d="M107.2 2h5.6l8 16h-5.3l-5.5-11.2L104.5 18h-5.3l8-16z"/>'
        + '<circle cx="125" cy="16" r="2.1"/>'
        + '<path d="M132 2h5.4l6.4 9.5L150.2 2h5.4v16h-4.6V8.5l-5.5 8h-3.4l-5.5-8V18H132V2z"/>'
        + '<circle cx="162" cy="16" r="2.1"/>'
        + '</svg>';
    }
    if (model.series === "esplus") {
      return '<span class="fx-emblem-text fx-emblem-es">NATURAL-V.P.A.M.</span>';
    }
    if (model.series === "cw" || model.series === "ex" || model.series === "vnx") {
      return '<span class="fx-emblem-text fx-emblem-cw">CLASSWIZ</span>';
    }
    if (model.series === "cg") {
      return '<span class="fx-emblem-text fx-emblem-cg">PRIZM · COLOUR</span>';
    }
    if (model.series === "graphic") {
      return '<span class="fx-emblem-text fx-emblem-cg">POWER GRAPHIC</span>';
    }
    if (model.series === "cp") {
      return '<span class="fx-emblem-text fx-emblem-cg">ClassPad II</span>';
    }
    if (model.series === "program") {
      return '<span class="fx-emblem-text fx-emblem-prog">SUPER-FX PLUS</span>';
    }
    if (model.series === "financial") {
      return '<span class="fx-emblem-text fx-emblem-fin">FINANCIAL CONSULTANT</span>';
    }
    return '<span class="fx-emblem-text">S-V.P.A.M.</span>';
  }

  function syncBody() {
    const model = currentModel();
    const profile = model.profile;
    body.dataset.theme = state.theme;
    body.dataset.mode = state.mode;
    body.dataset.angle = state.angle;
    body.dataset.profile = profile.family;
    body.dataset.series = model.series;
    body.dataset.category = model.category;
    if (isExactFx100ms()) body.dataset.exact = "fx100ms";
    else delete body.dataset.exact;
    const variables = {
      "--device": profile.theme.device, "--device-edge": profile.theme.deviceEdge,
      "--key-bg": profile.theme.key, "--key-text": profile.theme.keyText,
      "--number-bg": profile.theme.number, "--operator-bg": profile.theme.operator,
      "--operator-text": profile.theme.operatorText, "--fn-bg": profile.theme.fn,
      "--fn-text": profile.theme.fnText, "--model-accent": profile.theme.accent,
      "--lcd-bg": profile.theme.lcd, "--lcd-text": profile.theme.lcdText,
      "--key-radius": profile.theme.radius,
    };
    Object.keys(variables).forEach((name) => body.style.setProperty(name, variables[name]));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#0f1020" : "#eef1fb");
  }

  function syncHeader() {
    const model = currentModel();
    els.seriesName.textContent = model.seriesInfo.label + (model.variant ? " · " + model.variant : "");
    els.modelName.textContent = model.name;
    els.categoryBadge.textContent = model.categoryInfo.label;
    els.displaySeries.textContent = model.seriesInfo.label.toUpperCase();
    els.displayPrecision.textContent = model.display.resolution;
    els.profileHint.textContent = model.display.name + " · " + model.seriesInfo.keys + " keys";
    els.modelSelect.value = model.id;
    document.title = model.name + " — Calc Pro";
  }

  function renderModelSelect() {
    clear(els.modelSelect);
    Catalog.CATEGORIES.forEach((category) => {
      const group = make("optgroup");
      group.label = category.label;
      Catalog.MODELS.filter((model) => model.category === category.id).forEach((model) => {
        const option = make("option", "", model.name);
        option.value = model.id;
        group.appendChild(option);
      });
      els.modelSelect.appendChild(group);
    });
    els.modelCount.textContent = String(Catalog.MODELS.length);
  }

  function renderCategoryFilter() {
    clear(els.categoryFilter);
    const all = make("option", "", "All categories");
    all.value = "all";
    els.categoryFilter.appendChild(all);
    Catalog.CATEGORIES.forEach((category) => {
      const option = make("option", "", category.label);
      option.value = category.id;
      els.categoryFilter.appendChild(option);
    });
  }

  function renderBrowser() {
    const query = els.modelSearch.value.trim().toLowerCase();
    const category = els.categoryFilter.value || "all";
    const models = Catalog.MODELS.filter((model) => {
      const matchesCategory = category === "all" || model.category === category;
      const haystack = (model.name + " " + model.seriesInfo.label + " " + model.generation + " " + model.variant).toLowerCase();
      return matchesCategory && (!query || haystack.indexOf(query) !== -1);
    });
    els.browserResultCount.textContent = models.length + " of " + Catalog.MODELS.length + " models";
    clear(els.modelResults);
    models.forEach((model) => {
      const button = make("button", "model-result" + (model.id === state.modelId ? " selected" : ""));
      button.type = "button";
      button.dataset.modelId = model.id;
      button.appendChild(make("span", "model-result-name", model.name));
      button.appendChild(make("span", "model-result-meta", model.seriesInfo.label + " · " + model.categoryInfo.short));
      els.modelResults.appendChild(button);
    });
    if (!models.length) els.modelResults.appendChild(make("p", "empty-state", "No models match this search."));
  }

  function selectModel(id) {
    const model = Catalog.getModel(id);
    if (!model) return;
    state.modelId = model.id;
    state.expr = "";
    state.result = "";
    state.lastValue = null;
    state.ans = null;
    state.justEvaluated = false;
    state.shift = false;
    state.alpha = false;
    state.hyp = false;
    state.sto = false;
    state.sciFormat = false;
    state.historyIndex = -1;
    state.displayOff = false;
    state.status = model.name + " profile loaded";
    state.memory = 0;
    state.grandTotal = 0;
    state.variables = {};
    state.activePanel = null;
    syncBody();
    syncHeader();
    renderFx100ms();
    renderKeypad();
    renderToolTabs();
    renderToolPanel();
    renderDetails();
    renderBrowser();
    updateDisplay();
    persist();
    els.browserPanel.hidden = true;
    els.browserToggle.setAttribute("aria-expanded", "false");
  }

  function effectiveKey(key) {
    if (state.shift && key.shift) {
      return Object.assign({}, key, key.shift, { shift: null, type: key.shift.type || key.type });
    }
    if (state.alpha && key.alpha) {
      return Object.assign({}, key, key.alpha, { alpha: null, type: key.alpha.type || key.type });
    }
    return key;
  }

  function functionFromValue(value) {
    const match = String(value || "").match(/^([a-z][a-z0-9]*)\(/i);
    return match ? match[1].toLowerCase() : null;
  }

  const ACTION_CAPABILITIES = {
    solve: ["equations", "calculus"], base: ["base"], constants: ["constants"],
    "panel:graph": ["graphing"], "panel:stats": ["statistics"], "panel:solve": ["equations", "calculus"],
    "panel:table": ["spreadsheet"], "panel:program": ["programming"], "panel:finance": ["financial"],
    "panel:tools": ["calculus", "matrix", "vector"], programRun: ["programming"],
    gt: ["financial"], "finance:taxMinus": ["financial"], "finance:taxPlus": ["financial"],
  };

  function keyAvailable(key) {
    const profile = currentProfile();
    const capabilities = ACTION_CAPABILITIES[key.action] || [];
    if (capabilities.length && !hasAnyCapability(capabilities)) return false;
    const fn = functionFromValue(key.value);
    const profileFn = fn && profile.functions.find((allowed) => allowed.toLowerCase() === fn);
    const basicFn = fn && profile.basicFunctions.find((allowed) => allowed.toLowerCase() === fn);
    if (fn && !profileFn) return false;
    if (state.mode === "basic" && fn && !basicFn) return false;
    return true;
  }

  function renderKeypad() {
    clear(els.keypad);
    const model = currentModel();
    const rows = state.mode === "basic" ? model.layouts.basic : model.layouts.scientific;
    els.keypad.style.setProperty("--keypad-columns", "5");
    rows.forEach((row) => row.forEach((original) => {
      const key = effectiveKey(original);
      const button = make("button", "key " + (key.type || "action") + (key.span === 2 ? " span-2" : ""));
      button.type = "button";
      button.dataset.action = key.action;
      button.dataset.value = key.value || "";
      button.dataset.keyLabel = key.label;
      const available = keyAvailable(key);
      button.disabled = !available;
      if (!available) {
        button.classList.add("unsupported");
        button.title = "This function is not included in the " + model.name + " profile";
      } else {
        button.title = key.label + (key.shift && !state.shift ? " · SHIFT: " + key.shift.label : "");
      }
      const label = make("span", "key-label", key.label);
      button.appendChild(label);
      if (original.shift && !state.shift) button.appendChild(make("span", "key-shift-label", original.shift.label));
      if (state.shift && original.shift) button.appendChild(make("span", "key-shift-label", "SHIFT"));
      if (state.alpha && !original.shift) button.appendChild(make("span", "key-shift-label", "ALPHA"));
      button.addEventListener("click", () => handleKey(original));
      els.keypad.appendChild(button);
    }));
  }

  function computationOptions(extra) {
    const profile = currentProfile();
    const variables = Object.assign({}, state.variables, extra && extra.variables ? extra.variables : {});
    if (state.ans !== null) variables.ans = state.ans;
    const options = {
      allowedFunctions: state.mode === "basic" ? profile.basicFunctions : profile.functions,
      variables: variables,
    };
    if (extra) Object.keys(extra).forEach((key) => { if (key !== "variables") options[key] = extra[key]; });
    return options;
  }

  function toolOptions(extra) {
    const profile = currentProfile();
    const variables = Object.assign({}, state.variables, extra && extra.variables ? extra.variables : {});
    if (state.ans !== null) variables.ans = state.ans;
    const options = { allowedFunctions: profile.functions, variables: variables };
    if (extra) Object.keys(extra).forEach((key) => { if (key !== "variables") options[key] = extra[key]; });
    return options;
  }

  function formatValue(value) {
    const model = currentModel();
    const precision = model.category === "standard" ? 10 : 12;
    return Core.format(value, precision);
  }

  function formatFx100msParts(text) {
    if (!text) return { mantissa: "", exp: "" };
    const m = String(text).match(/^(-?\d+(?:\.\d+)?)e([+-]?\d+)$/i);
    if (m) {
      const expNum = Number(m[2]);
      const sign = expNum < 0 ? "−" : "";
      const absExp = String(Math.abs(expNum)).padStart(2, "0");
      return { mantissa: m[1], exp: sign + absExp };
    }
    return { mantissa: String(text), exp: "" };
  }

  function updateDisplay() {
    els.expr.textContent = state.displayOff ? "OFF" : (state.expr || "0");
    els.result.textContent = state.displayOff ? "" : state.result;
    els.status.textContent = state.status || "";
    els.angleToggle.textContent = state.angle.toUpperCase();
    els.displayMode.textContent = state.activePanel ? state.activePanel.toUpperCase() : (state.mode === "basic" ? "BASIC" : "MATH");
    els.displayMemory.classList.toggle("active", state.memory !== 0);
    els.displayAns.classList.toggle("active", state.ans !== null);
    els.displayMemory.textContent = state.memory !== 0 ? "M " + formatValue(state.memory) : "M";
    els.displayAns.textContent = state.ans !== null ? "Ans " + formatValue(state.ans) : "Ans";
    updateFx100msDisplay();
  }

  function updateFx100msDisplay() {
    const lcd = $("fxLcd");
    if (!lcd) {
      updateFxCg100Display();
      updateFx350cwDisplay();
      return;
    }
    lcd.classList.toggle("off", state.displayOff);

    const exprEl = $("fxLcdExpr");
    const resultEl = $("fxLcdResult");
    const sciEl = $("fxLcdSci");
    const expEl = $("fxLcdExp");
    const statusEl = $("fxLcdStatus");

    const rawExpr = state.expr || "";
    const showMenu = state.modeMenu > 0 && !state.displayOff;
    let parts = { mantissa: "", exp: "" };
    lcd.classList.toggle("menu-mode", showMenu);
    if (showMenu) {
      const menus = {
        1: ["COMP  SD   REG", " 1    2     3 "],
        2: ["Deg   Rad  Gra", " 1    2     3 "],
        3: ["Fix   Sci  Norm", " 1    2     3 "],
        4: ["Mcl   Mode All", " 1    2     3 "],
      };
      const m = menus[state.modeMenu];
      if (exprEl) exprEl.textContent = m[0];
      if (resultEl) resultEl.textContent = m[1];
      if (sciEl) sciEl.classList.remove("active");
      if (statusEl) statusEl.textContent = "";
    } else {
      if (exprEl) exprEl.textContent = rawExpr;
      const showVal = state.result !== "" ? state.result : (state.expr ? "" : "0");
      parts = formatFx100msParts(showVal);
      if (resultEl) resultEl.textContent = parts.mantissa;
      if (sciEl) sciEl.classList.toggle("active", !!parts.exp);
      if (expEl) expEl.textContent = parts.exp;
      if (statusEl) statusEl.textContent = state.status || "";
    }

    const toggle = (id, on) => { const el = $(id); if (el) el.classList.toggle("on", !!on); };
    toggle("fxIndS", state.shift);
    toggle("fxIndA", state.alpha);
    toggle("fxIndM", state.memory !== 0);
    toggle("fxIndSto", state.sto);
    toggle("fxIndD", state.angle === "deg");
    toggle("fxIndR", state.angle === "rad");
    toggle("fxIndG", state.angle === "grad");
    toggle("fxIndSci", state.sciFormat || !!parts.exp);
    toggle("fxIndHyp", state.hyp);
    toggle("fxArrowUp", state.history.length > 0);
    toggle("fxArrowDown", state.historyIndex > 0);

    const shiftBtn = $("fxBtnShift");
    const alphaBtn = $("fxBtnAlpha");
    const hypBtn = $("fxBtnHyp");
    if (shiftBtn) shiftBtn.classList.toggle("active", state.shift);
    if (alphaBtn) alphaBtn.classList.toggle("active", state.alpha);
    if (hypBtn) hypBtn.classList.toggle("active-mod", state.hyp);
  }

  function makeFxTop(items, center) {
    const row = make("div", "fx-key-top" + (center ? " center" : ""));
    items.forEach((item) => {
      if (!item) return;
      row.appendChild(make("span", "fx-lg-" + (item.c || "gold"), item.t));
    });
    return row;
  }

  function makeFxKey(spec, cls) {
    const slot = make("div", "fx-key-slot");
    slot.appendChild(makeFxTop(spec.top || [], spec.centerTop));
    const btn = make("button", cls + (spec.extraCls ? " " + spec.extraCls : ""));
    btn.type = "button";
    if (spec.id) btn.id = spec.id;
    btn.innerHTML = spec.html !== undefined ? spec.html : spec.label;
    btn.title = spec.title || spec.label || "";
    btn.addEventListener("click", () => handleFx100msKey(spec));
    slot.appendChild(btn);
    if (spec.bottom) {
      const bot = make("div", "fx-key-bottom");
      spec.bottom.forEach((item) => bot.appendChild(make("span", "fx-lg-" + (item.c || "gold"), item.t)));
      slot.appendChild(bot);
    }
    return slot;
  }

  function renderFx100ms() {
    const shell = els.fx100msShell;
    if (!shell) return;
    clear(shell);
    if (!isExactFx100ms()) return;

    const model = currentModel();
    if (model.id === "fx-cg100") {
      renderFxCg100();
      return;
    }
    if (model.id === "fx-350cw" || model.id === "fx-570cw" || model.id === "fx-82cw") {
      renderFx350cw();
      return;
    }
    const is100ms2 = model.id === "fx-100ms-2";
    const is82ms2pk = model.id === "fx-82ms-2-pk";
    const is82ms2 = model.id === "fx-82ms-2";
    const is82Layout = is82ms2 || is82ms2pk;
    const isMs2Exact = is100ms2 || is82ms2 || is82ms2pk;
    const modelName = is100ms2 ? "fx-100MS" : (is82Layout ? "fx-82MS" : model.name);
    const bodyEl = make("div", "fx-body fx-series-" + model.series
      + (model.variant ? " fx-var-" + model.variant.toLowerCase() : "")
      + (model.generation === "2nd edition" ? " fx-gen-2" : "")
      + (isMs2Exact ? " fx-exact-100ms2" : "")
      + (is82ms2pk ? " fx-exact-82ms2pk" : ""));

    /* --- Glossy black upper bezel --- */
    const bezel = make("div", "fx-bezel");
    const brandRow = make("div", "fx-brand-row");
    const casioSvg = make("span", "fx-casio-logo");
    /* Pure vector SVG paths so Realme/Android custom system fonts never distort CASIO */
    casioSvg.innerHTML = '<svg viewBox="0 0 130 22" width="84" height="15" aria-label="CASIO" role="img" fill="' + (is82ms2pk ? "#faf5f6" : (is100ms2 ? "#d9dad6" : "#f5f6f8")) + '">'
      + '<path d="M18 2h-9C4 2 1 5 1 11s3 9 8 9h9v-4.2H9.6c-2.6 0-3.8-1.4-3.8-4.8s1.2-4.8 3.8-4.8H18V2z"/>'
      + '<path d="M35.5 2h-5.8L22 20h5.2l1.3-3.6h8.2L38 20h5.2L35.5 2zm-5.6 10.6l2.7-7.1 2.7 7.1h-5.4z"/>'
      + '<path d="M62 2h-9.2c-4.4 0-6.8 2.1-6.8 5.4 0 3.2 2.3 4.6 6.2 5.2l3.8.6c2.1.3 2.9.8 2.9 1.7 0 1-.9 1.5-2.8 1.5H46.5V20h9.8c4.8 0 7.3-2.1 7.3-5.5 0-3.2-2.3-4.6-6.2-5.2l-3.8-.6c-2.1-.3-2.9-.8-2.9-1.6 0-1 .9-1.4 2.8-1.4H62V2z"/>'
      + '<path d="M68 2h5.2v18H68V2z"/>'
      + '<path d="M90 2c-6.2 0-10.2 3.5-10.2 9s4 9 10.2 9 10.2-3.5 10.2-9-4-9-10.2-9zm0 14c-3.3 0-5.1-1.9-5.1-5s1.8-5 5.1-5 5.1 1.9 5.1 5-1.8 5-5.1 5z"/>'
      + '</svg>';
    brandRow.appendChild(casioSvg);
    const titleWrap = make("span", "fx-model-title");
    if (!isMs2Exact) {
      titleWrap.appendChild(make("span", "fx-sci-label", seriesHeaderLabel(model)));
    }
    const modelBtn = make("button", "fx-model-name fx-model-trigger", modelName);
    modelBtn.type = "button";
    modelBtn.title = "Tap to change CASIO model";
    modelBtn.setAttribute("aria-label", "Change CASIO model (" + model.name + ")");
    modelBtn.addEventListener("click", () => {
      if (!els.browserPanel) return;
      els.browserPanel.hidden = !els.browserPanel.hidden;
      if (els.browserToggle) els.browserToggle.setAttribute("aria-expanded", String(!els.browserPanel.hidden));
      if (!els.browserPanel.hidden) renderBrowser();
    });
    titleWrap.appendChild(modelBtn);
    brandRow.appendChild(titleWrap);
    bezel.appendChild(brandRow);
    const svpamRow = make("div", "fx-emblem-row");
    const svpamEl = make("div", "fx-svpam");
    if (isMs2Exact) {
      svpamEl.innerHTML = '<svg viewBox="0 0 218 20" width="136" height="13" aria-label="S-V.P.A.M." role="img" fill="' + (is82ms2pk ? "#faf5f6" : "#d9dad6") + '">'
        + '<path d="M2 2h18v3.6H7.2c-1 0-1.5.4-1.5 1s.5 1 1.5 1h9c3.4 0 5.3 1.8 5.3 4.8S19.6 18 16.2 18H1.5v-3.6h14.2c1 0 1.6-.4 1.6-1.1s-.6-1.1-1.6-1.1h-9C3.3 12.2 1.5 10.5 1.5 7.2 1.5 4 3.4 2 2 2z"/>'
        + '<rect x="26" y="8.8" width="9" height="3"/>'
        + '<path d="M39 2h5.2l5.2 11.4L54.6 2h5.2l-8 16h-4.8L39 2z"/>'
        + '<circle cx="62" cy="16" r="2.1"/>'
        + '<path d="M68 2h13.5c3.8 0 6 2 6 5.4s-2.2 5.4-6 5.4H73V18h-5V2zm5 3.6v3.7h7.7c1.2 0 1.9-.7 1.9-1.8s-.7-1.9-1.9-1.9H73z"/>'
        + '<circle cx="92" cy="16" r="2.1"/>'
        + '<path d="M107.2 2h5.6l8 16h-5.3l-5.5-11.2L104.5 18h-5.3l8-16z"/>'
        + '<circle cx="125" cy="16" r="2.1"/>'
        + '<path d="M132 2h5.4l6.4 9.5L150.2 2h5.4v16h-4.6V8.5l-5.5 8h-3.4l-5.5-8V18H132V2z"/>'
        + '<circle cx="162" cy="16" r="2.1"/>'
        + '</svg>';
    } else {
      svpamEl.innerHTML = seriesBadgeSvg(model);
    }
    svpamRow.appendChild(svpamEl);
    if (isMs2Exact) {
      svpamRow.appendChild(make("span", "fx-2nd-edition", "2nd edition"));
    } else if (hasSolarPanel(model)) {
      const solar = make("div", "fx-solar", "");
      solar.setAttribute("aria-label", "Solar panel");
      svpamRow.appendChild(solar);
    }
    bezel.appendChild(svpamRow);

    const lcdFrame = make("div", "fx-lcd-frame");
    const lcd = make("div", "fx-lcd");
    lcd.id = "fxLcd";

    const indRow = make("div", "fx-lcd-indicators");
    const indLeft = make("span", "fx-ind-left");
    const mkInd = (id, text, cls) => {
      const s = make("span", "fx-ind" + (cls ? " " + cls : ""), text);
      s.id = id;
      return s;
    };
    indLeft.appendChild(mkInd("fxIndS", "S", "boxed"));
    indLeft.appendChild(mkInd("fxIndA", "A", "boxed"));
    indLeft.appendChild(mkInd("fxIndM", "M"));
    indLeft.appendChild(mkInd("fxIndSto", "STO"));
    indLeft.appendChild(mkInd("fxIndHyp", "HYP"));
    indRow.appendChild(indLeft);

    const dInd = mkInd("fxIndD", "D", "boxed fx-ind-angle");
    const rInd = mkInd("fxIndR", "R", "boxed fx-ind-angle");
    const gInd = mkInd("fxIndG", "G", "boxed fx-ind-angle");
    [dInd, rInd, gInd].forEach((n) => n.addEventListener("click", cycleAngle));
    indRow.appendChild(dInd);
    indRow.appendChild(rInd);
    indRow.appendChild(gInd);
    indRow.appendChild(mkInd("fxIndSci", "SCI"));
    lcd.appendChild(indRow);

    const statusEl = make("div", "fx-lcd-status", "");
    statusEl.id = "fxLcdStatus";
    lcd.appendChild(statusEl);

    const exprWrap = make("div", "fx-lcd-expr-wrap");
    const exprEl = make("div", "fx-lcd-expr", "");
    exprEl.id = "fxLcdExpr";
    exprWrap.appendChild(exprEl);
    const arrows = make("div", "fx-lcd-arrows");
    const up = make("span", "", "▲"); up.id = "fxArrowUp";
    const down = make("span", "", "▼"); down.id = "fxArrowDown";
    arrows.appendChild(up); arrows.appendChild(down);
    exprWrap.appendChild(arrows);
    lcd.appendChild(exprWrap);

    const resRow = make("div", "fx-lcd-result-row");
    const resEl = make("div", "fx-lcd-result", "0");
    resEl.id = "fxLcdResult";
    const sciEl = make("div", "fx-lcd-sci");
    sciEl.id = "fxLcdSci";
    sciEl.appendChild(make("span", "fx-lcd-x10", "×10"));
    const expEl = make("span", "fx-lcd-exp", "");
    expEl.id = "fxLcdExp";
    sciEl.appendChild(expEl);
    resRow.appendChild(resEl);
    resRow.appendChild(sciEl);
    lcd.appendChild(resRow);

    lcdFrame.appendChild(lcd);
    bezel.appendChild(lcdFrame);
    bodyEl.appendChild(bezel);

    /* --- Keypad surface --- */
    const pad = make("div", "fx-pad");

    /* Control row: SHIFT / ALPHA | REPLAY | MODE CLR / ON */
    const ctrl = make("div", "fx-control-row");
    const mkPill = (id, legendItems, fn, title) => {
      const wrap = make("div", "fx-pill-wrap");
      const leg = make("div", "fx-pill-legend");
      legendItems.forEach((it) => leg.appendChild(make("span", "fx-lg-" + it.c, it.t)));
      const btn = make("button", "fx-pill-btn");
      btn.type = "button"; btn.id = id; btn.title = title;
      btn.setAttribute("aria-label", title);
      btn.addEventListener("click", fn);
      wrap.appendChild(leg);
      wrap.appendChild(btn);
      return wrap;
    };

    const leftPills = make("div", "fx-pill-pair");
    leftPills.appendChild(mkPill("fxBtnShift", [{ c: "gold", t: "SHIFT" }], () => {
      state.shift = !state.shift; state.alpha = false; state.sto = false; updateFx100msDisplay();
    }, "SHIFT"));
    leftPills.appendChild(mkPill("fxBtnAlpha", [{ c: "red", t: "ALPHA" }], () => {
      state.alpha = !state.alpha; state.shift = false; state.sto = false; updateFx100msDisplay();
    }, "ALPHA"));

    const replayWrap = make("div", "fx-replay-wrap");
    if (isMs2Exact) {
      if (is100ms2) replayWrap.appendChild(make("span", "fx-ms2-copy", "COPY"));
      const dpad = make("div", "fx-ms2-dpad");
      const mkDpad = (cls, dir, label) => {
        const b = make("button", "fx-ms2-dbtn " + cls, "");
        b.type = "button"; b.setAttribute("aria-label", label);
        b.addEventListener("click", () => handleFxReplay(dir));
        return b;
      };
      dpad.appendChild(mkDpad("up", "up", "Replay up"));
      dpad.appendChild(mkDpad("left", "left", "Replay left"));
      dpad.appendChild(mkDpad("right", "right", "Replay right"));
      dpad.appendChild(mkDpad("down", "down", "Replay down"));
      replayWrap.appendChild(dpad);
    } else {
      const cradle = make("div", "fx-replay-cradle");
      const ring = make("div", "fx-replay-ring");
      ring.appendChild(make("span", "fx-replay-copy", "COPY"));
      ring.appendChild(make("span", "fx-replay-text", "REPLAY"));
      const mkArrow = (cls, sym, dir) => {
        const b = make("button", "fx-replay-btn " + cls, sym);
        b.type = "button"; b.setAttribute("aria-label", "Replay " + dir);
        b.addEventListener("click", () => handleFxReplay(dir));
        return b;
      };
      ring.appendChild(mkArrow("fx-replay-up", "▲", "up"));
      ring.appendChild(mkArrow("fx-replay-down", "▼", "down"));
      ring.appendChild(mkArrow("fx-replay-left", "◄", "left"));
      ring.appendChild(mkArrow("fx-replay-right", "►", "right"));
      cradle.appendChild(ring);
      replayWrap.appendChild(cradle);
    }

    const rightPills = make("div", "fx-pill-pair");
    rightPills.appendChild(mkPill("fxBtnMode", [{ c: "white", t: "MODE" }, { c: "gold", t: "CLR" }], () => {
      state.activePanel = null;
      if (state.shift) {
        state.shift = false;
        state.modeMenu = state.modeMenu === 4 ? 0 : 4;
      } else if (state.modeMenu >= 1 && state.modeMenu < 3) {
        state.modeMenu += 1;
      } else if (state.modeMenu === 3) {
        state.modeMenu = 0;
      } else {
        state.modeMenu = 1;
      }
      state.status = "";
      renderToolPanel();
      updateDisplay();
    }, "MODE / CLR"));
    rightPills.appendChild(mkPill("fxBtnOn", [{ c: "white", t: "ON" }], () => {
      state.displayOff = false; state.shift = false; state.alpha = false; state.hyp = false; state.sto = false;
      state.modeMenu = 0; state.activePanel = null;
      state.status = "";
      renderToolPanel();
      updateDisplay();
    }, "ON"));

    ctrl.appendChild(leftPills);
    ctrl.appendChild(replayWrap);
    ctrl.appendChild(rightPills);
    pad.appendChild(ctrl);

    /* Scientific grid (6 columns, Row 1 leaves cols 3-4 for REPLAY pad) */
    const sciGrid = make("div", "fx-sci-grid");
    const sciRow1Left = is82Layout ? [
      { html: "<i>x</i><sup>−1</sup>", extraCls: "italic", top: [{ c: "gold", t: "x!" }], centerTop: true, fx: "inv" },
      { label: "nCr", extraCls: "sm", top: [{ c: "gold", t: "nPr" }], centerTop: true, fx: "ncr" },
    ] : [
      { label: "CALC", extraCls: "sm", top: [{ c: "gold", t: "SOLVE" }, { c: "red", t: "=" }], fx: "calc" },
      { html: "∫<i>dx</i>", extraCls: "italic", top: [{ c: "gold", t: "d/dx" }, { c: "red", t: ":" }], fx: "integral" },
    ];
    sciRow1Left.forEach((s) => sciGrid.appendChild(makeFxKey(s, "fx-btn-sci")));
    sciGrid.appendChild(make("div", "fx-sci-spacer"));
    const sciRow1Right = is82Layout ? [
      { label: "Pol(", extraCls: "sm", top: [{ c: "gold", t: "Rec(" }, { c: "red", t: ":" }], fx: "pol" },
      { html: "<i>x</i><sup>3</sup>", extraCls: "italic", top: [{ c: "gold", t: "³√" }], centerTop: true, fx: "cube" },
    ] : [
      { html: "<i>x</i><sup>−1</sup>", extraCls: "italic", top: [{ c: "gold", t: "x!" }, { c: "cyan", t: "LOGIC" }], fx: "inv" },
      { html: "<i>x</i><sup>3</sup>", extraCls: "italic", top: [{ c: "gold", t: "³√" }], fx: "cube" },
    ];
    sciRow1Right.forEach((s) => sciGrid.appendChild(makeFxKey(s, "fx-btn-sci")));

    const sciRows = [
      // Row 2
      { html: "<i>a</i><sup>b</sup>/<sub>c</sub>", extraCls: "sm", top: [{ c: "gold", t: "d/c" }], fx: "frac" },
      { html: "√", top: [], fx: "sqrt" },
      { html: "<i>x</i><sup>2</sup>", extraCls: "italic", top: [{ c: "cyan", t: "DEC" }], centerTop: true, fx: "sq" },
      { html: "∧", top: [{ c: "gold", t: "ˣ√" }, { c: "cyan", t: "HEX" }], fx: "pow" },
      { label: "log", top: [{ c: "gold", t: "10ˣ" }, { c: "cyan", t: "BIN" }], fx: "log" },
      { label: "ln", top: [{ c: "gold", t: "eˣ" }, { c: "cyan", t: "OCT" }, { c: "red", t: "e" }], fx: "ln" },
      // Row 3
      { label: "(−)", extraCls: "sm", top: [{ c: "gold", t: "∠" }, { c: "red", t: "A" }], fx: "neg", alpha: "a" },
      { label: "°′″", extraCls: "sm", top: [{ c: "gold", t: "←" }, { c: "red", t: "B" }], fx: "dms", alpha: "b" },
      { id: "fxBtnHyp", label: "hyp", top: [{ c: "red", t: "C" }], fx: "hyp", alpha: "c" },
      { label: "sin", top: [{ c: "gold", t: "sin⁻¹" }, { c: "red", t: "D" }], fx: "sin", alpha: "d" },
      { label: "cos", top: [{ c: "gold", t: "cos⁻¹" }, { c: "red", t: "E" }], fx: "cos", alpha: "e" },
      { label: "tan", top: [{ c: "gold", t: "tan⁻¹" }, { c: "red", t: "F" }], fx: "tan", alpha: "f" },
      // Row 4
      { label: "RCL", extraCls: "sm", top: [{ c: "gold", t: "STO" }], centerTop: true, fx: "rcl" },
      { label: "ENG", extraCls: "sm", top: [{ c: "gold", t: "←" }, { c: "red", t: "i" }], fx: "eng" },
      { label: "(", top: [], bottom: [{ c: "gold", t: "arg" }], fx: "lparen" },
      { label: ")", top: [{ c: "red", t: "X" }], bottom: [{ c: "gold", t: "Abs" }], fx: "rparen", alpha: "x" },
      { label: ",", top: [{ c: "gold", t: ";" }, { c: "red", t: "Y" }], bottom: [{ c: "gold", t: "Conjg" }], fx: "comma", alpha: "y" },
      { label: "M+", extraCls: "sm", top: [{ c: "gold", t: "M−" }, { c: "red", t: "M" }], bottom: [{ c: "cyan", t: "DT" }, { c: "gold", t: "CL" }], fx: "mplus" },
    ];
    sciRows.forEach((s) => sciGrid.appendChild(makeFxKey(s, "fx-btn-sci")));
    pad.appendChild(sciGrid);

    /* Numeric grid (5 columns, silver-grey + dusty coral-pink DEL / AC) */
    const numGrid = make("div", "fx-num-grid");
    const numKeys = [
      // Row 1
      { label: "7", top: [{ c: "gold", t: "M" }], centerTop: true, insert: "7", type: "number" },
      { label: "8", top: [{ c: "gold", t: "G" }], centerTop: true, insert: "8", type: "number" },
      { label: "9", top: [{ c: "gold", t: "T" }], centerTop: true, insert: "9", type: "number" },
      { label: "DEL", extraCls: "pink", top: [{ c: "gold", t: "INS" }], centerTop: true, fx: "del" },
      { label: "AC", extraCls: "pink", top: [{ c: "gold", t: "OFF" }], centerTop: true, fx: "ac" },
      // Row 2
      { label: "4", top: [{ c: "gold", t: "μ" }], centerTop: true, insert: "4", type: "number" },
      { label: "5", top: [{ c: "gold", t: "m" }], centerTop: true, insert: "5", type: "number" },
      { label: "6", top: [{ c: "gold", t: "k" }], centerTop: true, insert: "6", type: "number" },
      { html: '<svg viewBox="0 0 20 20" width="16" height="16" fill="#fff"><path d="M4.2 2.4L10 8.2l5.8-5.8 1.8 1.8L11.8 10l5.8 5.8-1.8 1.8L10 11.8l-5.8 5.8-1.8-1.8L8.2 10 2.4 4.2z"/></svg>', extraCls: "op", top: [{ c: "gold", t: "nPr" }], centerTop: true, fx: "mul" },
      { html: '<svg viewBox="0 0 20 20" width="18" height="18" fill="#fff"><circle cx="10" cy="4.2" r="2.1"/><rect x="2" y="8.4" width="16" height="3.2" rx="1"/><circle cx="10" cy="15.8" r="2.1"/></svg>', extraCls: "op", top: [{ c: "gold", t: "nCr" }], centerTop: true, fx: "div" },
      // Row 3
      { label: "1", top: [{ c: "gold", t: "S-SUM" }, { c: "cyan", t: "f" }], fx: "num1" },
      { label: "2", top: [{ c: "gold", t: "S-VAR" }, { c: "cyan", t: "p" }], fx: "num2" },
      { label: "3", top: [{ c: "gold", t: "DISTR" }, { c: "cyan", t: "n" }], insert: "3", type: "number" },
      { html: '<svg viewBox="0 0 20 20" width="18" height="18" fill="#fff"><rect x="8.3" y="2" width="3.4" height="16" rx="1"/><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', extraCls: "op", top: [{ c: "red", t: "▶r∠θ" }, { c: "gold", t: "Pol(" }], fx: "add" },
      { html: '<svg viewBox="0 0 20 20" width="18" height="18" fill="#fff"><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', extraCls: "op", top: [{ c: "red", t: "▶a+bi" }, { c: "gold", t: "Rec(" }], fx: "sub" },
      // Row 4
      { label: "0", top: [{ c: "gold", t: "Rnd" }], centerTop: true, fx: "num0" },
      { html: '<svg viewBox="0 0 12 12" width="7" height="7" fill="#fff"><circle cx="6" cy="6" r="4.5"/></svg>', extraCls: "op", top: [{ c: "gold", t: "Ran#" }], centerTop: true, fx: "dot" },
      { label: isMs2Exact ? "" : "EXP", html: isMs2Exact ? "×10<i><sup>x</sup></i>" : undefined, extraCls: "word", top: [{ c: "gold", t: "π" }], centerTop: true, fx: "exp" },
      { label: "Ans", extraCls: "word", top: [{ c: "gold", t: "DRG▶" }], centerTop: true, fx: "ans" },
      { html: '<svg viewBox="0 0 20 20" width="18" height="18" fill="#fff"><rect x="2" y="5.5" width="16" height="3.2" rx="1"/><rect x="2" y="11.3" width="16" height="3.2" rx="1"/></svg>', extraCls: "op", top: [{ c: "red", t: "Re⇔Im" }, { c: "gold", t: "%" }], fx: "eq" },
    ];
    numKeys.forEach((s) => numGrid.appendChild(makeFxKey(s, "fx-btn-num")));
    pad.appendChild(numGrid);

    bodyEl.appendChild(pad);
    shell.appendChild(bodyEl);
    updateFx100msDisplay();
  }

  function handleFxReplay(dir) {
    if (state.displayOff) return;
    if (dir === "up" && state.history.length) {
      state.historyIndex = Math.min(state.historyIndex + 1, state.history.length - 1);
      const entry = state.history[state.historyIndex];
      if (entry) { state.expr = entry.expression; state.result = entry.result; state.justEvaluated = true; }
    } else if (dir === "down" && state.history.length) {
      if (state.historyIndex > 0) {
        state.historyIndex -= 1;
        const entry = state.history[state.historyIndex];
        if (entry) { state.expr = entry.expression; state.result = entry.result; state.justEvaluated = true; }
      } else {
        state.historyIndex = -1;
        state.expr = ""; state.result = ""; state.justEvaluated = false;
      }
    } else if (dir === "left") {
      state.justEvaluated = false;
      state.status = "Edit mode";
    } else if (dir === "right") {
      state.justEvaluated = false;
      state.status = "";
    }
    updateDisplay();
  }

  function handleFx100msKey(spec) {
    const sh = state.shift;
    const al = state.alpha;
    const hy = state.hyp;
    state.status = "";

    /* Real CASIO in-LCD MODE / CLR menu handling — zero web popups! */
    if (state.modeMenu > 0) {
      const choice = spec.fx === "num1" ? "1" : spec.fx === "num2" ? "2" : spec.insert === "3" ? "3" : null;
      if (spec.fx === "ac" && !sh) {
        state.modeMenu = 0;
        updateDisplay();
        return;
      }
      if (choice) {
        const m = state.modeMenu;
        state.modeMenu = 0;
        if (m === 1) {
          if (choice === "1") { state.status = "COMP"; }
          else if (choice === "2") { state.status = "SD"; }
          else if (choice === "3") { state.status = "REG"; }
        } else if (m === 2) {
          state.angle = choice === "1" ? "deg" : choice === "2" ? "rad" : "grad";
          syncBody();
          persist();
        } else if (m === 3) {
          state.sciFormat = choice === "2";
          if (state.lastValue !== null) {
            state.result = state.sciFormat ? Number(state.lastValue).toExponential(9).replace(/\.?0+e/, "e") : formatValue(state.lastValue);
          }
          state.status = choice === "1" ? "FIX" : choice === "2" ? "SCI" : "NORM";
        } else if (m === 4) {
          if (choice === "1") { state.memory = 0; state.status = "Mem clear"; persist(); }
          else if (choice === "2") { state.angle = "deg"; state.sciFormat = false; syncBody(); persist(); state.status = "Mode Reset"; }
          else if (choice === "3") { resetAll(); state.status = "Reset All"; return; }
        }
        updateDisplay();
        return;
      }
    }

    if (spec.fx === "hyp") {
      if (al && spec.alpha) { state.alpha = false; insertValue(spec.alpha, "constant"); return; }
      state.hyp = !state.hyp; state.shift = false; state.alpha = false;
      updateFx100msDisplay();
      return;
    }

    if (al && spec.alpha) {
      state.alpha = false; state.shift = false;
      insertValue(spec.alpha, "constant");
      return;
    }

    if (state.sto && spec.alpha) {
      try {
        const val = state.lastValue !== null ? state.lastValue : Core.compute(state.expr, state.angle, computationOptions());
        state.variables[spec.alpha] = val || 0;
        state.status = "→ " + spec.alpha.toUpperCase();
        persist();
      } catch (err) { state.status = err.message || "Math error"; }
      state.sto = false;
      updateDisplay();
      return;
    }

    if (spec.insert !== undefined && !sh && !al) {
      insertValue(spec.insert, spec.type || "number");
      return;
    }

    state.shift = false; state.alpha = false; state.hyp = false;

    switch (spec.fx) {
      case "calc": openPanel("solve"); break;
      case "integral": openPanel("solve"); break;
      case "inv": insertValue(sh ? "!" : "reciprocal(", sh ? "operator" : "function"); break;
      case "cube": insertValue(sh ? "cbrt(" : "^(3)", sh ? "function" : "operator"); break;
      case "frac": insertValue("/", "operator"); break;
      case "sqrt": insertValue("sqrt(", "function"); break;
      case "sq": insertValue("^(2)", "operator"); break;
      case "pow": insertValue(sh ? "root(" : "^", sh ? "function" : "operator"); break;
      case "log": insertValue(sh ? "pow(10," : "log(", "function"); break;
      case "ln":
        if (al) insertValue("e", "constant");
        else insertValue(sh ? "exp(" : "ln(", "function");
        break;
      case "neg": handleKey({ action: "neg" }); break;
      case "dms": state.status = "Angle: " + state.angle.toUpperCase(); break;
      case "sin": insertValue(sh ? (hy ? "asinh(" : "asin(") : (hy ? "sinh(" : "sin("), "function"); break;
      case "cos": insertValue(sh ? (hy ? "acosh(" : "acos(") : (hy ? "cosh(" : "cos("), "function"); break;
      case "tan": insertValue(sh ? (hy ? "atanh(" : "atan(") : (hy ? "tanh(" : "tan("), "function"); break;
      case "rcl":
        if (sh) { state.sto = true; state.status = "STO: press A–F, X, Y"; }
        else memoryAction("memoryRecall");
        break;
      case "eng":
        state.sciFormat = !state.sciFormat;
        if (state.lastValue !== null) {
          state.result = state.sciFormat ? Number(state.lastValue).toExponential(9).replace(/\.?0+e/, "e") : formatValue(state.lastValue);
        }
        break;
      case "lparen": insertValue("(", "paren"); break;
      case "rparen": insertValue(sh ? "abs(" : ")", sh ? "function" : "paren"); break;
      case "comma": insertValue(",", "paren"); break;
      case "mplus":
        if (al) insertValue(formatValue(state.memory), "number");
        else memoryAction(sh ? "memorySubtract" : "memoryAdd");
        break;
      case "del": handleKey({ action: "back" }); break;
      case "ac":
        if (sh) {
          state.displayOff = true; state.expr = ""; state.result = ""; state.status = "";
          if (window.AndroidApp && typeof window.AndroidApp.exitApp === "function") {
            window.AndroidApp.exitApp();
          }
        } else {
          state.historyIndex = -1; handleKey({ action: "clear" });
        }
        break;
      case "mul": insertValue(sh ? "nPr(" : "*", sh ? "function" : "operator"); break;
      case "div": insertValue(sh ? "nCr(" : "/", sh ? "function" : "operator"); break;
      case "ncr": insertValue(sh ? "nPr(" : "nCr(", "function"); break;
      case "pol": insertValue(sh ? "rec(" : "pol(", "function"); break;
      case "add": insertValue(sh ? "pol(" : "+", sh ? "function" : "operator"); break;
      case "sub": insertValue(sh ? "rec(" : "-", sh ? "function" : "operator"); break;
      case "num1": if (sh) openPanel("stats"); else insertValue("1", "number"); break;
      case "num2": if (sh) openPanel("stats"); else insertValue("2", "number"); break;
      case "num0": if (sh) insertValue("round(", "function"); else insertValue("0", "number"); break;
      case "dot": if (sh) insertValue("rand()", "function"); else insertValue(".", "number"); break;
      case "exp": insertValue(sh ? "π" : "E", sh ? "constant" : "number"); break;
      case "ans":
        if (sh) cycleAngle();
        else if (state.ans === null) state.status = "Ans is empty";
        else insertValue(formatValue(state.ans), "number");
        break;
      case "eq":
        if (sh) insertValue("percent(", "function");
        else { state.historyIndex = -1; evaluateNow(); }
        break;
    }
    updateDisplay();
  }

  function liveResult() {
    if (state.justEvaluated || !state.expr || state.displayOff) {
      if (!state.expr || state.displayOff) state.result = "";
      updateDisplay();
      return;
    }
    try {
      const value = Core.compute(state.expr, state.angle, computationOptions());
      state.result = value === null ? "" : formatValue(value);
    } catch (_) { state.result = ""; }
    updateDisplay();
  }

  /* ============================================================
     EXACT DEDICATED TEMPLATE: CASIO fx-CG100 (ClassWiz CG)
     Strictly scoped to model.id === "fx-cg100"
     ============================================================ */
  function cgSvgGraph(expr) {
    const src = expr || "x^3 - x";
    const w = 320, h = 150, padX = 16, padY = 12;
    const minX = -3, maxX = 3, minY = -1.5, maxY = 1.5;
    const sx = (x) => padX + ((x - minX) / (maxX - minX)) * (w - padX * 2);
    const sy = (y) => padY + ((maxY - y) / (maxY - minY)) * (h - padY * 2);
    let grid = "";
    for (let gx = -2; gx <= 2; gx++) {
      grid += '<line x1="' + sx(gx).toFixed(1) + '" y1="' + padY + '" x2="' + sx(gx).toFixed(1) + '" y2="' + (h - padY) + '" stroke="#9bdcf0" stroke-width="1"/>';
    }
    for (let gy = -1; gy <= 1; gy++) {
      grid += '<line x1="' + padX + '" y1="' + sy(gy).toFixed(1) + '" x2="' + (w - padX) + '" y2="' + sy(gy).toFixed(1) + '" stroke="#9bdcf0" stroke-width="1"/>';
    }
    let pts = [];
    for (let i = 0; i <= 120; i++) {
      const x = minX + (maxX - minX) * (i / 120);
      let y = NaN;
      try { y = evalAt(src, x); } catch (_) { y = NaN; }
      if (Number.isFinite(y) && Math.abs(y) < 10) pts.push([sx(x), sy(y)]);
    }
    let pathD = pts.map((p, idx) => (idx === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    // Subtle reference line + shaded lobe similar to fx-CG100 showcase
    const lineD = "M" + sx(-3).toFixed(1) + " " + sy(-1).toFixed(1) + " L" + sx(3).toFixed(1) + " " + sy(-0.1).toFixed(1);
    let areaD = "";
    const lobe = pts.filter((p) => p[0] >= sx(-1.25) && p[0] <= sx(0.55));
    if (lobe.length > 2) {
      areaD = "M" + lobe[0][0].toFixed(1) + " " + sy(-0.62).toFixed(1)
        + lobe.map((p) => " L" + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")
        + " L" + lobe[lobe.length - 1][0].toFixed(1) + " " + sy(-0.42).toFixed(1) + " Z";
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="cg-graph-svg" role="img" aria-label="Graph of ' + src + '">'
      + grid
      + '<line x1="' + padX + '" y1="' + sy(0).toFixed(1) + '" x2="' + (w - padX) + '" y2="' + sy(0).toFixed(1) + '" stroke="#222" stroke-width="1.2"/>'
      + '<line x1="' + sx(0).toFixed(1) + '" y1="' + padY + '" x2="' + sx(0).toFixed(1) + '" y2="' + (h - padY) + '" stroke="#222" stroke-width="1.2"/>'
      + (areaD ? '<path d="' + areaD + '" fill="rgba(59,90,255,0.38)" stroke="none"/>' : '')
      + '<path d="' + lineD + '" fill="none" stroke="#e52b2b" stroke-width="2.2"/>'
      + (pathD ? '<path d="' + pathD + '" fill="none" stroke="#1b35d6" stroke-width="2.4" stroke-linejoin="round"/>' : '')
      + '<text x="' + (sx(0) + 5) + '" y="' + (padY + 9) + '" font-size="11" font-style="italic" font-family="Georgia,serif" fill="#111">y</text>'
      + '<text x="' + (w - padX - 8) + '" y="' + (sy(0) - 5) + '" font-size="11" font-style="italic" font-family="Georgia,serif" fill="#111">x</text>'
      + '<text x="' + (sx(0) - 10) + '" y="' + (sy(0) + 12) + '" font-size="9" font-family="Arial,sans-serif" fill="#111">0</text>'
      + '<text x="' + (sx(1) - 3) + '" y="' + (sy(0) + 11) + '" font-size="9" font-family="Arial,sans-serif" fill="#111">1</text>'
      + '<text x="' + (sx(-1) - 6) + '" y="' + (sy(0) + 11) + '" font-size="9" font-family="Arial,sans-serif" fill="#111">-1</text>'
      + '</svg>';
  }

  function updateFxCg100Display() {
    const lcd = $("cgLcd");
    if (!lcd) return;
    lcd.classList.toggle("off", state.displayOff);
    const angleEl = $("cgStatusAngle");
    if (angleEl) angleEl.textContent = (state.angle === "deg" ? "Deg" : state.angle === "rad" ? "Rad" : "Gra") + " Norm1";
    const modEl = $("cgStatusMod");
    if (modEl) modEl.textContent = state.shift ? "S" : state.alpha ? "A" : state.memory !== 0 ? "M" : "Real";
    const body = $("cgScreenBody");
    const graphTab = $("cgTabGraph");
    const tableTab = $("cgTabTable");
    const tab = state.cgTab || "calc";
    if (graphTab) graphTab.classList.toggle("active", tab === "graph");
    if (tableTab) tableTab.classList.toggle("active", tab === "table");
    if (!body) return;
    if (state.modeMenu > 0) {
      const menus = {
        1: ["Calculate   Statistics", "1:COMP   2:SD   3:REG"],
        2: ["Angle Unit", "1:Deg   2:Rad   3:Gra"],
        3: ["Number Format", "1:Fix   2:Sci   3:Norm"],
        4: ["Reset / Clear", "1:Mcl   2:Mode   3:All"],
      };
      const m = menus[state.modeMenu];
      body.innerHTML = '<div class="cg-menu-box"><div class="cg-menu-title">' + m[0] + '</div><div class="cg-menu-items">' + m[1] + '</div></div>';
      return;
    }
    if (tab === "graph") {
      body.innerHTML = cgSvgGraph(state.expr && state.expr.includes("x") ? state.expr : "x^3 - x");
      return;
    }
    if (tab === "table") {
      const expr = state.expr && state.expr.includes("x") ? state.expr : "x^3 - x";
      let rows = "";
      for (let x = -2; x <= 2; x++) {
        let y = "—";
        try { y = formatValue(evalAt(expr, x)); } catch (_) {}
        rows += "<tr><td>" + x + "</td><td>" + y + "</td></tr>";
      }
      body.innerHTML = '<table class="cg-table"><thead><tr><th>x</th><th>f(x) = ' + expr + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
      return;
    }
    const exprText = state.expr || "";
    const resText = state.result !== "" ? state.result : (state.expr ? "" : "0");
    body.innerHTML = '<div class="cg-calc-view"><div class="cg-expr">' + exprText + '</div><div class="cg-status">' + (state.status || "") + '</div><div class="cg-result">' + resText + '</div></div>';
  }

  function renderFxCg100() {
    const shell = els.fx100msShell;
    if (!shell) return;
    clear(shell);
    const model = currentModel();
    const bodyEl = make("div", "fx-body cg-body");

    /* --- Glossy black top bezel + colour screen --- */
    const bezel = make("div", "cg-bezel");
    const brandRow = make("div", "cg-brand-row");
    const casioSvg = make("span", "fx-casio-logo");
    casioSvg.innerHTML = '<svg viewBox="0 0 130 22" width="84" height="15" aria-label="CASIO" role="img" fill="#e6e7ea">'
      + '<path d="M18 2h-9C4 2 1 5 1 11s3 9 8 9h9v-4.2H9.6c-2.6 0-3.8-1.4-3.8-4.8s1.2-4.8 3.8-4.8H18V2z"/>'
      + '<path d="M35.5 2h-5.8L22 20h5.2l1.3-3.6h8.2L38 20h5.2L35.5 2zm-5.6 10.6l2.7-7.1 2.7 7.1h-5.4z"/>'
      + '<path d="M62 2h-9.2c-4.4 0-6.8 2.1-6.8 5.4 0 3.2 2.3 4.6 6.2 5.2l3.8.6c2.1.3 2.9.8 2.9 1.7 0 1-.9 1.5-2.8 1.5H46.5V20h9.8c4.8 0 7.3-2.1 7.3-5.5 0-3.2-2.3-4.6-6.2-5.2l-3.8-.6c-2.1-.3-2.9-.8-2.9-1.6 0-1 .9-1.4 2.8-1.4H62V2z"/>'
      + '<path d="M68 2h5.2v18H68V2z"/>'
      + '<path d="M90 2c-6.2 0-10.2 3.5-10.2 9s4 9 10.2 9 10.2-3.5 10.2-9-4-9-10.2-9zm0 14c-3.3 0-5.1-1.9-5.1-5s1.8-5 5.1-5 5.1 1.9 5.1 5-1.8 5-5.1 5z"/>'
      + '</svg>';
    brandRow.appendChild(casioSvg);
    const modelBtn = make("button", "cg-model-name fx-model-trigger", model.name);
    modelBtn.type = "button";
    modelBtn.title = "Tap to change CASIO model";
    modelBtn.addEventListener("click", () => {
      if (!els.browserPanel) return;
      els.browserPanel.hidden = !els.browserPanel.hidden;
      if (!els.browserPanel.hidden) renderBrowser();
    });
    brandRow.appendChild(modelBtn);
    bezel.appendChild(brandRow);

    const lcd = make("div", "cg-lcd");
    lcd.id = "cgLcd";
    const sbar = make("div", "cg-status-bar");
    sbar.innerHTML = '<span class="cg-batt" aria-hidden="true">▯</span><span id="cgStatusAngle">Rad Norm1</span><span id="cgStatusMod">Real</span>';
    lcd.appendChild(sbar);
    const screenBody = make("div", "cg-screen-body");
    screenBody.id = "cgScreenBody";
    lcd.appendChild(screenBody);
    const tabBar = make("div", "cg-tab-bar");
    const mkTab = (id, label, target) => {
      const b = make("button", "cg-tab", label);
      b.type = "button"; b.id = id;
      b.addEventListener("click", () => {
        state.cgTab = state.cgTab === target ? "calc" : target;
        state.modeMenu = 0;
        updateFxCg100Display();
      });
      return b;
    };
    tabBar.appendChild(make("span", "cg-tab-arrow", "|◄"));
    tabBar.appendChild(mkTab("cgTabGraph", "Graph", "graph"));
    tabBar.appendChild(mkTab("cgTabTable", "Table", "table"));
    tabBar.appendChild(make("span", "cg-tab-arrow", "►|"));
    lcd.appendChild(tabBar);
    bezel.appendChild(lcd);
    bezel.appendChild(make("div", "cg-badge", "CLASSWIZ CG"));
    bodyEl.appendChild(bezel);

    /* --- Keypad surface --- */
    const pad = make("div", "cg-pad");

    const mkCgBtn = (spec, cls) => {
      const slot = make("div", "cg-slot");
      const top = make("div", "cg-top");
      (spec.top || []).forEach((it) => {
        const sp = make("span", "cg-lg-" + (it.c || "teal") + (it.badge ? " cg-off-badge" : ""), it.t);
        top.appendChild(sp);
      });
      slot.appendChild(top);
      const b = make("button", "cg-btn " + cls + (spec.extraCls ? " " + spec.extraCls : ""));
      b.type = "button";
      b.innerHTML = spec.html !== undefined ? spec.html : spec.label;
      b.addEventListener("click", () => handleCg100Key(spec));
      slot.appendChild(b);
      return slot;
    };

    /* Upper dark control cluster */
    const ctrl = make("div", "cg-ctrl-grid");
    ctrl.appendChild(mkCgBtn({ label: "ON", cg: "on" }, "cg-dark cg-round"));
    ctrl.appendChild(mkCgBtn({ html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#e5e7eb" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>', top: [{ c: "white", t: "HOME" }], cg: "home" }, "cg-dark cg-round"));
    ctrl.appendChild(mkCgBtn({ label: "|◄", cg: "tabLeft" }, "cg-dark cg-round cg-nav"));
    ctrl.appendChild(mkCgBtn({ label: "⌃", cg: "up" }, "cg-dark cg-round cg-nav"));
    ctrl.appendChild(mkCgBtn({ label: "►|", cg: "tabRight" }, "cg-dark cg-round cg-nav"));
    const rockerSlot = make("div", "cg-rocker-slot");
    const rocker = make("div", "cg-rocker");
    const rup = make("button", "cg-rocker-btn", "⌃"); rup.type = "button"; rup.addEventListener("click", () => handleFxReplay("up"));
    const rdn = make("button", "cg-rocker-btn", "⌄"); rdn.type = "button"; rdn.addEventListener("click", () => handleFxReplay("down"));
    rocker.appendChild(rup); rocker.appendChild(rdn);
    rockerSlot.appendChild(rocker);
    ctrl.appendChild(rockerSlot);

    ctrl.appendChild(mkCgBtn({ html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#e5e7eb" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2" fill="#e5e7eb"/><circle cx="15" cy="12" r="2" fill="#e5e7eb"/><circle cx="10" cy="17" r="2" fill="#e5e7eb"/></svg>', top: [{ c: "white", t: "SETTINGS" }], cg: "settings" }, "cg-dark cg-round"));
    ctrl.appendChild(mkCgBtn({ html: "↶", cg: "back" }, "cg-dark cg-round"));
    ctrl.appendChild(mkCgBtn({ label: "‹", cg: "left" }, "cg-dark cg-round cg-nav"));
    ctrl.appendChild(mkCgBtn({ label: "OK", cg: "ok" }, "cg-dark cg-round cg-ok"));
    ctrl.appendChild(mkCgBtn({ label: "›", cg: "right" }, "cg-dark cg-round cg-nav"));
    pad.appendChild(ctrl);

    /* Modifier row: SHIFT (teal) | ALPHA (orange) | VARIABLE | down | CATALOG | TOOLS */
    const modRow = make("div", "cg-mod-row");
    modRow.appendChild(mkCgBtn({ html: "⇧", top: [{ c: "teal", t: "SHIFT" }], cg: "shift" }, "cg-shift-btn"));
    modRow.appendChild(mkCgBtn({ label: "ALPHA", top: [{ c: "orange", t: "[A]-LOCK" }], cg: "alpha" }, "cg-alpha-btn"));
    modRow.appendChild(mkCgBtn({ html: "←<i>x</i>", top: [{ c: "white", t: "VARIABLE" }], cg: "var" }, "cg-white cg-sm"));
    modRow.appendChild(mkCgBtn({ label: "⌄", cg: "down" }, "cg-dark cg-round cg-nav"));
    modRow.appendChild(mkCgBtn({ html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#18191c" stroke-width="2"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg>', top: [{ c: "white", t: "CATALOG" }], cg: "catalog" }, "cg-white"));
    modRow.appendChild(mkCgBtn({ label: "•••", top: [{ c: "white", t: "TOOLS" }], cg: "tools" }, "cg-white cg-sm"));
    pad.appendChild(modRow);

    /* Scientific keys (2 rows × 6 cols, white pebble keys) */
    const sciGrid = make("div", "cg-sci-grid");
    [
      { html: "<i>x</i><sub>θ,T,Y</sub>", top: [{ c: "teal", t: "→" }, { c: "orange", t: "A" }], cg: "xvar" },
      { html: "<sup>□</sup>/<sub>□</sub>", top: [{ c: "teal", t: "■□/□" }, { c: "orange", t: "B" }], cg: "frac" },
      { html: "√□", top: [{ c: "teal", t: "ˣ√" }, { c: "orange", t: "C" }], cg: "sqrt" },
      { html: "■<sup>□</sup>", top: [{ c: "teal", t: "log■" }, { c: "orange", t: "D" }], cg: "pow" },
      { html: "■<sup>2</sup>", top: [{ c: "teal", t: "log" }, { c: "orange", t: "E" }], cg: "sq" },
      { html: "<i>e</i><sup>□</sup>", top: [{ c: "teal", t: "ln" }, { c: "orange", t: "F" }], cg: "exp" },
      { label: ",", top: [{ c: "teal", t: ":" }, { c: "orange", t: "G" }], cg: "comma" },
      { label: "sin", top: [{ c: "teal", t: "sin⁻¹" }, { c: "orange", t: "H" }], cg: "sin" },
      { label: "cos", top: [{ c: "teal", t: "cos⁻¹" }, { c: "orange", t: "I" }], cg: "cos" },
      { label: "tan", top: [{ c: "teal", t: "tan⁻¹" }, { c: "orange", t: "J" }], cg: "tan" },
      { label: "(", top: [{ c: "teal", t: "=" }, { c: "orange", t: "K" }], cg: "lparen" },
      { label: ")", top: [{ c: "orange", t: "L" }], cg: "rparen" },
    ].forEach((s) => sciGrid.appendChild(mkCgBtn(s, "cg-white cg-fn")));
    pad.appendChild(sciGrid);

    /* Numeric keys (4 rows × 5 cols, bright white circular pebble keys) */
    const numGrid = make("div", "cg-num-grid");
    [
      { label: "7", top: [{ c: "teal", t: "π" }, { c: "orange", t: "M" }], insert: "7", type: "number", alpha: "m" },
      { label: "8", top: [{ c: "teal", t: "∠" }, { c: "orange", t: "N" }], insert: "8", type: "number", alpha: "n" },
      { label: "9", top: [{ c: "teal", t: "i" }, { c: "orange", t: "O" }], insert: "9", type: "number", alpha: "o" },
      { label: "⌫", top: [{ c: "teal", t: "INS" }], cg: "del" },
      { label: "AC", top: [{ c: "teal", t: "OFF", badge: true }], cg: "ac" },
      { label: "4", top: [{ c: "teal", t: "[" }, { c: "orange", t: "P" }], insert: "4", type: "number", alpha: "p" },
      { label: "5", top: [{ c: "teal", t: "]" }, { c: "orange", t: "Q" }], insert: "5", type: "number", alpha: "q" },
      { label: "6", top: [{ c: "orange", t: "R" }], insert: "6", type: "number", alpha: "r" },
      { html: '<svg viewBox="0 0 20 20" width="16" height="16" fill="#18191c"><path d="M4.2 2.4L10 8.2l5.8-5.8 1.8 1.8L11.8 10l5.8 5.8-1.8 1.8L10 11.8l-5.8 5.8-1.8-1.8L8.2 10 2.4 4.2z"/></svg>', top: [{ c: "orange", t: "S" }], cg: "mul" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="#18191c"><circle cx="10" cy="4.2" r="2.1"/><rect x="2" y="8.4" width="16" height="3.2" rx="1"/><circle cx="10" cy="15.8" r="2.1"/></svg>', top: [{ c: "orange", t: "T" }], cg: "div" },
      { label: "1", top: [{ c: "teal", t: "r" }, { c: "orange", t: "U" }], cg: "num1", alpha: "u" },
      { label: "2", top: [{ c: "teal", t: "θ" }, { c: "orange", t: "V" }], cg: "num2", alpha: "v" },
      { label: "3", top: [{ c: "orange", t: "W" }], insert: "3", type: "number", alpha: "w" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="#18191c"><rect x="8.3" y="2" width="3.4" height="16" rx="1"/><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', top: [{ c: "teal", t: "°′″" }, { c: "orange", t: "X" }], cg: "add" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="#18191c"><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', top: [{ c: "teal", t: "(−)" }, { c: "orange", t: "Y" }], cg: "sub" },
      { label: "0", top: [{ c: "orange", t: "Z" }], insert: "0", type: "number", alpha: "z" },
      { html: '<svg viewBox="0 0 12 12" width="6" height="6" fill="#18191c"><circle cx="6" cy="6" r="4.5"/></svg>', insert: ".", type: "number" },
      { html: "×10<sup>□</sup>", cg: "sci10" },
      { label: "FORMAT", extraCls: "cg-word", top: [{ c: "teal", t: "⇄" }, { c: "orange", t: "Ans" }], cg: "format" },
      { label: "EXE", extraCls: "cg-word", top: [{ c: "teal", t: "≈" }], cg: "eq" },
    ].forEach((s) => numGrid.appendChild(mkCgBtn(s, "cg-white cg-num")));
    pad.appendChild(numGrid);

    bodyEl.appendChild(pad);
    shell.appendChild(bodyEl);
    state.cgTab = state.cgTab || "graph";
    updateFxCg100Display();
  }

  function handleCg100Key(spec) {
    const sh = state.shift, al = state.alpha;
    if (state.modeMenu > 0) {
      const choice = spec.cg === "num1" ? "1" : spec.cg === "num2" ? "2" : spec.insert === "3" ? "3" : null;
      if (spec.cg === "ac" && !sh) { state.modeMenu = 0; updateDisplay(); return; }
      if (choice) {
        const m = state.modeMenu; state.modeMenu = 0;
        if (m === 2) { state.angle = choice === "1" ? "deg" : choice === "2" ? "rad" : "grad"; syncBody(); persist(); }
        else if (m === 3) { state.sciFormat = choice === "2"; }
        else if (m === 4) { if (choice === "1") state.memory = 0; else if (choice === "2") { state.angle = "deg"; state.sciFormat = false; } else resetAll(); }
        updateDisplay(); return;
      }
    }
    if (spec.cg === "shift") { state.shift = !state.shift; state.alpha = false; updateFxCg100Display(); return; }
    if (spec.cg === "alpha") { state.alpha = !state.alpha; state.shift = false; updateFxCg100Display(); return; }
    if (spec.cg === "tabLeft") { state.cgTab = "graph"; updateFxCg100Display(); return; }
    if (spec.cg === "tabRight") { state.cgTab = "table"; updateFxCg100Display(); return; }
    if (spec.cg === "home") { state.cgTab = "calc"; state.modeMenu = 0; updateFxCg100Display(); return; }
    if (spec.cg === "settings") { state.modeMenu = state.modeMenu >= 3 ? 0 : (state.modeMenu || 0) + 1; updateFxCg100Display(); return; }
    if (spec.cg === "on") { state.displayOff = false; state.modeMenu = 0; state.cgTab = "calc"; state.status = ""; updateFxCg100Display(); return; }
    if (spec.cg === "ac") {
      state.shift = false; state.alpha = false;
      if (sh) {
        state.displayOff = true;
        if (window.AndroidApp && typeof window.AndroidApp.exitApp === "function") window.AndroidApp.exitApp();
      } else {
        state.cgTab = "calc"; state.historyIndex = -1; handleKey({ action: "clear" });
      }
      updateDisplay(); return;
    }
    if (al && spec.alpha) {
      state.alpha = false; state.shift = false; state.cgTab = "calc";
      insertValue(spec.alpha, "constant"); return;
    }
    if (sh && spec.label === "7") {
      state.shift = false; state.cgTab = "calc";
      insertValue("π", "constant"); return;
    }
    if (spec.insert !== undefined && !sh && !al) {
      state.cgTab = "calc"; insertValue(spec.insert, spec.type || "number"); return;
    }
    if (spec.cg === "num1" && !sh && !al) { state.cgTab = "calc"; insertValue("1", "number"); return; }
    if (spec.cg === "num2" && !sh && !al) { state.cgTab = "calc"; insertValue("2", "number"); return; }
    state.shift = false; state.alpha = false;
    state.cgTab = "calc";
    switch (spec.cg) {
      case "xvar": insertValue("x", "constant"); break;
      case "frac": insertValue("/", "operator"); break;
      case "sqrt": insertValue(sh ? "root(" : "sqrt(", "function"); break;
      case "pow": insertValue(sh ? "log(" : "^", sh ? "function" : "operator"); break;
      case "sq": insertValue(sh ? "log(" : "^(2)", sh ? "function" : "operator"); break;
      case "exp": insertValue(sh ? "ln(" : "exp(", "function"); break;
      case "comma": insertValue(",", "paren"); break;
      case "sin": insertValue(sh ? "asin(" : "sin(", "function"); break;
      case "cos": insertValue(sh ? "acos(" : "cos(", "function"); break;
      case "tan": insertValue(sh ? "atan(" : "tan(", "function"); break;
      case "lparen": insertValue("(", "paren"); break;
      case "rparen": insertValue(")", "paren"); break;
      case "del": case "back": handleKey({ action: "back" }); break;
      case "mul": insertValue("*", "operator"); break;
      case "div": insertValue("/", "operator"); break;
      case "add": insertValue("+", "operator"); break;
      case "sub": insertValue("-", "operator"); break;
      case "sci10": insertValue("E", "number"); break;
      case "format":
        if (al && state.ans !== null) insertValue(formatValue(state.ans), "number");
        else { state.sciFormat = !state.sciFormat; if (state.lastValue !== null) state.result = state.sciFormat ? Number(state.lastValue).toExponential(8) : formatValue(state.lastValue); }
        break;
      case "eq": case "ok": evaluateNow(); break;
      case "up": handleFxReplay("up"); break;
      case "down": handleFxReplay("down"); break;
      case "left": handleFxReplay("left"); break;
      case "right": handleFxReplay("right"); break;
      case "catalog": openPanel("functions"); break;
      case "tools": openPanel("tools"); break;
      case "var": openPanel("variables"); break;
    }
    updateDisplay();
  }

  /* ============================================================
     EXACT DEDICATED TEMPLATE: CASIO fx-350CW (ClassWiz White)
     Strictly scoped to model.id === "fx-350cw"
     ============================================================ */
  function updateFx350cwDisplay() {
    const lcd = $("cwLcd");
    if (!lcd) return;
    lcd.classList.toggle("off", state.displayOff);
    const body = $("cwScreenBody");
    if (!body) return;
    const view = state.cwView || "home";
    if (state.modeMenu > 0) {
      const menus = {
        1: ["Calc Settings", "1:Deg   2:Rad   3:Gra"],
        2: ["Number Format", "1:Fix   2:Sci   3:Norm"],
        3: ["Reset / Clear", "1:Mcl   2:Mode   3:All"],
      };
      const m = menus[state.modeMenu];
      body.innerHTML = '<div class="cw-menu"><div class="cw-menu-title">' + m[0] + '</div><div class="cw-menu-sub">' + m[1] + '</div></div>';
      return;
    }
    if (view === "home") {
      const is570 = currentModel().id === "fx-570cw";
      const idx = state.cwHomeIdx || 0;
      const items = is570 ? [
        { id: "calc", label: "Spreadsheet", icon: "▦" },
        { id: "table", label: "Table", icon: "⊞" },
        { id: "equation", label: "Equation", icon: "XY=0" },
        { id: "inequality", label: "Inequality", icon: "XY>0" },
        { id: "complex", label: "Complex", icon: "i∠" },
        { id: "basen", label: "Base-N", icon: "2·16" },
      ] : [
        { id: "calc", label: "Calculate", icon: "×÷<br>+−" },
        { id: "stats", label: "Statistics", icon: "📊" },
        { id: "table", label: "Table", icon: "▦" },
        { id: "mathbox", label: "Math Box", icon: "⚄⊕" },
      ];
      body.innerHTML = '<div class="cw-home-grid">'
        + items.map((it, i) => '<button type="button" class="cw-home-item' + (i === idx ? ' active' : '') + '" data-cw-app="' + it.id + '"><span class="cw-home-ic">' + it.icon + '</span><span class="cw-home-lbl">' + it.label + '</span></button>').join("")
        + '</div>';
      body.querySelectorAll("[data-cw-app]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const app = btn.dataset.cwApp;
          if (app === "equation" || app === "inequality") { openPanel("solve"); state.cwView = "calc"; }
          else if (app === "basen") { openPanel("base"); state.cwView = "calc"; }
          else { state.cwView = app; }
          updateFx350cwDisplay();
        });
      });
      return;
    }
    if (view === "table") {
      const expr = state.expr && state.expr.includes("x") ? state.expr : "x^2";
      let rows = "";
      for (let x = -2; x <= 2; x++) {
        let y = "—";
        try { y = formatValue(evalAt(expr, x)); } catch (_) {}
        rows += "<tr><td>" + x + "</td><td>" + y + "</td></tr>";
      }
      body.innerHTML = '<table class="cw-table"><thead><tr><th>x</th><th>f(x)=' + expr + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
      return;
    }
    if (view === "stats") {
      body.innerHTML = '<div class="cw-calc"><div class="cw-ind">STAT · ' + state.angle.toUpperCase() + '</div><div class="cw-expr">Data: ' + state.statsInput + '</div><div class="cw-res">' + (state.statsOutput || "mean") + '</div></div>';
      return;
    }
    if (view === "mathbox") {
      const roll = Math.floor(Math.random() * 6) + 1;
      body.innerHTML = '<div class="cw-calc"><div class="cw-ind">MATH BOX · Dice</div><div class="cw-expr">Press OK / EXE to roll</div><div class="cw-res">' + roll + '</div></div>';
      return;
    }
    const ind = [
      state.shift ? "S" : "",
      state.angle.toUpperCase(),
      state.memory !== 0 ? "M" : "",
      state.sciFormat ? "SCI" : "",
    ].filter(Boolean).join("  ");
    const exprText = state.expr || "";
    const resText = state.result !== "" ? state.result : (state.expr ? "" : "0");
    body.innerHTML = '<div class="cw-calc"><div class="cw-ind">' + ind + '</div><div class="cw-expr">' + exprText + '</div><div class="cw-status">' + (state.status || "") + '</div><div class="cw-res">' + resText + '</div></div>';
  }

  function renderFx350cw() {
    const shell = els.fx100msShell;
    if (!shell) return;
    clear(shell);
    const model = currentModel();
    const is570 = model.id === "fx-570cw";
    const is82 = model.id === "fx-82cw";
    const isDarkCw = is570 || is82;
    const opFill = is570 ? "#f3f4f6" : "#2f3338";
    const ctrlStroke = isDarkCw ? "#f3f4f6" : "#374151";
    const bodyEl = make("div", "fx-body cw-body" + (isDarkCw ? " cw-570" : "") + (is82 ? " cw-82" : ""));

    const top = make("div", "cw-top-area");
    const casioSvg = make("span", "fx-casio-logo");
    casioSvg.innerHTML = '<svg viewBox="0 0 130 22" width="84" height="15" aria-label="CASIO" role="img" fill="' + (isDarkCw ? "#e5e7eb" : "#3a3d42") + '">'
      + '<path d="M18 2h-9C4 2 1 5 1 11s3 9 8 9h9v-4.2H9.6c-2.6 0-3.8-1.4-3.8-4.8s1.2-4.8 3.8-4.8H18V2z"/>'
      + '<path d="M35.5 2h-5.8L22 20h5.2l1.3-3.6h8.2L38 20h5.2L35.5 2zm-5.6 10.6l2.7-7.1 2.7 7.1h-5.4z"/>'
      + '<path d="M62 2h-9.2c-4.4 0-6.8 2.1-6.8 5.4 0 3.2 2.3 4.6 6.2 5.2l3.8.6c2.1.3 2.9.8 2.9 1.7 0 1-.9 1.5-2.8 1.5H46.5V20h9.8c4.8 0 7.3-2.1 7.3-5.5 0-3.2-2.3-4.6-6.2-5.2l-3.8-.6c-2.1-.3-2.9-.8-2.9-1.6 0-1 .9-1.4 2.8-1.4H62V2z"/>'
      + '<path d="M68 2h5.2v18H68V2z"/>'
      + '<path d="M90 2c-6.2 0-10.2 3.5-10.2 9s4 9 10.2 9 10.2-3.5 10.2-9-4-9-10.2-9zm0 14c-3.3 0-5.1-1.9-5.1-5s1.8-5 5.1-5 5.1 1.9 5.1 5-1.8 5-5.1 5z"/>'
      + '</svg>';
    top.appendChild(casioSvg);
    const modelBtn = make("button", "cw-model-name fx-model-trigger", model.name);
    modelBtn.type = "button";
    modelBtn.title = "Tap to change CASIO model";
    modelBtn.addEventListener("click", () => {
      if (!els.browserPanel) return;
      els.browserPanel.hidden = !els.browserPanel.hidden;
      if (!els.browserPanel.hidden) renderBrowser();
    });
    top.appendChild(modelBtn);
    bodyEl.appendChild(top);

    const lcdFrame = make("div", "cw-lcd-frame");
    const lcd = make("div", "cw-lcd");
    lcd.id = "cwLcd";
    const screenBody = make("div", "cw-screen-body");
    screenBody.id = "cwScreenBody";
    lcd.appendChild(screenBody);
    lcdFrame.appendChild(lcd);
    bodyEl.appendChild(lcdFrame);
    bodyEl.appendChild(make("div", "cw-badge", "CLASSWIZ"));

    const pad = make("div", "cw-pad");
    const mkCwBtn = (spec, cls) => {
      const slot = make("div", "cw-slot");
      const lg = make("div", "cw-lg");
      if (spec.top) lg.textContent = spec.top;
      if (spec.topDark) lg.classList.add("dark");
      slot.appendChild(lg);
      const b = make("button", "cw-btn " + cls + (spec.extraCls ? " " + spec.extraCls : ""));
      b.type = "button";
      b.innerHTML = spec.html !== undefined ? spec.html : spec.label;
      b.addEventListener("click", () => handleCwKey(spec));
      slot.appendChild(b);
      return slot;
    };

    /* Upper white control cluster */
    const ctrl = make("div", "cw-ctrl-grid");
    ctrl.appendChild(mkCwBtn({ label: "", top: "ON", topDark: true, cw: "on" }, "cw-circle cw-on"));
    ctrl.appendChild(mkCwBtn({ html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + ctrlStroke + '" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>', top: "HOME", topDark: true, cw: "home" }, "cw-circle"));
    ctrl.appendChild(make("div", ""));
    ctrl.appendChild(mkCwBtn({ label: "⌃", cw: "up" }, "cw-circle cw-nav"));
    ctrl.appendChild(make("div", ""));
    const rSlot = make("div", "cw-rocker-slot");
    const rocker = make("div", "cw-rocker");
    const rup = make("button", "cw-rocker-btn", "⌃"); rup.type = "button"; rup.addEventListener("click", () => handleFxReplay("up"));
    const rdn = make("button", "cw-rocker-btn", "⌄"); rdn.type = "button"; rdn.addEventListener("click", () => handleFxReplay("down"));
    rocker.appendChild(rup); rocker.appendChild(rdn);
    rSlot.appendChild(rocker);
    ctrl.appendChild(rSlot);

    ctrl.appendChild(mkCwBtn({ html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + ctrlStroke + '" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2" fill="' + (isDarkCw ? "#1f2024" : "#fff") + '"/><circle cx="15" cy="12" r="2" fill="' + (isDarkCw ? "#1f2024" : "#fff") + '"/><circle cx="10" cy="17" r="2" fill="' + (isDarkCw ? "#1f2024" : "#fff") + '"/></svg>', top: "SETTINGS", topDark: true, cw: "settings" }, "cw-circle"));
    ctrl.appendChild(mkCwBtn({ html: "↶", cw: "back" }, "cw-circle"));
    ctrl.appendChild(mkCwBtn({ label: "‹", cw: "left" }, "cw-circle cw-nav"));
    ctrl.appendChild(mkCwBtn({ label: "OK", cw: "ok" }, "cw-circle cw-ok"));
    ctrl.appendChild(mkCwBtn({ label: "›", cw: "right" }, "cw-circle cw-nav"));
    pad.appendChild(ctrl);

    /* Modifier row: lime-green/gold SHIFT | VARIABLE | FUNCTION | ▼ | CATALOG | TOOLS */
    const mod = make("div", "cw-mod-row");
    mod.appendChild(mkCwBtn({ html: "⇧", top: "SHIFT", cw: "shift" }, "cw-shift"));
    mod.appendChild(mkCwBtn({ html: "⇄<i>x</i>", top: "VARIABLE", topDark: true, cw: "var" }, "cw-circle cw-sm"));
    mod.appendChild(mkCwBtn({ html: "f(<i>x</i>)", top: "FUNCTION", topDark: true, cw: "catalog" }, "cw-circle cw-sm"));
    mod.appendChild(mkCwBtn({ label: "⌄", cw: "down" }, "cw-circle cw-nav"));
    mod.appendChild(mkCwBtn({ html: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="' + opFill + '" stroke-width="2"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg>', top: "CATALOG", topDark: true, cw: "catalog" }, "cw-circle"));
    mod.appendChild(mkCwBtn({ label: "•••", top: "TOOLS", topDark: true, cw: "tools" }, "cw-circle cw-sm"));
    pad.appendChild(mod);

    /* 2×6 Scientific white circular buttons */
    const sci = make("div", "cw-sci-grid");
    [
      { html: "<i>x</i>", top: "QR", cw: "xvar" },
      { html: "<sup>□</sup>/<sub>□</sub>", top: "■□/□", cw: "frac" },
      { html: "√□", top: "ˣ√", cw: "sqrt" },
      { html: "■<sup>□</sup>", top: "■⁻¹", cw: "pow" },
      { html: "■<sup>2</sup>", top: "log", cw: "sq" },
      { html: "log<sub>■</sub>□", top: "ln", cw: "log" },
      { label: "Ans", cw: "ans" },
      { label: "sin", top: "sin⁻¹", cw: "sin" },
      { label: "cos", top: "cos⁻¹", cw: "cos" },
      { label: "tan", top: "tan⁻¹", cw: "tan" },
      { label: "(", cw: "lparen" },
      { label: ")", top: ",", cw: "rparen" },
    ].forEach((s) => sci.appendChild(mkCwBtn(s, "cw-circle cw-fn")));
    pad.appendChild(sci);

    /* 4×5 Numeric plump white circular buttons */
    const num = make("div", "cw-num-grid");
    [
      { label: "7", top: "π", insert: "7", type: "number" },
      { label: "8", top: "e", insert: "8", type: "number" },
      { label: "9", insert: "9", type: "number" },
      { label: "⌫", top: "INS", cw: "del" },
      { label: "AC", top: "OFF", cw: "ac" },
      { label: "4", top: "A", insert: "4", type: "number", shVar: "a" },
      { label: "5", top: "B", insert: "5", type: "number", shVar: "b" },
      { label: "6", top: "C", insert: "6", type: "number", shVar: "c" },
      { html: '<svg viewBox="0 0 20 20" width="16" height="16" fill="' + opFill + '"><path d="M4.2 2.4L10 8.2l5.8-5.8 1.8 1.8L11.8 10l5.8 5.8-1.8 1.8L10 11.8l-5.8 5.8-1.8-1.8L8.2 10 2.4 4.2z"/></svg>', cw: "mul" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="' + opFill + '"><circle cx="10" cy="4.2" r="2.1"/><rect x="2" y="8.4" width="16" height="3.2" rx="1"/><circle cx="10" cy="15.8" r="2.1"/></svg>', cw: "div" },
      { label: "1", top: "D", cw: "num1", shVar: "d" },
      { label: "2", top: "E", cw: "num2", shVar: "e" },
      { label: "3", top: "F", insert: "3", type: "number", shVar: "f" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="' + opFill + '"><rect x="8.3" y="2" width="3.4" height="16" rx="1"/><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', top: "°′″", cw: "add" },
      { html: '<svg viewBox="0 0 20 20" width="17" height="17" fill="' + opFill + '"><rect x="2" y="8.3" width="16" height="3.4" rx="1"/></svg>', top: "(−)", cw: "sub" },
      { label: "0", top: "x", insert: "0", type: "number", shVar: "x" },
      { html: '<svg viewBox="0 0 12 12" width="6" height="6" fill="' + opFill + '"><circle cx="6" cy="6" r="4.5"/></svg>', top: "y", insert: ".", type: "number", shVar: "y" },
      { html: "×10<sup>□</sup>", top: "z", cw: "sci10", shVar: "z" },
      { label: "FORMAT", extraCls: "cw-word", cw: "format" },
      { label: "EXE", extraCls: "cw-word", top: "≈", cw: "eq" },
    ].forEach((s) => num.appendChild(mkCwBtn(s, "cw-circle cw-num")));
    pad.appendChild(num);

    bodyEl.appendChild(pad);
    shell.appendChild(bodyEl);
    state.cwView = state.cwView || "home";
    state.cwHomeIdx = state.cwHomeIdx || 0;
    updateFx350cwDisplay();
  }

  function handleCwKey(spec) {
    const sh = state.shift;
    if (state.modeMenu > 0) {
      const choice = spec.cw === "num1" ? "1" : spec.cw === "num2" ? "2" : spec.insert === "3" ? "3" : null;
      if (spec.cw === "ac" && !sh) { state.modeMenu = 0; updateFx350cwDisplay(); return; }
      if (choice) {
        const m = state.modeMenu; state.modeMenu = 0;
        if (m === 1) { state.angle = choice === "1" ? "deg" : choice === "2" ? "rad" : "grad"; syncBody(); persist(); }
        else if (m === 2) { state.sciFormat = choice === "2"; }
        else if (m === 3) { if (choice === "1") state.memory = 0; else if (choice === "2") { state.angle = "deg"; state.sciFormat = false; } else resetAll(); }
        updateFx350cwDisplay(); return;
      }
    }
    if (spec.cw === "shift") { state.shift = !state.shift; updateFx350cwDisplay(); return; }
    if (spec.cw === "home") { state.cwView = state.cwView === "home" ? "calc" : "home"; state.modeMenu = 0; updateFx350cwDisplay(); return; }
    if (spec.cw === "settings") { state.modeMenu = state.modeMenu >= 3 ? 0 : (state.modeMenu || 0) + 1; updateFx350cwDisplay(); return; }
    if (spec.cw === "on") { state.displayOff = false; state.modeMenu = 0; state.cwView = "calc"; state.status = ""; updateFx350cwDisplay(); return; }
    if (spec.cw === "ac") {
      state.shift = false;
      if (sh) {
        state.displayOff = true;
        if (window.AndroidApp && typeof window.AndroidApp.exitApp === "function") window.AndroidApp.exitApp();
      } else {
        state.cwView = "calc"; handleKey({ action: "clear" });
      }
      updateDisplay(); return;
    }
    if (state.cwView === "home") {
      const is570 = currentModel().id === "fx-570cw";
      const total = is570 ? 6 : 4;
      const idx = state.cwHomeIdx || 0;
      if (spec.cw === "right") { state.cwHomeIdx = (idx + 1) % total; updateFx350cwDisplay(); return; }
      if (spec.cw === "left") { state.cwHomeIdx = (idx + total - 1) % total; updateFx350cwDisplay(); return; }
      if (spec.cw === "down") { state.cwHomeIdx = (idx + 3) % total; updateFx350cwDisplay(); return; }
      if (spec.cw === "up") { state.cwHomeIdx = (idx + total - 3) % total; updateFx350cwDisplay(); return; }
      if (spec.cw === "ok" || spec.cw === "eq") {
        const apps = is570 ? ["calc", "table", "equation", "inequality", "complex", "basen"] : ["calc", "stats", "table", "mathbox"];
        const chosen = apps[idx] || "calc";
        if (chosen === "equation" || chosen === "inequality") { openPanel("solve"); state.cwView = "calc"; }
        else if (chosen === "basen") { openPanel("base"); state.cwView = "calc"; }
        else { state.cwView = chosen; }
        updateFx350cwDisplay(); return;
      }
    }
    if (sh && spec.label === "7") { state.shift = false; state.cwView = "calc"; insertValue("π", "constant"); return; }
    if (sh && spec.label === "8") { state.shift = false; state.cwView = "calc"; insertValue("e", "constant"); return; }
    if (sh && spec.shVar) { state.shift = false; state.cwView = "calc"; insertValue(spec.shVar, "constant"); return; }
    if (spec.insert !== undefined && !sh) { state.cwView = "calc"; insertValue(spec.insert, spec.type || "number"); return; }
    if (spec.cw === "num1" && !sh) { state.cwView = "calc"; insertValue("1", "number"); return; }
    if (spec.cw === "num2" && !sh) { state.cwView = "calc"; insertValue("2", "number"); return; }
    state.shift = false;
    state.cwView = state.cwView === "mathbox" && (spec.cw === "ok" || spec.cw === "eq") ? "mathbox" : "calc";
    switch (spec.cw) {
      case "xvar": insertValue("x", "constant"); break;
      case "frac": insertValue("/", "operator"); break;
      case "sqrt": insertValue(sh ? "root(" : "sqrt(", "function"); break;
      case "pow": insertValue(sh ? "reciprocal(" : "^", sh ? "function" : "operator"); break;
      case "sq": insertValue(sh ? "log(" : "^(2)", sh ? "function" : "operator"); break;
      case "log": insertValue(sh ? "ln(" : "log(", "function"); break;
      case "ans": if (state.ans !== null) insertValue(formatValue(state.ans), "number"); break;
      case "sin": insertValue(sh ? "asin(" : "sin(", "function"); break;
      case "cos": insertValue(sh ? "acos(" : "cos(", "function"); break;
      case "tan": insertValue(sh ? "atan(" : "tan(", "function"); break;
      case "lparen": insertValue("(", "paren"); break;
      case "rparen": insertValue(sh ? "," : ")", "paren"); break;
      case "del": case "back": handleKey({ action: "back" }); break;
      case "mul": insertValue("*", "operator"); break;
      case "div": insertValue("/", "operator"); break;
      case "add": insertValue("+", "operator"); break;
      case "sub": insertValue(sh ? "-" : "-", "operator"); break;
      case "sci10": insertValue("E", "number"); break;
      case "format":
        state.sciFormat = !state.sciFormat;
        if (state.lastValue !== null) state.result = state.sciFormat ? Number(state.lastValue).toExponential(8) : formatValue(state.lastValue);
        break;
      case "eq": case "ok": evaluateNow(); break;
      case "up": handleFxReplay("up"); break;
      case "down": handleFxReplay("down"); break;
      case "left": handleFxReplay("left"); break;
      case "right": handleFxReplay("right"); break;
      case "catalog": openPanel("functions"); break;
      case "tools": openPanel("tools"); break;
      case "var": openPanel("variables"); break;
    }
    updateDisplay();
  }

  function setExpr(value) {
    state.expr = String(value);
    state.justEvaluated = false;
    state.status = "";
    liveResult();
  }

  function insertValue(value, type) {
    if (state.displayOff) state.displayOff = false;
    if (state.justEvaluated) {
      if (type === "operator" && state.lastValue !== null) state.expr = formatValue(state.lastValue);
      else if (type === "number" || type === "function" || type === "constant" || type === "paren") state.expr = "";
      state.result = "";
      state.justEvaluated = false;
    }
    if (type === "operator" && state.expr && /[+\-*/%^]$/.test(state.expr) && value !== "-") {
      state.expr = state.expr.slice(0, -1) + value;
    } else {
      state.expr += value;
    }
    liveResult();
  }

  function evaluateNow() {
    if (state.displayOff) state.displayOff = false;
    let expression = state.expr;
    const opens = (expression.match(/\(/g) || []).length;
    const closes = (expression.match(/\)/g) || []).length;
    if (opens > closes) expression += ")".repeat(opens - closes);
    if (!expression.trim()) return;
    try {
      const value = Core.compute(expression, state.angle, computationOptions());
      if (value === null) return;
      state.expr = expression;
      state.lastValue = value;
      state.ans = value;
      state.result = formatValue(value);
      state.justEvaluated = true;
      state.status = "";
      state.history.unshift({ expression: expression, result: state.result });
      state.history = state.history.slice(0, 20);
    } catch (error) {
      state.status = error.message || "Math error";
      state.result = "";
      state.justEvaluated = false;
    }
    updateDisplay();
  }

  function cycleAngle() {
    const angles = ["deg", "rad", "grad"];
    state.angle = angles[(angles.indexOf(state.angle) + 1) % angles.length];
    syncBody();
    state.status = "Angle unit: " + state.angle.toUpperCase();
    liveResult();
    if (state.activePanel === "settings") renderToolPanel();
    persist();
  }

  function openPanel(name) {
    if (name === "calc") {
      state.activePanel = null;
      state.status = "";
      renderToolTabs(); renderToolPanel(); updateDisplay();
      return;
    }
    const required = {
      graph: ["graphing"], stats: ["statistics"], solve: ["equations", "calculus"],
      table: ["spreadsheet"], program: ["programming"], finance: ["financial"],
      base: ["base"], constants: ["constants"], tools: ["calculus", "matrix", "vector", "spreadsheet"],
    }[name] || [];
    if (required.length && !hasAnyCapability(required)) {
      state.status = "The " + currentModel().name + " profile does not include this tool";
      updateDisplay();
      return;
    }
    state.activePanel = name;
    state.status = "";
    renderToolTabs();
    renderToolPanel();
    updateDisplay();
  }

  function memoryAction(action) {
    try {
      const value = state.lastValue !== null ? state.lastValue : Core.compute(state.expr, state.angle, computationOptions());
      if (action === "memoryAdd") state.memory += value || 0;
      else if (action === "memorySubtract") state.memory -= value || 0;
      else if (action === "memoryRecall") insertValue(formatValue(state.memory), "number");
      else if (action === "memoryClear") state.memory = 0;
      state.status = action === "memoryClear" ? "Memory cleared" : "Memory updated";
    } catch (error) { state.status = error.message || "Memory error"; }
    updateDisplay(); persist();
  }

  function handleKey(original) {
    const key = effectiveKey(original);
    if (!keyAvailable(key)) return;
    if (state.alpha && key.action !== "alpha" && !original.alpha) {
      state.alpha = false;
      openPanel("variables");
      state.status = "ALPHA: choose a variable";
      renderKeypad(); updateDisplay();
      return;
    }
    const action = key.action;
    if (action !== "shift" && action !== "alpha") { state.shift = false; state.alpha = false; }
    switch (action) {
      case "insert": insertValue(key.value, key.type); break;
      case "clear":
        state.expr = ""; state.result = ""; state.lastValue = null; state.justEvaluated = false;
        state.displayOff = false; state.status = ""; updateDisplay(); break;
      case "back":
        if (state.justEvaluated) { state.expr = ""; state.result = ""; state.justEvaluated = false; }
        else state.expr = state.expr.slice(0, -1);
        liveResult(); break;
      case "eq": evaluateNow(); break;
      case "neg": {
        if (!state.expr) { setExpr("-"); break; }
        const match = state.expr.match(/(-?\d*\.?\d+)$/);
        if (match) {
          const number = match[0];
          const start = state.expr.slice(0, state.expr.length - number.length);
          setExpr(start + (number.charAt(0) === "-" ? number.slice(1) : "-" + number));
        } else setExpr("-(" + state.expr + ")");
        break;
      }
      case "shift": state.shift = !state.shift; state.alpha = false; renderKeypad(); break;
      case "alpha": state.alpha = !state.alpha; state.shift = false; renderKeypad(); break;
      case "on": state.displayOff = false; state.status = ""; updateDisplay(); break;
      case "off":
        state.displayOff = true;
        if (window.AndroidApp && typeof window.AndroidApp.exitApp === "function") {
          window.AndroidApp.exitApp();
        }
        updateDisplay();
        break;
      case "ans":
        if (state.ans === null) state.status = "Ans is empty";
        else insertValue(formatValue(state.ans), "number");
        updateDisplay(); break;
      case "memoryAdd": case "memorySubtract": case "memoryRecall": case "memoryClear": memoryAction(action); break;
      case "settings": case "functions": case "tools": case "home": case "variable":
        openPanel(action === "variable" ? "variables" : action); break;
      case "solve": openPanel("solve"); break;
      case "base": openPanel("base"); break;
      case "constants": openPanel("constants"); break;
      case "program": openPanel("program"); break;
      case "programRun": runProgram(); break;
      case "gt": {
        try {
          const value = state.lastValue !== null ? state.lastValue : Core.compute(state.expr, state.angle, computationOptions());
          if (value === null) throw new Error("GT is empty");
          state.grandTotal += value;
          state.status = "GT: " + formatValue(state.grandTotal);
        } catch (error) { state.status = error.message || "GT error"; }
        updateDisplay(); break;
      }
      default:
        if (action.indexOf("panel:") === 0) openPanel(action.slice(6));
        else if (action.indexOf("finance:") === 0) { openPanel("finance"); runFinance(action.slice(8)); }
        else state.status = "Key is not available";
    }
    renderKeypad();
    updateDisplay();
  }

  /* ---------- Tool tabs and panels ---------- */
  function renderToolTabs() {
    clear(els.toolTabs);
    const tabs = [{ id: "calc", label: "Calculate" }, { id: "functions", label: "Functions" }];
    if (hasCapability("statistics")) tabs.push({ id: "stats", label: "Stats" });
    if (hasCapability("graphing")) tabs.push({ id: "graph", label: "Graph" });
    if (hasAnyCapability(["equations", "calculus"])) tabs.push({ id: "solve", label: "Solve" });
    if (hasCapability("spreadsheet")) tabs.push({ id: "table", label: "Table" });
    if (hasCapability("programming")) tabs.push({ id: "program", label: "Program" });
    if (hasCapability("financial")) tabs.push({ id: "finance", label: "Finance" });
    if (hasCapability("base")) tabs.push({ id: "base", label: "Base-n" });
    if (hasCapability("constants")) tabs.push({ id: "constants", label: "Constants" });
    if (hasAnyCapability(["calculus", "matrix", "vector"])) tabs.push({ id: "tools", label: "Tools" });
    tabs.push({ id: "settings", label: "Settings" });
    tabs.forEach((tab) => {
      const button = make("button", "tool-tab" + (state.activePanel === tab.id ? " active" : ""), tab.label);
      button.type = "button";
      button.addEventListener("click", () => openPanel(tab.id));
      els.toolTabs.appendChild(button);
    });
  }

  function panelHeader(title, subtitle) {
    const header = make("div", "panel-heading");
    header.appendChild(make("div", "", title));
    if (subtitle) header.appendChild(make("p", "", subtitle));
    return header;
  }

  function panelField(labelText, id, value, type) {
    const label = make("label", "panel-field");
    label.appendChild(make("span", "", labelText));
    const input = make("input");
    input.id = id; input.type = type || "text"; input.value = value === undefined ? "" : value;
    label.appendChild(input);
    return label;
  }

  function panelButton(label, className, handler) {
    const button = make("button", className || "panel-button", label);
    button.type = "button";
    if (handler) button.addEventListener("click", handler);
    return button;
  }

  function renderToolPanel() {
    const panel = els.toolPanel;
    if (!state.activePanel) { panel.hidden = true; clear(panel); return; }
    panel.hidden = false;
    clear(panel);
    switch (state.activePanel) {
      case "functions": renderFunctionsPanel(panel); break;
      case "stats": renderStatsPanel(panel); break;
      case "graph": renderGraphPanel(panel); break;
      case "solve": renderSolvePanel(panel); break;
      case "table": renderTablePanel(panel); break;
      case "program": renderProgramPanel(panel); break;
      case "finance": renderFinancePanel(panel); break;
      case "variables": renderVariablesPanel(panel); break;
      case "base": renderBasePanel(panel); break;
      case "constants": renderConstantsPanel(panel); break;
      case "settings": renderSettingsPanel(panel); break;
      case "home": renderHomePanel(panel); break;
      case "tools": renderToolsPanel(panel); break;
      default: state.activePanel = null; panel.hidden = true;
    }
  }

  function renderFunctionsPanel(panel) {
    const model = currentModel();
    panel.appendChild(panelHeader("Function catalogue", model.name + " · " + model.functions.length + " available web functions"));
    const groups = ["core", "trigonometry", "logarithms", "statistics", "financial"];
    groups.forEach((group) => {
      const functions = (Catalog.GROUPS[group] || []).filter((fn) => model.functions.indexOf(fn) !== -1);
      if (!functions.length) return;
      const section = make("section", "function-group");
      section.appendChild(make("h3", "", group.replace(/([A-Z])/g, " $1")));
      const grid = make("div", "function-grid");
      functions.forEach((fn) => {
        const button = panelButton(FUNCTION_LABELS[fn] || fn, "function-chip", () => {
          insertValue(fn === "rand" ? "rand()" : fn + "(", "function");
          state.status = fn + " inserted";
          updateDisplay();
        });
        grid.appendChild(button);
      });
      section.appendChild(grid);
      panel.appendChild(section);
    });
    panel.appendChild(make("p", "panel-note", "Keys and typed expressions are checked against this model's function profile. '%' remains modulo in scientific expressions; use percent( ) for a percentage."));
  }

  function parseList(value) {
    const parts = String(value).split(/[\s,;]+/).filter(Boolean);
    const numbers = parts.map(Number);
    if (!numbers.length || numbers.some((number) => !Number.isFinite(number))) throw new Error("Enter comma-separated numeric data");
    return numbers;
  }

  function renderStatsPanel(panel) {
    panel.appendChild(panelHeader("Statistics", "List-based statistics for models with a statistics profile"));
    const field = panelField("Data (comma separated)", "statsData", state.statsInput);
    panel.appendChild(field);
    const actions = make("div", "panel-actions");
    actions.appendChild(panelButton("Calculate", "panel-button primary", () => calculateStat("mean")));
    panel.appendChild(actions);
    const grid = make("div", "function-grid");
    [["mean", "Mean"], ["sum", "Sum"], ["stdev", "Std dev"], ["variance", "Variance"], ["median", "Median"]].forEach((item) => {
      grid.appendChild(panelButton(item[1], "function-chip", () => calculateStat(item[0])));
    });
    panel.appendChild(grid);
    const output = make("output", "panel-output", state.statsOutput);
    output.id = "statsOutput";
    panel.appendChild(output);
    field.querySelector("input").addEventListener("input", (event) => { state.statsInput = event.target.value; });
  }

  function calculateStat(type) {
    const output = $("statsOutput");
    try {
      const values = parseList(state.statsInput);
      const expression = type + "(" + values.join(",") + ")";
      const value = Core.compute(expression, state.angle, toolOptions());
      state.statsOutput = type + ": " + formatValue(value);
      if (output) output.textContent = state.statsOutput;
      state.status = "";
    } catch (error) {
      state.statsOutput = error.message;
      if (output) output.textContent = state.statsOutput;
    }
    updateDisplay();
  }

  function evalAt(expression, x) {
    return Core.compute(expression, state.angle, toolOptions({ variables: Object.assign({}, state.variables, { x: x }) }));
  }

  function renderGraphPanel(panel) {
    panel.appendChild(panelHeader("Graph & table", "Plot an expression using x; values are evaluated by the safe parser"));
    panel.appendChild(panelField("Expression", "graphExpression", state.graphExpression));
    const range = make("div", "field-row");
    range.appendChild(panelField("Minimum x", "graphMin", state.graphMin));
    range.appendChild(panelField("Maximum x", "graphMax", state.graphMax));
    panel.appendChild(range);
    panel.appendChild(panelButton("Draw graph", "panel-button primary", drawGraph));
    const output = make("output", "panel-output", state.graphOutput);
    output.id = "graphOutput";
    panel.appendChild(output);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "graphSvg"; svg.setAttribute("viewBox", "0 0 600 260"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Function graph");
    panel.appendChild(svg);
    ["graphExpression", "graphMin", "graphMax"].forEach((id) => {
      const input = $(id);
      input.addEventListener("input", (event) => {
        if (id === "graphExpression") state.graphExpression = event.target.value;
        if (id === "graphMin") state.graphMin = event.target.value;
        if (id === "graphMax") state.graphMax = event.target.value;
      });
    });
    drawGraph();
  }

  function drawGraph() {
    const svg = $("graphSvg"), output = $("graphOutput");
    if (!svg) return;
    clear(svg);
    try {
      const min = Number(state.graphMin), max = Number(state.graphMax);
      if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) throw new Error("Minimum x must be less than maximum x");
      const points = [];
      let minY = Infinity, maxY = -Infinity;
      for (let i = 0; i <= 180; i++) {
        const x = min + (max - min) * i / 180;
        try {
          const y = evalAt(state.graphExpression, x);
          if (Number.isFinite(y)) {
            points.push([x, y]); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
          }
        } catch (_) { /* Gaps are expected at asymptotes and undefined points. */ }
      }
      if (points.length < 2) throw new Error("No plottable points in this range");
      if (!Number.isFinite(minY) || !Number.isFinite(maxY)) throw new Error("No finite graph values");
      if (minY === maxY) { minY -= 1; maxY += 1; }
      const pad = 22, width = 600 - pad * 2, height = 260 - pad * 2;
      const sx = (x) => pad + (x - min) / (max - min) * width;
      const sy = (y) => pad + (maxY - y) / (maxY - minY) * height;
      const axis = document.createElementNS("http://www.w3.org/2000/svg", "line");
      axis.setAttribute("x1", pad); axis.setAttribute("x2", 600 - pad); axis.setAttribute("y1", sy(0)); axis.setAttribute("y2", sy(0));
      axis.setAttribute("class", "graph-axis"); svg.appendChild(axis);
      let path = "", drawing = false;
      points.forEach((point) => {
        const command = drawing ? "L" : "M";
        path += command + sx(point[0]).toFixed(2) + " " + sy(point[1]).toFixed(2) + " ";
        drawing = true;
      });
      const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
      curve.setAttribute("d", path); curve.setAttribute("class", "graph-curve"); svg.appendChild(curve);
      state.graphOutput = points.length + " points · x " + min + " to " + max;
      if (output) output.textContent = state.graphOutput;
    } catch (error) {
      state.graphOutput = error.message;
      if (output) output.textContent = state.graphOutput;
    }
  }

  function findRoot(expression) {
    let previousX = -100, previousY;
    try { previousY = evalAt(expression, previousX); } catch (_) { previousY = NaN; }
    for (let i = 1; i <= 400; i++) {
      const x = -100 + i * 0.5;
      let y;
      try { y = evalAt(expression, x); } catch (_) { previousX = x; previousY = NaN; continue; }
      if (Math.abs(y) < 1e-8) return x;
      if (Number.isFinite(previousY) && previousY * y < 0) {
        let low = previousX, high = x, lowY = previousY;
        for (let iteration = 0; iteration < 70; iteration++) {
          const middle = (low + high) / 2;
          const middleY = evalAt(expression, middle);
          if (Math.abs(middleY) < 1e-10) return middle;
          if (lowY * middleY <= 0) high = middle;
          else { low = middle; lowY = middleY; }
        }
        return (low + high) / 2;
      }
      previousX = x; previousY = y;
    }
    throw new Error("No sign-changing root found in [-100, 100]");
  }

  function renderSolvePanel(panel) {
    panel.appendChild(panelHeader("Equation & calculus tools", "Numerical tools use x as the variable"));
    const solveField = panelField("Equation (set equal to zero)", "solveExpression", state.solveExpression);
    solveField.querySelector("input").addEventListener("input", (event) => { state.solveExpression = event.target.value; });
    panel.appendChild(solveField);
    panel.appendChild(panelButton("Find root", "panel-button primary", solveEquation));
    const output = make("output", "panel-output", state.solveOutput); output.id = "solveOutput"; panel.appendChild(output);
    if (hasCapability("calculus")) {
      const divider = make("hr", "panel-divider"); panel.appendChild(divider);
      panel.appendChild(panelField("Derivative / integral expression", "calculusExpression", state.graphExpression));
      const fields = make("div", "field-row");
      fields.appendChild(panelField("Integral from", "integralStart", "0"));
      fields.appendChild(panelField("Integral to", "integralEnd", "1"));
      panel.appendChild(fields);
      const actions = make("div", "panel-actions");
      actions.appendChild(panelButton("Derivative at x=1", "panel-button", calculateDerivative));
      actions.appendChild(panelButton("Integral", "panel-button", calculateIntegral));
      panel.appendChild(actions);
      const calculusOutput = make("output", "panel-output", ""); calculusOutput.id = "calculusOutput"; panel.appendChild(calculusOutput);
    }
  }

  function solveEquation() {
    const output = $("solveOutput");
    try {
      const root = findRoot(state.solveExpression);
      state.solveOutput = "x ≈ " + formatValue(root);
      if (output) output.textContent = state.solveOutput;
    } catch (error) { state.solveOutput = error.message; if (output) output.textContent = state.solveOutput; }
  }

  function calculusExpression() { return $("calculusExpression") ? $("calculusExpression").value : state.graphExpression; }

  function calculateDerivative() {
    const output = $("calculusOutput");
    try {
      const expression = calculusExpression(), x = 1, h = 0.00001;
      const value = (evalAt(expression, x + h) - evalAt(expression, x - h)) / (2 * h);
      if (output) output.textContent = "f′(1) ≈ " + formatValue(value);
    } catch (error) { if (output) output.textContent = error.message; }
  }

  function calculateIntegral() {
    const output = $("calculusOutput");
    try {
      const expression = calculusExpression();
      const a = Number($("integralStart").value), b = Number($("integralEnd").value);
      if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) throw new Error("Enter two different finite limits");
      const n = 200, h = (b - a) / n;
      let sum = evalAt(expression, a) + evalAt(expression, b);
      for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * evalAt(expression, a + i * h);
      const value = sum * h / 3;
      if (output) output.textContent = "∫ from " + a + " to " + b + " ≈ " + formatValue(value);
    } catch (error) { if (output) output.textContent = error.message; }
  }

  function renderTablePanel(panel) {
    panel.appendChild(panelHeader("Number table", "Generate values for the selected spreadsheet/table profile"));
    const tableExpression = panelField("Expression", "tableExpression", state.tableExpression);
    tableExpression.querySelector("input").addEventListener("input", (event) => { state.tableExpression = event.target.value; });
    panel.appendChild(tableExpression);
    const fields = make("div", "field-row three");
    const tableStart = panelField("Start", "tableStart", state.tableStart);
    const tableStep = panelField("Step", "tableStep", state.tableStep);
    const tableCount = panelField("Rows", "tableCount", state.tableCount);
    tableStart.querySelector("input").addEventListener("input", (event) => { state.tableStart = event.target.value; });
    tableStep.querySelector("input").addEventListener("input", (event) => { state.tableStep = event.target.value; });
    tableCount.querySelector("input").addEventListener("input", (event) => { state.tableCount = event.target.value; });
    fields.appendChild(tableStart); fields.appendChild(tableStep); fields.appendChild(tableCount);
    panel.appendChild(fields);
    panel.appendChild(panelButton("Generate table", "panel-button primary", generateTable));
    const table = make("table", "data-table"); table.id = "tableOutput";
    const head = make("thead"); const headRow = make("tr");
    headRow.appendChild(make("th", "", "x")); headRow.appendChild(make("th", "", "f(x)")); head.appendChild(headRow); table.appendChild(head);
    table.appendChild(make("tbody")); panel.appendChild(table);
  }

  function generateTable() {
    const bodyNode = $("tableOutput") ? $("tableOutput").querySelector("tbody") : null;
    if (!bodyNode) return;
    clear(bodyNode);
    try {
      const start = Number(state.tableStart), step = Number(state.tableStep), count = Number(state.tableCount);
      if (![start, step, count].every(Number.isFinite) || count < 1 || count > 100 || step === 0) throw new Error("Enter a start, non-zero step, and 1–100 rows");
      for (let i = 0; i < count; i++) {
        const x = start + i * step, y = evalAt(state.tableExpression, x);
        const row = make("tr"); row.appendChild(make("td", "", formatValue(x))); row.appendChild(make("td", "", formatValue(y))); bodyNode.appendChild(row);
      }
    } catch (error) {
      const row = make("tr"); const cell = make("td", "panel-error", error.message); cell.colSpan = 2; row.appendChild(cell); bodyNode.appendChild(row);
    }
  }

  function renderProgramPanel(panel) {
    panel.appendChild(panelHeader("Program sandbox", "Programmable-model expression runner (no eval())"));
    const label = make("label", "panel-field"); label.appendChild(make("span", "", "Program expression"));
    const textarea = make("textarea"); textarea.id = "programInput"; textarea.rows = 4; textarea.value = state.program; label.appendChild(textarea); panel.appendChild(label);
    panel.appendChild(panelField("x value", "programX", state.programX));
    panel.appendChild(panelButton("Run program", "panel-button primary", runProgram));
    const output = make("output", "panel-output", state.programOutput); output.id = "programOutput"; panel.appendChild(output);
    textarea.addEventListener("input", (event) => { state.program = event.target.value; });
    $("programX").addEventListener("input", (event) => { state.programX = event.target.value; });
  }

  function runProgram() {
    const output = $("programOutput");
    try {
      const lines = String(state.program).split(/\n|:/).map((line) => line.trim()).filter(Boolean);
      if (!lines.length) throw new Error("Enter a program expression");
      const expression = lines[lines.length - 1];
      const x = Number(state.programX);
      if (!Number.isFinite(x)) throw new Error("x must be numeric");
      const value = evalAt(expression, x);
      state.programOutput = "Result: " + formatValue(value);
      if (output) output.textContent = state.programOutput;
    } catch (error) { state.programOutput = error.message; if (output) output.textContent = state.programOutput; }
  }

  function renderFinancePanel(panel) {
    const model = currentModel();
    panel.appendChild(panelHeader("Financial Consultant", model.name + " · rates are entered as percentages"));
    const fields = make("div", "field-row");
    fields.appendChild(panelField("Principal / present value", "financePrincipal", state.finance.principal));
    fields.appendChild(panelField("Rate %", "financeRate", state.finance.rate));
    panel.appendChild(fields);
    const fields2 = make("div", "field-row");
    fields2.appendChild(panelField("Periods / years", "financePeriods", state.finance.periods));
    fields2.appendChild(panelField("Payment", "financePayment", state.finance.payment));
    panel.appendChild(fields2);
    const grid = make("div", "function-grid");
    [
      ["simpleInterest", "Simple interest"], ["compoundInterest", "Compound interest"],
      ["compoundAmount", "Compound amount"], ["futureValue", "Future value"],
      ["presentValue", "Present value"], ["annuityPayment", "Annuity payment"],
    ].forEach((item) => grid.appendChild(panelButton(item[1], "function-chip", () => runFinance(item[0]))));
    if (hasCapability("depreciation")) {
      const extra = make("div", "field-row");
      extra.appendChild(panelField("Salvage value", "financeSalvage", state.finance.salvage));
      extra.appendChild(panelField("Life", "financeLife", state.finance.life));
      panel.appendChild(extra);
      grid.appendChild(panelButton("Depreciation", "function-chip", () => runFinance("depreciation")));
    }
    if (hasCapability("bond")) {
      const extra = make("div", "field-row three");
      extra.appendChild(panelField("Face value", "financeFace", state.finance.face));
      extra.appendChild(panelField("Coupon %", "financeCoupon", state.finance.coupon));
      extra.appendChild(panelField("Discount %", "financeDiscount", state.finance.discount));
      panel.appendChild(extra);
      panel.appendChild(panelField("Payments per year", "financeFrequency", state.finance.frequency));
      grid.appendChild(panelButton("Bond price", "function-chip", () => runFinance("bondPrice")));
    }
    panel.appendChild(grid);
    const output = make("output", "panel-output", state.financeOutput); output.id = "financeOutput"; panel.appendChild(output);
    const bindings = {
      financePrincipal: "principal", financeRate: "rate", financePeriods: "periods", financePayment: "payment",
      financeSalvage: "salvage", financeLife: "life", financeFace: "face", financeCoupon: "coupon",
      financeDiscount: "discount", financeFrequency: "frequency",
    };
    Object.keys(bindings).forEach((id) => {
      const input = $(id);
      if (input) input.addEventListener("input", (event) => { state.finance[bindings[id]] = event.target.value; });
    });
  }

  function financeNumber(id, fallback) {
    const input = $(id);
    const value = input ? Number(input.value) : Number(fallback);
    if (!Number.isFinite(value)) throw new Error("Financial inputs must be numeric");
    return value;
  }

  function runFinance(type) {
    const output = $("financeOutput");
    try {
      const principal = financeNumber("financePrincipal", state.finance.principal);
      const rate = financeNumber("financeRate", state.finance.rate) / 100;
      const periods = financeNumber("financePeriods", state.finance.periods);
      const payment = financeNumber("financePayment", state.finance.payment);
      let expression, label;
      if (type === "simpleInterest") { expression = "simpleInterest(" + [principal, rate, periods].join(",") + ")"; label = "Simple interest"; }
      else if (type === "compoundInterest") { expression = "compoundInterest(" + [principal, rate, periods].join(",") + ")"; label = "Compound interest"; }
      else if (type === "compoundAmount") { expression = "compoundAmount(" + [principal, rate, periods].join(",") + ")"; label = "Compound amount"; }
      else if (type === "futureValue") { expression = "futureValue(" + [periods, rate, payment].join(",") + ")"; label = "Future value"; }
      else if (type === "presentValue") { expression = "presentValue(" + [periods, rate, payment].join(",") + ")"; label = "Present value"; }
      else if (type === "annuityPayment") { expression = "annuityPayment(" + [principal, rate, periods].join(",") + ")"; label = "Annuity payment"; }
      else if (type === "depreciation") {
        expression = "depreciation(" + [principal, financeNumber("financeSalvage", state.finance.salvage), financeNumber("financeLife", state.finance.life)].join(",") + ")"; label = "Annual depreciation";
      } else if (type === "bondPrice") {
        expression = "bondPrice(" + [financeNumber("financeFace", state.finance.face), financeNumber("financeCoupon", state.finance.coupon) / 100, periods, financeNumber("financeDiscount", state.finance.discount) / 100, financeNumber("financeFrequency", state.finance.frequency)].join(",") + ")"; label = "Bond price";
      } else if (type === "taxMinus") { expression = "compoundAmount(" + [principal, -rate, 1].join(",") + ")"; label = "Price before tax"; }
      else if (type === "taxPlus") { expression = "compoundAmount(" + [principal, rate, 1].join(",") + ")"; label = "Price including tax"; }
      else throw new Error("Unknown financial operation");
      const value = Core.compute(expression, state.angle, toolOptions());
      state.financeOutput = label + ": " + formatValue(value);
      if (output) output.textContent = state.financeOutput;
    } catch (error) { state.financeOutput = error.message; if (output) output.textContent = state.financeOutput; }
  }

  function renderVariablesPanel(panel) {
    panel.appendChild(panelHeader("Variables & memory", "Stored values can be used in expressions and tools"));
    const grid = make("div", "variable-grid");
    ["a", "b", "c", "d", "e", "f", "x", "y", "z"].forEach((name) => {
      const label = make("label", "variable-field"); label.appendChild(make("span", "", name.toUpperCase()));
      const input = make("input"); input.id = "variable-" + name; input.value = state.variables[name] === undefined ? "" : state.variables[name];
      input.addEventListener("input", (event) => {
        if (event.target.value === "") delete state.variables[name];
        else state.variables[name] = event.target.value;
        persist();
      });
      label.appendChild(input); grid.appendChild(label);
    });
    panel.appendChild(grid);
    const actions = make("div", "panel-actions");
    ["a", "b", "x", "ans"].forEach((name) => actions.appendChild(panelButton(name === "ans" ? "Ans" : name.toUpperCase(), "function-chip", () => insertValue(name, "constant"))));
    actions.appendChild(panelButton("Clear memory", "panel-button", () => memoryAction("memoryClear")));
    panel.appendChild(actions);
  }

  function renderBasePanel(panel) {
    panel.appendChild(panelHeader("Base-n conversion", "Convert an integer between bases 2, 8, 10, and 16"));
    panel.appendChild(panelField("Value", "baseValue", state.baseValue));
    const fields = make("div", "field-row");
    fields.appendChild(panelField("From base", "baseFrom", state.baseFrom));
    fields.appendChild(panelField("To base", "baseTo", state.baseTo));
    panel.appendChild(fields);
    panel.appendChild(panelButton("Convert", "panel-button primary", convertBase));
    const output = make("output", "panel-output", state.baseOutput); output.id = "baseOutput"; panel.appendChild(output);
    [["baseValue", "baseValue"], ["baseFrom", "baseFrom"], ["baseTo", "baseTo"]].forEach((binding) => {
      $(binding[0]).addEventListener("input", (event) => { state[binding[1]] = event.target.value; });
    });
  }

  function convertBase() {
    const output = $("baseOutput");
    try {
      const from = Number(state.baseFrom), to = Number(state.baseTo), text = state.baseValue.trim();
      if ([2, 8, 10, 16].indexOf(from) === -1 || [2, 8, 10, 16].indexOf(to) === -1) throw new Error("Choose bases 2, 8, 10, or 16");
      if (!/^-?[0-9a-f]+$/i.test(text)) throw new Error("Invalid integer");
      const digits = "0123456789abcdef".slice(0, from);
      const unsigned = text.replace(/^-/, "").toLowerCase();
      if (!unsigned || !unsigned.split("").every((digit) => digits.indexOf(digit) !== -1)) throw new Error("Invalid integer for this base");
      const value = parseInt(text, from);
      if (!Number.isFinite(value)) throw new Error("Invalid integer for this base");
      state.baseOutput = text + " (base " + from + ") = " + value.toString(to).toUpperCase() + " (base " + to + ")";
      if (output) output.textContent = state.baseOutput;
    } catch (error) { state.baseOutput = error.message; if (output) output.textContent = state.baseOutput; }
  }

  function renderConstantsPanel(panel) {
    panel.appendChild(panelHeader("Constants", "Constants available in this model profile"));
    const grid = make("div", "function-grid");
    [["π", "π"], ["e", "e"]].forEach((item) => grid.appendChild(panelButton(item[0] + "  " + item[1], "function-chip", () => insertValue(item[1], "constant"))));
    panel.appendChild(grid);
    panel.appendChild(make("p", "panel-note", "Scientific constants and metric conversions are represented by the model's Constants capability. π and e are available for immediate calculation."));
  }

  function renderSettingsPanel(panel) {
    panel.appendChild(panelHeader("Settings", "Preferences are saved locally on this device"));
    const angles = make("div", "panel-actions");
    [["deg", "DEG"], ["rad", "RAD"], ["grad", "GRAD"]].forEach((item) => angles.appendChild(panelButton(item[1], "panel-button" + (state.angle === item[0] ? " primary" : ""), () => { state.angle = item[0]; syncBody(); liveResult(); renderToolPanel(); persist(); })));
    panel.appendChild(angles);
    const actions = make("div", "panel-actions");
    actions.appendChild(panelButton("Clear expression", "panel-button", () => handleKey({ action: "clear" })));
    actions.appendChild(panelButton("Reset profile", "panel-button danger-button", resetAll));
    panel.appendChild(actions);
  }

  function renderHomePanel(panel) {
    const model = currentModel();
    panel.appendChild(panelHeader(model.name, model.description));
    const grid = make("div", "capability-grid");
    model.capabilities.forEach((capability) => grid.appendChild(make("span", "capability-chip", capability)));
    panel.appendChild(grid);
    const actions = make("div", "panel-actions");
    actions.appendChild(panelButton("Functions", "panel-button primary", () => openPanel("functions")));
    if (hasCapability("graphing")) actions.appendChild(panelButton("Graph", "panel-button", () => openPanel("graph")));
    if (hasCapability("programming")) actions.appendChild(panelButton("Program", "panel-button", () => openPanel("program")));
    panel.appendChild(actions);
  }

  function renderToolsPanel(panel) {
    panel.appendChild(panelHeader("Advanced tools", "Tools enabled by the " + currentModel().name + " profile"));
    const actions = make("div", "panel-actions");
    if (hasAnyCapability(["equations", "calculus"])) actions.appendChild(panelButton("Solve / calculus", "panel-button primary", () => openPanel("solve")));
    if (hasCapability("base")) actions.appendChild(panelButton("Base-n", "panel-button", () => openPanel("base")));
    if (hasCapability("constants")) actions.appendChild(panelButton("Constants", "panel-button", () => openPanel("constants")));
    if (hasCapability("spreadsheet")) actions.appendChild(panelButton("Table", "panel-button", () => openPanel("table")));
    panel.appendChild(actions);
    panel.appendChild(make("p", "panel-note", "Matrix, vector, complex, and other hardware-specific commands are identified by this profile; this web build provides the safe numerical tools listed above."));
  }

  function renderDetails() {
    const model = currentModel();
    clear(els.modelDetails);
    const list = make("dl", "profile-list");
    [
      ["Series", model.seriesInfo.label], ["Generation", model.generation],
      ["Variant", model.variant || "Base listing"], ["Display", model.display.name + " · " + model.display.resolution],
      ["Key layout", model.layoutName], ["Function profile", model.functionSummary],
      ["Capabilities", model.capabilities.join(" · ")],
    ].forEach((item) => {
      list.appendChild(make("dt", "", item[0])); list.appendChild(make("dd", "", item[1]));
    });
    els.modelDetails.appendChild(list);
    els.modelDetails.appendChild(make("p", "panel-note", "This is an interactive model profile, not a claim of bit-for-bit hardware emulation. Packaging and colour variants share arithmetic but retain separate catalogue entries and appearance settings."));
  }

  function resetAll() {
    state.expr = ""; state.result = ""; state.lastValue = null; state.ans = null;
    state.justEvaluated = false; state.shift = false; state.alpha = false;
    state.hyp = false; state.sto = false; state.sciFormat = false; state.historyIndex = -1;
    state.displayOff = false;
    state.status = ""; state.memory = 0; state.grandTotal = 0; state.variables = {}; state.activePanel = null;
    syncBody(); renderFx100ms(); renderKeypad(); renderToolTabs(); renderToolPanel(); updateDisplay(); persist();
  }

  /* ---------- Events and boot ---------- */
  els.modeToggle.addEventListener("click", () => {
    state.mode = state.mode === "scientific" ? "basic" : "scientific";
    state.activePanel = null; state.shift = false; state.alpha = false;
    syncBody(); renderKeypad(); renderToolTabs(); renderToolPanel(); liveResult(); persist();
  });
  els.themeToggle.addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; syncBody(); persist(); });
  els.angleToggle.addEventListener("click", cycleAngle);
  els.resetButton.addEventListener("click", resetAll);
  els.modelSelect.addEventListener("change", (event) => selectModel(event.target.value));
  els.modelName.style.cursor = "pointer";
  els.modelName.title = "Tap to change CASIO model";
  els.modelName.addEventListener("click", () => {
    if (!els.browserPanel) return;
    els.browserPanel.hidden = !els.browserPanel.hidden;
    if (els.browserToggle) els.browserToggle.setAttribute("aria-expanded", String(!els.browserPanel.hidden));
    if (!els.browserPanel.hidden) renderBrowser();
  });
  els.browserToggle.addEventListener("click", () => {
    els.browserPanel.hidden = !els.browserPanel.hidden;
    els.browserToggle.setAttribute("aria-expanded", String(!els.browserPanel.hidden));
    if (!els.browserPanel.hidden) renderBrowser();
  });
  els.modelSearch.addEventListener("input", renderBrowser);
  els.categoryFilter.addEventListener("change", renderBrowser);
  els.modelResults.addEventListener("click", (event) => {
    const button = event.target.closest("[data-model-id]");
    if (button) selectModel(button.dataset.modelId);
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
    const key = event.key;
    if (key >= "0" && key <= "9" || key === ".") { handleKey({ action: "insert", value: key, type: "number" }); event.preventDefault(); }
    else if (["+", "-", "*", "/", "%", "^"].indexOf(key) !== -1) { handleKey({ action: "insert", value: key, type: "operator" }); event.preventDefault(); }
    else if (key === "(" || key === ")") { handleKey({ action: "insert", value: key, type: "paren" }); event.preventDefault(); }
    else if (key === "Enter" || key === "=") { handleKey({ action: "eq" }); event.preventDefault(); }
    else if (key === "Backspace") { handleKey({ action: "back" }); event.preventDefault(); }
    else if (key === "Escape" || key.toLowerCase() === "c") { handleKey({ action: "clear" }); event.preventDefault(); }
  });

  loadPreferences();
  renderCategoryFilter();
  renderModelSelect();
  syncBody();
  syncHeader();
  renderBrowser();
  renderFx100ms();
  renderKeypad();
  renderToolTabs();
  renderToolPanel();
  renderDetails();
  updateDisplay();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }

  window.__calc = Core;
  window.__casio = Catalog;
  window.__calcState = state;
})();
