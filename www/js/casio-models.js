/* ============================================================
   Calc Pro — CASIO model catalogue and interaction profiles
   ------------------------------------------------------------
   The catalogue contains the 63 listings exposed by CASIO's current
   all-category scientific-calculator catalogue: 49 standard scientific
   models (including the eight ClassWiz EX variants), six graphic models,
   one CAS-graphic model, four programmable models, and three financial
   models.  A profile is deliberately built for every listing, even when
   two listings share a hardware family.  The UI uses these profiles to
   choose the display, key shapes, key order, colours, and function set.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CasioModels = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const CATEGORIES = [
    { id: "standard", label: "Standard scientific", short: "Standard" },
    { id: "graphic", label: "Graphic", short: "Graphic" },
    { id: "cas-graphic", label: "CAS graphic", short: "CAS graphic" },
    { id: "programmable", label: "Programmable", short: "Programmable" },
    { id: "financial", label: "Financial", short: "Financial" },
  ];

  const SERIES = {
    ms: { label: "fx-MS", family: "ms", display: "Two-line S-V.P.A.M.", keys: "Rectangular" },
    esplus: { label: "fx-ES PLUS", family: "esplus", display: "Natural Textbook Display", keys: "Rectangular" },
    ex: { label: "ClassWiz EX", family: "ex", display: "High-resolution Natural Textbook", keys: "Rounded" },
    cw: { label: "ClassWiz CW", family: "cw", display: "High-resolution Natural Textbook", keys: "Rounded" },
    vnx: { label: "ClassWiz VN X", family: "vnx", display: "High-resolution Natural Textbook", keys: "Rounded" },
    cg: { label: "ClassWiz CG", family: "graphic", display: "High-resolution colour", keys: "Rounded" },
    graphic: { label: "Graphing", family: "graphic", display: "Graphing LCD", keys: "Rectangular" },
    cp: { label: "ClassPad", family: "cas-graphic", display: "Colour touch panel", keys: "Touch" },
    program: { label: "Programmable", family: "programmable", display: "Program display", keys: "Rectangular" },
    financial: { label: "Financial Consultant", family: "financial", display: "Financial LCD", keys: "Rectangular" },
  };

  /* Function groups are capabilities, not a claim to reproduce every
     function in a physical calculator.  They describe the interactive
     web profile and are used to enable the appropriate keys and tools. */
  const GROUPS = {
    core: [
      "abs", "floor", "ceil", "round", "pow", "mod", "max", "min",
      "percent", "percentOf", "fact", "ncr", "npr", "gcd", "lcm", "randint",
      "sqrt", "cbrt", "reciprocal",
    ],
    trigonometry: ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "atan2"],
    logarithms: ["log", "ln", "exp", "logn", "root"],
    statistics: ["mean", "sum", "stdev", "variance", "median"],
    equations: ["gcd", "lcm", "randint"],
    calculus: ["root", "logn"],
    matrix: [],
    vector: [],
    base: [],
    complex: [],
    constants: [],
    spreadsheet: [],
    advancedStatistics: ["stdev", "variance", "median"],
    graphing: [],
    python: [],
    programming: [],
    financial: [
      "simpleInterest", "compoundInterest", "compoundAmount", "futureValue",
      "presentValue", "annuityPayment",
    ],
    bond: ["bondPrice"],
    depreciation: ["depreciation"],
  };

  const TIER_GROUPS = {
    ms: {
      "82": ["core", "trigonometry", "logarithms", "statistics"],
      "85": ["core", "trigonometry", "logarithms", "statistics", "equations"],
      "95": ["core", "trigonometry", "logarithms", "statistics", "equations"],
      "100": ["core", "trigonometry", "logarithms", "statistics", "calculus"],
      "350": ["core", "trigonometry", "logarithms", "statistics"],
      "570": ["core", "trigonometry", "logarithms", "statistics", "calculus", "matrix", "vector", "base", "constants"],
      "991": ["core", "trigonometry", "logarithms", "statistics", "calculus", "matrix", "vector", "base", "complex", "constants", "advancedStatistics"],
    },
    esplus: {
      "82": ["core", "trigonometry", "logarithms", "statistics"],
      "85": ["core", "trigonometry", "logarithms", "statistics", "equations"],
      "95": ["core", "trigonometry", "logarithms", "statistics", "equations"],
      "350": ["core", "trigonometry", "logarithms", "statistics"],
      "570": ["core", "trigonometry", "logarithms", "statistics", "calculus", "matrix", "vector", "base", "constants"],
      "991": ["core", "trigonometry", "logarithms", "statistics", "calculus", "matrix", "vector", "base", "complex", "constants", "advancedStatistics"],
    },
    ex: {
      "82": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet"],
      "350": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "equations"],
      "570": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "calculus", "matrix", "vector", "base", "constants"],
      "991": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "calculus", "matrix", "vector", "base", "complex", "constants", "advancedStatistics"],
    },
    cw: {
      "82": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet"],
      "350": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "equations"],
      "570": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "calculus", "matrix", "vector", "base", "constants"],
      "991": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "calculus", "matrix", "vector", "base", "complex", "constants", "advancedStatistics"],
    },
    vnx: ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "calculus", "matrix", "vector", "base", "complex", "constants", "advancedStatistics"],
    graphic: ["core", "trigonometry", "logarithms", "statistics", "graphing"],
    "cas-graphic": ["core", "trigonometry", "logarithms", "statistics", "spreadsheet", "equations", "calculus", "matrix", "vector", "base", "complex", "constants", "graphing", "python"],
    program: ["core", "trigonometry", "logarithms", "statistics", "programming"],
    financial: ["core", "statistics", "financial"],
  };

  const THEMES = {
    ms: { device: "#30343a", deviceEdge: "#171a1e", key: "#e8e9e6", keyText: "#20242a", number: "#f7f7f4", operator: "#d7e4e8", operatorText: "#17434d", fn: "#dce8e5", fnText: "#28554e", accent: "#8fc9b4", lcd: "#c6d5c4", lcdText: "#17251e", radius: "5px" },
    esplus: { device: "#e2e5e8", deviceEdge: "#b9c0c7", key: "#f7f8f8", keyText: "#252c35", number: "#ffffff", operator: "#d9e8f2", operatorText: "#1d4e68", fn: "#e4e9f5", fnText: "#354d78", accent: "#4b83b4", lcd: "#d4dfd2", lcdText: "#1c2a24", radius: "6px" },
    ex: { device: "#252a31", deviceEdge: "#11151a", key: "#f0f1ed", keyText: "#242a31", number: "#ffffff", operator: "#f0d8ce", operatorText: "#8b3d2d", fn: "#dfe5eb", fnText: "#354b61", accent: "#e36f51", lcd: "#d2dfd0", lcdText: "#17251e", radius: "13px" },
    cw: { device: "#252b32", deviceEdge: "#11161b", key: "#f1f2ee", keyText: "#252b32", number: "#ffffff", operator: "#d9e5ef", operatorText: "#24556d", fn: "#e1e9e4", fnText: "#315d50", accent: "#72b9a0", lcd: "#d0dfcf", lcdText: "#17251e", radius: "14px" },
    vnx: { device: "#292e38", deviceEdge: "#12161d", key: "#f0f1f4", keyText: "#262c36", number: "#ffffff", operator: "#dce4f2", operatorText: "#354f82", fn: "#e2e6f1", fnText: "#3e4f78", accent: "#8ea6e8", lcd: "#d1dfd1", lcdText: "#17251e", radius: "14px" },
    graphic: { device: "#202b3b", deviceEdge: "#101722", key: "#e7edf3", keyText: "#202b3b", number: "#ffffff", operator: "#d4e2ef", operatorText: "#24536e", fn: "#dce7f1", fnText: "#2c536c", accent: "#65b5d8", lcd: "#b8d6c2", lcdText: "#152a20", radius: "7px" },
    "cas-graphic": { device: "#17232e", deviceEdge: "#0b1119", key: "#e8f0f5", keyText: "#17232e", number: "#ffffff", operator: "#d4e5f0", operatorText: "#1e5a76", fn: "#dce9f1", fnText: "#28566c", accent: "#6bc6d9", lcd: "#c4e1d1", lcdText: "#142a22", radius: "10px" },
    programmable: { device: "#34363a", deviceEdge: "#191a1d", key: "#ecece8", keyText: "#292b2f", number: "#ffffff", operator: "#dce5e8", operatorText: "#294e59", fn: "#e2e7e4", fnText: "#3d5a50", accent: "#a5c4b4", lcd: "#c8d4c2", lcdText: "#1b281d", radius: "6px" },
    financial: { device: "#29383a", deviceEdge: "#142224", key: "#edf0e9", keyText: "#26383a", number: "#ffffff", operator: "#d8e7df", operatorText: "#285b4b", fn: "#e0e9e2", fnText: "#365c4b", accent: "#82b79b", lcd: "#c9d9c5", lcdText: "#1b2a20", radius: "6px" },
  };

  function slug(model) {
    return model.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }

  function K(label, value, action, type, extra) {
    return Object.assign({ label: label, value: value || "", action: action || "insert", type: type || "function" }, extra || {});
  }
  function N(label) { return K(label, label, "insert", "number"); }
  function OP(label, value) { return K(label, value, "insert", "operator"); }
  function A(label, action, type, extra) { return K(label, "", action, type || "action", extra); }
  function shifted(label, value, shiftLabel, shiftValue, extra) {
    return K(label, value, "insert", "function", Object.assign({ shift: { label: shiftLabel, value: shiftValue } }, extra || {}));
  }

  function numericRows() {
    return [
      [N("7"), N("8"), N("9"), A("AC", "clear", "danger"), OP("÷", "/")],
      [N("4"), N("5"), N("6"), A("DEL", "back", "action"), OP("×", "*")],
      [N("1"), N("2"), N("3"), A("+/−", "neg", "action"), OP("−", "-")],
      [N("0"), N("."), OP("+", "+"), A("=", "eq", "equals", { span: 2 })],
    ];
  }

  function basicRows() {
    return [
      [A("AC", "clear", "danger"), A("DEL", "back", "action"), K("%", "percent(", "insert", "function"), OP("÷", "/")],
      [N("7"), N("8"), N("9"), OP("×", "*")],
      [N("4"), N("5"), N("6"), OP("−", "-")],
      [N("1"), N("2"), N("3"), OP("+", "+")],
      [A("+/−", "neg", "action"), N("0"), N("."), A("=", "eq", "equals")],
    ];
  }

  function cwRows() {
    return [
      [A("ON", "on"), A("HOME", "home"), A("SETTINGS", "settings"), A("SHIFT", "shift", "shift"), A("VARIABLE", "variable")],
      [A("FUNCTION", "functions"), A("CATALOG", "functions"), A("TOOLS", "tools"), A("Ans", "ans"), A("OFF", "off")],
      [shifted("sin", "sin(", "sin⁻¹", "asin("), shifted("cos", "cos(", "cos⁻¹", "acos("), shifted("tan", "tan(", "tan⁻¹", "atan("), shifted("log", "log(", "ln", "ln("), shifted("√", "sqrt(", "x²", "^(2)")],
      [K("xʸ", "^", "insert", "operator"), K("(", "(", "insert", "paren"), K(")", ")", "insert", "paren"), K("π", "π", "insert", "constant"), K("e", "e", "insert", "constant")],
      [K("x!", "!", "insert", "operator"), K("1/x", "reciprocal(", "insert", "function"), K("%", "percent(", "insert", "function"), A("Ans", "ans"), A("M+", "memoryAdd")],
      ...numericRows(),
    ];
  }

  function exRows() {
    return [
      [A("SHIFT", "shift", "shift"), A("ALPHA", "alpha", "alpha"), A("MODE", "settings"), A("SETUP", "settings"), A("ON", "on")],
      [A("CALC", "solve"), A("LOG", "functions"), A("DEC", "base"), A("HEX", "base"), A("DCT", "constants")],
      [shifted("√", "sqrt(", "x²", "^(2)"), shifted("xʸ", "^", "x³", "^(3)"), shifted("log", "log(", "ln", "ln("), shifted("10ˣ", "pow(10,", "eˣ", "exp("), K("π", "π", "insert", "constant")],
      [shifted("sin", "sin(", "sin⁻¹", "asin("), shifted("cos", "cos(", "cos⁻¹", "acos("), shifted("tan", "tan(", "tan⁻¹", "atan("), K("(", "(", "insert", "paren"), K(")", ")", "insert", "paren")],
      ...numericRows(),
    ];
  }

  function esRows() {
    return [
      [A("SHIFT", "shift", "shift"), A("ALPHA", "alpha", "alpha"), A("MODE", "settings"), A("SETUP", "settings"), A("ON", "on")],
      [K("Abs", "abs(", "insert", "function"), K("x²", "^(2)", "insert", "operator"), K("xʸ", "^", "insert", "operator"), K("√", "sqrt(", "insert", "function"), K("x³", "^(3)", "insert", "operator")],
      [K("log", "log(", "insert", "function"), K("ln", "ln(", "insert", "function"), K("10ˣ", "pow(10,", "insert", "function"), K("eˣ", "exp(", "insert", "function"), K("π", "π", "insert", "constant")],
      [shifted("sin", "sin(", "sin⁻¹", "asin("), shifted("cos", "cos(", "cos⁻¹", "acos("), shifted("tan", "tan(", "tan⁻¹", "atan("), K("(", "(", "insert", "paren"), K(")", ")", "insert", "paren")],
      ...numericRows(),
    ];
  }

  function msRows() {
    return [
      [A("SHIFT", "shift", "shift"), A("ALPHA", "alpha", "alpha"), A("MODE", "settings"), A("SETUP", "settings"), A("ON", "on")],
      [K("Abs", "abs(", "insert", "function"), K("x²", "^(2)", "insert", "operator"), K("xʸ", "^", "insert", "operator"), K("√", "sqrt(", "insert", "function"), K("x³", "^(3)", "insert", "operator")],
      [K("log", "log(", "insert", "function"), K("ln", "ln(", "insert", "function"), K("10ˣ", "pow(10,", "insert", "function"), K("eˣ", "exp(", "insert", "function"), K("π", "π", "insert", "constant")],
      [shifted("sin", "sin(", "sin⁻¹", "asin("), shifted("cos", "cos(", "cos⁻¹", "acos("), shifted("tan", "tan(", "tan⁻¹", "atan("), K("(", "(", "insert", "paren"), K(")", ")", "insert", "paren")],
      ...numericRows(),
    ];
  }

  function graphicRows(model) {
    const color = model.series === "cg";
    const top = color
      ? [A("ON", "on"), A("HOME", "home"), A("SETTINGS", "settings"), A("SHIFT", "shift", "shift"), A("OK", "eq", "equals")]
      : [A("SHIFT", "shift", "shift"), A("OPTN", "functions"), A("VARS", "variable"), A("MENU", "home"), A("SET UP", "settings")];
    const second = color
      ? [A("VARIABLE", "variable"), A("CATALOG", "functions"), A("TOOLS", "tools"), A("ALPHA", "alpha", "alpha"), A("OFF", "off")]
      : [A("ALPHA", "alpha", "alpha"), K("x²", "^(2)", "insert", "operator"), A("EXIT", "back"), A("LOG", "functions"), A("LN", "insert", "function", { value: "ln(" })];
    return [
      top,
      second,
      [K("sin", "sin(", "insert", "function"), K("cos", "cos(", "insert", "function"), K("tan", "tan(", "insert", "function"), K("log", "log(", "insert", "function"), K("ln", "ln(", "insert", "function")],
      [K("xʸ", "^", "insert", "operator"), K("√", "sqrt(", "insert", "function"), K("(", "(", "insert", "paren"), K(")", ")", "insert", "paren"), K("π", "π", "insert", "constant")],
      ...numericRows().map((row) => row.map((key) => key.label === "=" ? A("EXE", "eq", "equals", { span: 2 }) : key)),
    ];
  }

  function cpRows() {
    return [
      [A("CALC", "panel:calc"), A("GRAPH", "panel:graph"), A("STAT", "panel:stats"), A("EQUA", "panel:solve"), A("TABLE", "panel:table")],
      [K("sin", "sin(", "insert", "function"), K("cos", "cos(", "insert", "function"), K("tan", "tan(", "insert", "function"), K("log", "log(", "insert", "function"), K("ln", "ln(", "insert", "function")],
      [K("x²", "^(2)", "insert", "operator"), K("xʸ", "^", "insert", "operator"), K("√", "sqrt(", "insert", "function"), K("π", "π", "insert", "constant"), K("e", "e", "insert", "constant")],
      ...numericRows(),
    ];
  }

  function programRows(model) {
    const advanced = model.tier === "5800P";
    return [
      [A("MODE", "settings"), A("FUNCTION", "functions"), A("SUBPLAY", "program"), A("UNIT", "constants"), A("EXIT", "back")],
      [A("PRE", "program"), A("FLE", "program"), A("K", "alpha"), A("L", "alpha"), A("H", "alpha")],
      [K("sin", "sin(", "insert", "function"), K("cos", "cos(", "insert", "function"), K("tan", "tan(", "insert", "function"), K("log", "log(", "insert", "function"), K("ln", "ln(", "insert", "function")],
      [K("x²", "^(2)", "insert", "operator"), K("xʸ", "^", "insert", "operator"), K("√", "sqrt(", "insert", "function"), K("π", "π", "insert", "constant"), K("e", "e", "insert", "constant")],
      ...numericRows(),
      ...(advanced ? [[A("MATRIX", "panel:tools"), A("VECTOR", "panel:tools"), A("SOLVE", "panel:solve"), A("PROGRAM", "panel:program"), A("RUN", "programRun")]] : []),
    ];
  }

  function financialRows(model) {
    const extra = model.tier === "200V";
    const rows = [
      [A("ON", "on"), A("AC", "clear", "danger"), K("%", "percent(", "insert", "function"), K("√", "sqrt(", "insert", "function"), A("GT", "gt")],
      [A("MC", "memoryClear"), A("MR", "memoryRecall"), A("M−", "memorySubtract"), A("M+", "memoryAdd"), A("M/EX", "memoryRecall")],
      [N("7"), N("8"), N("9"), OP("×", "*"), OP("÷", "/")],
      [N("4"), N("5"), N("6"), A("DEL", "back", "action"), OP("−", "-")],
      [N("1"), N("2"), N("3"), OP("+", "+"), A("+/−", "neg", "action")],
      [N("0"), N("."), A("=", "eq", "equals", { span: 2 }), A("FINANCE", "panel:finance")],
      [A("TAX−", "finance:taxMinus"), A("TAX+", "finance:taxPlus"), A("STAT", "panel:stats"), A("SETUP", "settings"), A("OFF", "off")],
    ];
    if (extra) rows.push([A("DEPR", "panel:finance"), A("BOND", "panel:finance"), A("CASH", "panel:finance"), A("AMORT", "panel:finance"), A("RATE", "panel:finance")]);
    return rows;
  }

  function rowsFor(model) {
    switch (model.series) {
      case "cw": case "vnx": return cwRows();
      case "ex": return exRows();
      case "esplus": return esRows();
      case "ms": return msRows();
      case "cg": case "graphic": return graphicRows(model);
      case "cp": return cpRows();
      case "program": return programRows(model);
      case "financial": return financialRows(model);
      default: return msRows();
    }
  }

  function groupsFor(model) {
    if (model.series === "vnx") return TIER_GROUPS.vnx.slice();
    if (model.series === "cg" || model.series === "graphic") {
      const groups = TIER_GROUPS.graphic.slice();
      if (model.python) groups.push("python");
      if (model.threeD) groups.push("graphing");
      return unique(groups);
    }
    if (model.series === "cp") return TIER_GROUPS["cas-graphic"].slice();
    if (model.series === "program") {
      const groups = TIER_GROUPS.program.slice();
      if (model.tier === "5800P") groups.push("matrix", "vector", "calculus", "complex", "constants");
      return unique(groups);
    }
    if (model.series === "financial") {
      const groups = TIER_GROUPS.financial.slice();
      if (model.tier === "200V") groups.push("bond", "depreciation");
      return groups;
    }
    const tier = TIER_GROUPS[model.series] && TIER_GROUPS[model.series][model.tier];
    return tier ? tier.slice() : TIER_GROUPS.ms["82"].slice();
  }

  function unique(values) { return values.filter((value, index) => values.indexOf(value) === index); }

  function functionsFor(groups) {
    const functions = [];
    groups.forEach((group) => (GROUPS[group] || []).forEach((fn) => {
      if (functions.indexOf(fn) === -1) functions.push(fn);
    }));
    return functions;
  }

  function capabilityLabels(groups) {
    const labels = {
      core: "Arithmetic & scientific basics", trigonometry: "Trigonometry", logarithms: "Logarithms & roots",
      statistics: "Statistics", equations: "Equation tools", calculus: "Calculus tools", matrix: "Matrix tools",
      vector: "Vector tools", base: "Base-n tools", complex: "Complex-number tools", constants: "Constants & conversions",
      spreadsheet: "Spreadsheet / table", advancedStatistics: "Advanced statistics", graphing: "Graphing",
      python: "Python profile", programming: "Program sandbox", financial: "Financial calculations",
      bond: "Bond calculations", depreciation: "Depreciation",
    };
    return groups.map((group) => labels[group] || group);
  }

  function displayFor(model) {
    if (model.series === "cp") return { type: "touch", name: "ClassPad colour touch display", lines: 4, resolution: "224 × 396 dots", color: true };
    if (model.series === "cg") return { type: "color", name: "High-resolution colour display", lines: 1, resolution: model.tier === "CG100" ? "224 × 396 dots" : "216 × 384 dots", color: true };
    if (model.series === "graphic") return { type: "graphic", name: model.tier === "7400GIII" ? "Power-graphing LCD" : "High-resolution graphing LCD", lines: 1, resolution: "128 × 64 dots", color: false };
    if (model.series === "cw" || model.series === "ex" || model.series === "vnx") return { type: "natural", name: "High-resolution Natural Textbook Display", lines: 1, resolution: "192 × 63 dots", color: false };
    if (model.series === "esplus") return { type: "natural", name: "Natural Textbook Display", lines: 1, resolution: "96 × 63 dots", color: false };
    if (model.series === "program" && model.tier === "5800P") return { type: "program", name: "Natural Textbook / four-line display", lines: 4, resolution: "128 × 64 dots", color: false };
    if (model.series === "financial") return { type: "financial", name: "Financial Consultant LCD", lines: 2, resolution: "96 × 31 dots", color: false };
    return { type: "svpam", name: "Two-line S-V.P.A.M. display", lines: 2, resolution: "96 × 31 dots", color: false };
  }

  function functionSummary(model, functions) {
    if (model.series === "ms") {
      const counts = { "82": 240, "85": 240, "95": 244, "100": 300, "350": 240, "570": 401, "991": 401 };
      return (counts[model.tier] || functions.length) + " CASIO functions · " + functions.length + " web profile functions";
    }
    if (model.series === "ex") {
      const counts = { "82": 274, "350": 325, "570": 502, "991": 552 };
      return (counts[model.tier] || functions.length) + " CASIO functions · " + functions.length + " web profile functions";
    }
    return functions.length + " interactive functions · model-specific key profile";
  }

  /* [display model, category, series, tier, variant, generation, flags] */
  const RAW = [
    ["fx-82MS-2-PK", "standard", "ms", "82", "PK", "2nd edition", {}],
    ["fx-82MS-2", "standard", "ms", "82", "", "2nd edition", {}],
    ["fx-350CW", "standard", "cw", "350", "", "ClassWiz", {}],
    ["fx-570CW", "standard", "cw", "570", "", "ClassWiz", {}],
    ["fx-82CW", "standard", "cw", "82", "", "ClassWiz", {}],
    ["fx-991CW", "standard", "cw", "991", "", "ClassWiz", {}],
    ["fx-991CW-PK", "standard", "cw", "991", "PK", "ClassWiz", {}],
    ["fx-100MS", "standard", "ms", "100", "", "Original", {}],
    ["fx-100MS-2", "standard", "ms", "100", "", "2nd edition", {}],
    ["fx-350ES PLUS", "standard", "esplus", "350", "", "Original", {}],
    ["fx-350ES PLUS-2", "standard", "esplus", "350", "", "2nd edition", {}],
    ["fx-350MS", "standard", "ms", "350", "", "Original", {}],
    ["fx-350MS-2", "standard", "ms", "350", "", "2nd edition", {}],
    ["fx-570ES PLUS", "standard", "esplus", "570", "", "Original", {}],
    ["fx-570ES PLUS-2", "standard", "esplus", "570", "", "2nd edition", {}],
    ["fx-570ES PLUS-2BU", "standard", "esplus", "570", "BU", "2nd edition", {}],
    ["fx-570ES PLUS-2PK", "standard", "esplus", "570", "PK", "2nd edition", {}],
    ["fx-570MS", "standard", "ms", "570", "", "Original", {}],
    ["fx-570MS-2", "standard", "ms", "570", "", "2nd edition", {}],
    ["fx-580VN X", "standard", "vnx", "580", "", "ClassWiz", {}],
    ["fx-580VN X-BU", "standard", "vnx", "580", "BU", "ClassWiz", {}],
    ["fx-580VN X-PK", "standard", "vnx", "580", "PK", "ClassWiz", {}],
    ["fx-82ES PLUS-2", "standard", "esplus", "82", "", "2nd edition", {}],
    ["fx-82ES PLUS-2BU", "standard", "esplus", "82", "BU", "2nd edition", {}],
    ["fx-82ES PLUS-2PK", "standard", "esplus", "82", "PK", "2nd edition", {}],
    ["fx-82ES PLUS BK", "standard", "esplus", "82", "BK", "Original", {}],
    ["fx-82MS", "standard", "ms", "82", "", "Original", {}],
    ["fx-85ES PLUS", "standard", "esplus", "85", "", "Original", {}],
    ["fx-85ES PLUS-2", "standard", "esplus", "85", "", "2nd edition", {}],
    ["fx-85MS", "standard", "ms", "85", "", "Original", {}],
    ["fx-85MS-2", "standard", "ms", "85", "", "2nd edition", {}],
    ["fx-95ES PLUS", "standard", "esplus", "95", "", "Original", {}],
    ["fx-95ES PLUS-2", "standard", "esplus", "95", "", "2nd edition", {}],
    ["fx-95MS", "standard", "ms", "95", "", "Original", {}],
    ["fx-95MS-2", "standard", "ms", "95", "", "2nd edition", {}],
    ["fx-991ES PLUS", "standard", "esplus", "991", "", "Original", {}],
    ["fx-991ES PLUS-2", "standard", "esplus", "991", "", "2nd edition", {}],
    ["fx-991ES PLUS-2BU", "standard", "esplus", "991", "BU", "2nd edition", {}],
    ["fx-991ES PLUS-2PK", "standard", "esplus", "991", "PK", "2nd edition", {}],
    ["fx-991MS", "standard", "ms", "991", "", "Original", {}],
    ["fx-991MS-2", "standard", "ms", "991", "", "2nd edition", {}],
    /* The eight ClassWiz EX listings are retained in the all-category view. */
    ["fx-82EX", "standard", "ex", "82", "", "ClassWiz EX", {}],
    ["fx-350EX", "standard", "ex", "350", "", "ClassWiz EX", {}],
    ["fx-570EX", "standard", "ex", "570", "", "ClassWiz EX", {}],
    ["fx-570EX-BU", "standard", "ex", "570", "BU", "ClassWiz EX", {}],
    ["fx-570EX-PK", "standard", "ex", "570", "PK", "ClassWiz EX", {}],
    ["fx-991EX", "standard", "ex", "991", "", "ClassWiz EX", {}],
    ["fx-991EX-BU", "standard", "ex", "991", "BU", "ClassWiz EX", {}],
    ["fx-991EX-PK", "standard", "ex", "991", "PK", "ClassWiz EX", {}],
    /* Graphic and CAS-graphic listings. */
    ["fx-CG100", "graphic", "cg", "CG100", "", "ClassWiz CG", { python: true, threeD: true }],
    ["fx-7400GIII", "graphic", "graphic", "7400GIII", "", "Power Graphic", {}],
    ["fx-9750GII", "graphic", "graphic", "9750GII", "", "Graphing", {}],
    ["fx-9860GIII", "graphic", "graphic", "9860GIII", "", "Python Graphing", { python: true }],
    ["fx-9860GII SD", "graphic", "graphic", "9860GII", "SD", "Graphing", { sd: true }],
    ["fx-CG50", "graphic", "cg", "CG50", "", "ClassWiz CG", { python: true, threeD: true }],
    ["fx-CP400", "cas-graphic", "cp", "CP400", "", "ClassPad", {}],
    /* Programmable listings. */
    ["fx-3650PII", "programmable", "program", "3650PII", "", "SUPER-FX PLUS", {}],
    ["fx-50FHII", "programmable", "program", "50FHII", "", "BASIC-like", {}],
    ["fx-50F II", "programmable", "program", "50FII", "", "BASIC-like", {}],
    ["fx-5800P", "programmable", "program", "5800P", "", "Natural Textbook", {}],
    /* Financial listings. */
    ["FC-100V-2", "financial", "financial", "100V", "", "2nd edition", {}],
    ["FC-200V-2", "financial", "financial", "200V", "", "2nd edition", {}],
    ["FC-100V", "financial", "financial", "100V", "", "Original", {}],
  ];

  function makeModel(raw) {
    const model = {
      id: slug(raw[0]), name: raw[0], category: raw[1], series: raw[2], tier: raw[3],
      variant: raw[4], generation: raw[5], python: !!raw[6].python, threeD: !!raw[6].threeD, sd: !!raw[6].sd,
    };
    model.seriesInfo = SERIES[model.series];
    model.categoryInfo = CATEGORIES.find((category) => category.id === model.category) || CATEGORIES[0];
    model.groups = groupsFor(model);
    model.functions = functionsFor(model.groups);
    model.basicFunctions = functionsFor(["core"]);
    model.capabilities = capabilityLabels(model.groups);
    model.display = displayFor(model);
    model.theme = Object.assign({}, THEMES[model.seriesInfo.family] || THEMES.ms);
    /* Small, visible variant differences keep packaging/colour listings
       distinguishable without pretending that packaging changes arithmetic. */
    if (model.variant === "BK") model.theme.accent = "#777d86";
    if (model.variant === "PK") model.theme.accent = model.series === "cw" ? "#e1a65d" : model.theme.accent;
    if (model.sd) model.theme.accent = "#8fc9e8";
    if (model.id === "fx-100ms" || model.id === "fx-100ms-2") {
      Object.assign(model.theme, {
        device: "#4a4354",
        deviceEdge: "#1f1b26",
        key: "#181a1e",
        keyText: "#f7f8fa",
        number: "#9b9ca2",
        operator: "#9b9ca2",
        operatorText: "#ffffff",
        fn: "#181a1e",
        fnText: "#f7f8fa",
        accent: "#3bd3a7",
        lcd: "#e0e4de",
        lcdText: "#141715",
        radius: "6px",
      });
    }
    model.layoutName = model.seriesInfo.keys + " / " + model.series + "-" + model.tier + (model.variant ? "-" + model.variant : "") + " keypad";
    model.layouts = { scientific: rowsFor(model), basic: basicRows() };
    model.functionSummary = functionSummary(model, model.functions);
    model.profile = {
      id: model.id,
      family: model.seriesInfo.family,
      series: model.series,
      layoutName: model.layoutName,
      layoutSignature: model.series + ":" + model.tier + ":" + model.generation + ":" + (model.variant || "base"),
      layouts: model.layouts,
      display: model.display,
      theme: model.theme,
      functions: model.functions,
      basicFunctions: model.basicFunctions,
      capabilities: model.groups,
      functionSummary: model.functionSummary,
    };
    model.description = model.name + " — " + model.seriesInfo.label + " profile, " + model.display.name + ", " + model.layoutName + ".";
    return model;
  }

  const MODELS = RAW.map(makeModel);
  const byId = {};
  MODELS.forEach((model) => { byId[model.id] = model; });

  function getModel(id) {
    if (!id) return null;
    const normalized = String(id).toLowerCase().replace(/\s+/g, "-");
    return byId[normalized] || MODELS.find((model) => model.name.toLowerCase() === String(id).toLowerCase()) || null;
  }

  function getCategory(id) { return CATEGORIES.find((category) => category.id === id) || null; }
  function getSeries(id) { return SERIES[id] || null; }
  function validateCatalog() {
    const ids = MODELS.map((model) => model.id);
    const errors = [];
    if (MODELS.length !== 63) errors.push("Expected 63 models, found " + MODELS.length);
    if (new Set(ids).size !== ids.length) errors.push("Model ids must be unique");
    MODELS.forEach((model) => {
      if (!model.profile) errors.push(model.id + " has no interaction profile");
      if (!model.layouts || !model.layouts.scientific || !model.layouts.basic) errors.push(model.id + " has incomplete keypad layouts");
      if (!Array.isArray(model.functions) || !model.functions.length) errors.push(model.id + " has no function profile");
    });
    return errors;
  }

  return {
    CATEGORIES, SERIES, GROUPS, MODELS, getModel, getCategory, getSeries, validateCatalog,
    /* Exposed for tests and for adding a future regional listing without
       changing the UI controller. */
    _raw: RAW,
  };
});
