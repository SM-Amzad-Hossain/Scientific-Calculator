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
    resetButton: $("resetButton"),
  };

  const DEFAULT_MODEL = "fx-991cw";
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

  function syncBody() {
    const model = currentModel();
    const profile = model.profile;
    body.dataset.theme = state.theme;
    body.dataset.mode = state.mode;
    body.dataset.angle = state.angle;
    body.dataset.profile = profile.family;
    body.dataset.series = model.series;
    body.dataset.category = model.category;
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
    state.displayOff = false;
    state.status = model.name + " profile loaded";
    state.memory = 0;
    state.grandTotal = 0;
    state.variables = {};
    state.activePanel = null;
    syncBody();
    syncHeader();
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
      case "off": state.displayOff = true; updateDisplay(); break;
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
    state.justEvaluated = false; state.shift = false; state.alpha = false; state.displayOff = false;
    state.status = ""; state.memory = 0; state.grandTotal = 0; state.variables = {}; state.activePanel = null;
    syncBody(); renderKeypad(); renderToolTabs(); renderToolPanel(); updateDisplay(); persist();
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
