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
     OFFICIAL CASIO SERIES & MODEL CATALOG (52 MODELS)
     Source: https://www.casio.com/intl/scientific-calculators/
     ============================================================ */
  const SERIES_PRESETS = {
    cw: { subtitle: "ClassWiz", lcdBadge: "CW", replayText: "OK", eqText: "EXE", body: "#262b33", bodyL: "#e6eaef", lcd: "#e3e8ec" },
    ex: { subtitle: "ClassWiz", lcdBadge: "Math", replayText: "OK", eqText: "=", body: "#181a1f", bodyL: "#e5e9ee", lcd: "#dce5ea" },
    es: { subtitle: "NATURAL-V.P.A.M.", lcdBadge: "Math", replayText: "REPLAY", eqText: "=", body: "#2d3640", bodyL: "#d5dce3", lcd: "#c9d5c5" },
    ms: { subtitle: "S-V.P.A.M.", lcdBadge: "SVPAM", replayText: "REPLAY", eqText: "=", body: "#252a30", bodyL: "#bcc2c9", lcd: "#b9c5a4" },
    prog: { subtitle: "PROGRAMMABLE", lcdBadge: "PROG", replayText: "REPLAY", eqText: "EXE", body: "#1e2328", bodyL: "#343d45", lcd: "#b8ccc4" },
    solar: { subtitle: "SOLAR POWER", lcdBadge: "STD", replayText: "REPLAY", eqText: "=", body: "#353e48", bodyL: "#babfc5", lcd: "#c1c79d" },
  };

  const DISPLAY_TYPES = {
    cw: "4-Gradation LCD",
    ex: "High-Res LCD",
    es: "Natural Textbook",
    ms: "2-Line Display",
    prog: "Dot-Matrix",
    solar: "2-Line Display",
  };

  function makeModel(id, name, series, defaultTheme, edition, power, accent, themeColor) {
    const p = SERIES_PRESETS[series];
    return {
      id,
      name,
      series,
      defaultTheme,
      subtitle: p.subtitle,
      edition,
      lcdBadge: p.lcdBadge,
      power,
      displayType: DISPLAY_TYPES[series],
      replayText: p.replayText,
      eqText: p.eqText,
      themeColor,
      accent,
      swatch: {
        body: defaultTheme === "light" ? p.bodyL : p.body,
        lcd: p.lcd,
        accent,
      },
    };
  }

  const CASIO_SERIES = [
    {
      key: "cw",
      chip: "CW (10)",
      title: "ClassWiz CW Series (Latest)",
      models: [
        makeModel("fx-991cw", "fx-991CW", "cw", "dark", "4-Gradation", "TWO WAY POWER", "#3b82d6", "#1e2228"),
        makeModel("fx-570cw", "fx-570CW", "cw", "dark", "4-Gradation", "AAA BATTERY", "#2f7ad1", "#1e2228"),
        makeModel("fx-350cw", "fx-350CW", "cw", "light", "4-Gradation", "AAA BATTERY", "#3c88cc", "#dde2e8"),
        makeModel("fx-82cw", "fx-82CW", "cw", "dark", "4-Gradation", "AAA BATTERY", "#4a92d6", "#20242b"),
        makeModel("fx-85cw", "fx-85CW", "cw", "dark", "4-Gradation", "TWO WAY POWER", "#3f9cb8", "#1f242c"),
        makeModel("fx-83gtcw", "fx-83GTCW", "cw", "light", "UK Edition", "AAA BATTERY", "#2c6db3", "#dde2e8"),
        makeModel("fx-85gtcw", "fx-85GTCW", "cw", "dark", "UK Solar", "TWO WAY POWER", "#3b82d6", "#1e2228"),
        makeModel("fx-991de-cw", "fx-991DE CW", "cw", "dark", "DE Edition", "TWO WAY POWER", "#2f958a", "#1d2228"),
        makeModel("fx-87de-cw", "fx-87DE CW", "cw", "light", "DE Edition", "TWO WAY POWER", "#2b879e", "#dce1e7"),
        makeModel("fx-92-college", "fx-92 Collège", "cw", "light", "FR Edition", "AAA BATTERY", "#3f8cd6", "#e0e5ec"),
      ],
    },
    {
      key: "ex",
      chip: "EX (9)",
      title: "ClassWiz EX Series",
      models: [
        makeModel("fx-991ex", "fx-991EX", "ex", "dark", "High-Res LCD", "TWO WAY POWER", "#2468b0", "#14161a"),
        makeModel("fx-570ex", "fx-570EX", "ex", "dark", "High-Res LCD", "AAA BATTERY", "#2a71ba", "#14161a"),
        makeModel("fx-350ex", "fx-350EX", "ex", "light", "High-Res LCD", "AAA BATTERY", "#3a7ec2", "#dce1e7"),
        makeModel("fx-82ex", "fx-82EX", "ex", "dark", "High-Res LCD", "AAA BATTERY", "#2e73b8", "#15181c"),
        makeModel("fx-85ex", "fx-85EX", "ex", "dark", "High-Res LCD", "TWO WAY POWER", "#2b86ad", "#15181c"),
        makeModel("fx-83gtx", "fx-83GTX", "ex", "dark", "UK Classic", "AAA BATTERY", "#c44d7a", "#16181d"),
        makeModel("fx-85gtx", "fx-85GTX", "ex", "light", "UK Solar", "TWO WAY POWER", "#2a6eb5", "#dfe4ea"),
        makeModel("fx-991dex", "fx-991DEX", "ex", "dark", "DE Edition", "TWO WAY POWER", "#1f8a7d", "#14171a"),
        makeModel("fx-991lax", "fx-991LAX", "ex", "dark", "LA Edition", "TWO WAY POWER", "#2d6bb0", "#14161a"),
      ],
    },
    {
      key: "es-2",
      chip: "ES+ 2nd (8)",
      title: "ES PLUS 2nd Edition",
      models: [
        makeModel("fx-991es-plus-2", "fx-991ES PLUS-2", "es", "light", "2nd edition", "TWO WAY POWER", "#3979ac", "#c8d0d9"),
        makeModel("fx-570es-plus-2", "fx-570ES PLUS-2", "es", "dark", "2nd edition", "AAA BATTERY", "#3979ac", "#262e38"),
        makeModel("fx-350es-plus-2", "fx-350ES PLUS-2", "es", "light", "2nd edition", "AAA BATTERY", "#3c84b8", "#ccd3dc"),
        makeModel("fx-82es-plus-2", "fx-82ES PLUS-2", "es", "dark", "2nd edition", "AAA BATTERY", "#3c84b8", "#252e37"),
        makeModel("fx-85es-plus-2", "fx-85ES PLUS-2", "es", "light", "2nd edition", "TWO WAY POWER", "#2f7fa6", "#cad2db"),
        makeModel("fx-95es-plus-2", "fx-95ES PLUS-2", "es", "dark", "2nd edition", "AAA BATTERY", "#4a87b5", "#262f39"),
        makeModel("fx-115es-plus-2", "fx-115ES PLUS-2", "es", "light", "2nd edition", "TWO WAY POWER", "#326ea3", "#c8d0d9"),
        makeModel("fx-300es-plus-2", "fx-300ES PLUS-2", "es", "light", "2nd edition", "TWO WAY POWER", "#b84573", "#cfd5de"),
      ],
    },
    {
      key: "es-1",
      chip: "ES Classic (6)",
      title: "ES PLUS Classic Series",
      models: [
        makeModel("fx-991es-plus", "fx-991ES PLUS", "es", "light", "1st edition", "TWO WAY POWER", "#3a78aa", "#cbd3dc"),
        makeModel("fx-570es-plus", "fx-570ES PLUS", "es", "light", "1st edition", "AAA BATTERY", "#3f7eb0", "#cfd6df"),
        makeModel("fx-350es-plus", "fx-350ES PLUS", "es", "light", "1st edition", "AAA BATTERY", "#4689bd", "#d0d7e0"),
        makeModel("fx-82es-plus", "fx-82ES PLUS", "es", "light", "1st edition", "AAA BATTERY", "#b94a77", "#d3d9e2"),
        makeModel("fx-991es", "fx-991ES", "es", "light", "Original ES", "TWO WAY POWER", "#346fa0", "#c8d0d8"),
        makeModel("fx-115es", "fx-115ES", "es", "light", "Original ES", "TWO WAY POWER", "#2f6b9a", "#c8d0d8"),
      ],
    },
    {
      key: "ms-2",
      chip: "MS 2nd (6)",
      title: "MS 2nd Edition Series",
      models: [
        makeModel("fx-100ms-2", "fx-100MS-2", "ms", "dark", "2nd edition", "TWO WAY POWER", "#d96a38", "#1e2228"),
        makeModel("fx-991ms-2", "fx-991MS-2", "ms", "light", "2nd edition", "TWO WAY POWER", "#d96a38", "#aeb5bd"),
        makeModel("fx-570ms-2", "fx-570MS-2", "ms", "dark", "2nd edition", "AAA BATTERY", "#d46535", "#1e2228"),
        makeModel("fx-350ms-2", "fx-350MS-2", "ms", "dark", "2nd edition", "AAA BATTERY", "#cf6334", "#1f242a"),
        makeModel("fx-82ms-2", "fx-82MS-2", "ms", "light", "2nd edition", "AAA BATTERY", "#dcc8bc", "#c8a2ab"),
        makeModel("fx-85ms-2", "fx-85MS-2", "ms", "light", "2nd edition", "TWO WAY POWER", "#d66838", "#b2b8c0"),
      ],
    },
    {
      key: "ms-1",
      chip: "MS Classic (5)",
      title: "MS Classic Series",
      models: [
        makeModel("fx-100ms", "fx-100MS", "ms", "dark", "Original MS", "TWO WAY POWER", "#d96a38", "#1e2228"),
        makeModel("fx-991ms", "fx-991MS", "ms", "light", "Original MS", "TWO WAY POWER", "#cf6030", "#aeb5bd"),
        makeModel("fx-570ms", "fx-570MS", "ms", "dark", "Original MS", "AAA BATTERY", "#cc5d2d", "#1e2228"),
        makeModel("fx-350ms", "fx-350MS", "ms", "dark", "Original MS", "AAA BATTERY", "#c7592a", "#1e2228"),
        makeModel("fx-82ms", "fx-82MS", "ms", "light", "Dusty Rose", "AAA BATTERY", "#dcc8bc", "#c8a2ab"),
      ],
    },
    {
      key: "prog",
      chip: "Prog (4)",
      title: "Programmable Series",
      models: [
        makeModel("fx-5800p", "fx-5800P", "prog", "dark", "Super-FX", "AAA BATTERY", "#3f946c", "#181c20"),
        makeModel("fx-3650pii", "fx-3650PII", "prog", "dark", "Super-FX", "TWO WAY POWER", "#388c6c", "#1a1f24"),
        makeModel("fx-50fh-ii", "fx-50FH II", "prog", "dark", "HK Edition", "TWO WAY POWER", "#409172", "#1a1f24"),
        makeModel("fx-50f-ii", "fx-50F II", "prog", "dark", "Formula", "TWO WAY POWER", "#3c8b68", "#181d22"),
      ],
    },
    {
      key: "solar",
      chip: "Solar (4)",
      title: "Standard Solar & Classroom",
      models: [
        makeModel("fx-82solar-2", "fx-82SOLAR II", "solar", "light", "Standard", "SOLAR ONLY", "#d16626", "#aeb4bc"),
        makeModel("fx-260solar-2", "fx-260SOLAR II", "solar", "light", "Fraction", "SOLAR ONLY", "#2d6db3", "#b4bac2"),
        makeModel("fx-300ms-2", "fx-300MS-2", "solar", "dark", "Classroom", "TWO WAY POWER", "#cf6628", "#232930"),
        makeModel("fx-82za-plus-2", "fx-82ZA PLUS II", "solar", "light", "ZA Edition", "AAA BATTERY", "#3472b5", "#b2b8c0"),
      ],
    },
  ];

  const ALL_MODELS = CASIO_SERIES.flatMap((g) => g.models);
  const DEFAULT_MODEL = ALL_MODELS.find((m) => m.id === "fx-82ms-2") || ALL_MODELS[0];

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
  const modeLabelEl = document.getElementById("modeLabel");

  const seriesOverlay = document.getElementById("seriesOverlay");
  const seriesCloseBtn = document.getElementById("seriesCloseBtn");
  const seriesList = document.getElementById("seriesList");
  const seriesSearch = document.getElementById("seriesSearch");
  const seriesChips = document.getElementById("seriesChips");
  const modelCountEl = document.getElementById("modelCount");
  const filterToggleBtn = document.getElementById("filterToggleBtn");
  const filterBadge = document.getElementById("filterBadge");
  const productFilterPanel = document.getElementById("productFilterPanel");
  const filterSeriesGroup = document.getElementById("filterSeriesGroup");
  const filterDisplayGroup = document.getElementById("filterDisplayGroup");
  const filterPowerGroup = document.getElementById("filterPowerGroup");
  const filterCountText = document.getElementById("filterCountText");
  const filterClearBtn = document.getElementById("filterClearBtn");

  const toolsOverlay = document.getElementById("toolsOverlay");
  const toolsCloseBtn = document.getElementById("toolsCloseBtn");
  const fmtDigitsSel = document.getElementById("fmtDigits");
  const btnDms = document.getElementById("btnDms");
  const statInput = document.getElementById("statInput");
  const statResults = document.getElementById("statResults");
  const btnClrMem = document.getElementById("btnClrMem");
  const btnClrAll = document.getElementById("btnClrAll");
  const seriesModesRow = document.getElementById("seriesModesRow");
  const modeSectionLabel = document.getElementById("modeSectionLabel");

  const SERIES_MODES = {
    ms: {
      label: "MS Modes",
      modes: ["COMP", "SD", "REG"],
    },
    es: {
      label: "ES PLUS Modes",
      modes: ["COMP", "CMPLX", "STAT", "BASE-N", "EQN", "MATRIX", "TABLE", "VECTOR"],
    },
    ex: {
      label: "ClassWiz EX Menu",
      modes: ["Calculate", "Complex", "Base-N", "Matrix", "Vector", "Statistics", "Distribution", "Spreadsheet", "Table", "Equation", "Inequality", "Ratio"],
    },
    cw: {
      label: "ClassWiz CW Apps",
      modes: ["Calculate", "Statistics", "Distribution", "Spreadsheet", "Table", "Equation", "Inequality", "Complex", "Base-N", "Matrix", "Vector", "Ratio", "Math Box"],
    },
    prog: {
      label: "Programmable Modes",
      modes: ["COMP", "SD", "REG", "BASE-N", "PROG", "EQN", "MATRIX", "CMPLX"],
    },
    solar: {
      label: "Solar Modes",
      modes: ["COMP", "SD"],
    },
  };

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
  let activeFilterKey = "all";
  const selectedSeries = new Set();
  const selectedDisplays = new Set();
  const selectedPowers = new Set();
  let eqButtonEl = null;
  let displayFormat = "norm";
  let fmtDigits = 2;
  let activeCalcMode = "COMP";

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
     SERIES-SPECIFIC KEY DEFINITIONS (EXACT KEY POSITIONS)
     ============================================================ */
  const SERIES_SCI_KEYS = {
    ms: [
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "x³", s: "∛", t: "sci", ins: "^(3)", sIns: "cbrt(" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },
      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },

      { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
      { l: "√", s: "min", t: "sci", ins: "sqrt(", sIns: "min(" },
      { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
      { l: "^", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
      { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },

      { l: "hyp", s: "", t: "sci", act: "hyp" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },
      { l: "RCL", s: "STO", t: "sci", act: "rcl" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
    ],
    es: [
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
      { l: "√", s: "∛", t: "sci", ins: "sqrt(", sIns: "cbrt(" },
      { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
      { l: "x■", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },

      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },
      { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },

      { l: "RCL", s: "STO", t: "sci", act: "rcl" },
      { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
      { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },
      { l: "S⇔D", s: "min", t: "sci", act: "sd", sIns: "min(" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
      { l: "hyp", s: "", t: "sci", act: "hyp" },
    ],
    ex: [
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
      { l: "√", s: "∛", t: "sci", ins: "sqrt(", sIns: "cbrt(" },
      { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
      { l: "x■", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },

      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },
      { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "hyp", s: "", t: "sci", act: "hyp" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },

      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },
      { l: "STO", s: "RCL", t: "sci", act: "rcl", swapStoRcl: true },
      { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
      { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },
      { l: "S⇔D", s: "min", t: "sci", act: "sd", sIns: "min(" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
    ],
    cw: [
      { l: "√", s: "∛", t: "sci", ins: "sqrt(", sIns: "cbrt(" },
      { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
      { l: "x■", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },
      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },

      { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },

      { l: "(", s: ",", t: "sci", ins: "(", sIns: "," },
      { l: ")", s: "%", a: "e", t: "sci", ins: ")", sIns: "%", aIns: "e" },
      { l: "FMT", s: "S⇔D", t: "sci", act: "sd" },
      { l: "hyp", s: "", t: "sci", act: "hyp" },
      { l: "RCL", s: "STO", t: "sci", act: "rcl" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
    ],
    prog: [
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "x³", s: "∛", t: "sci", ins: "^(3)", sIns: "cbrt(" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },
      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },

      { l: "√", s: "min", t: "sci", ins: "sqrt(", sIns: "min(" },
      { l: "x²", s: "max", t: "sci", ins: "^(2)", sIns: "max(" },
      { l: "^", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
      { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },
      { l: "S⇔D", s: "", t: "sci", act: "sd" },

      { l: "hyp", s: "", t: "sci", act: "hyp" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },
      { l: "RCL", s: "STO", t: "sci", act: "rcl" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
    ],
    solar: [
      { l: "x⁻¹", s: "x!", t: "sci", ins: "^(-1)", sIns: "!" },
      { l: "x²", s: "x³", t: "sci", ins: "^(2)", sIns: "^(3)" },
      { l: "√", s: "∛", t: "sci", ins: "sqrt(", sIns: "cbrt(" },
      { l: "^", s: "ˣ√", t: "sci", ins: "^", sIns: "^(1/" },
      { l: "log", s: "10ˣ", t: "sci", ins: "log(", sIns: "10^(" },
      { l: "ln", s: "eˣ", t: "sci", ins: "ln(", sIns: "e^(" },

      { l: "(−)", s: "max", t: "sci", ins: "-", sIns: "max(" },
      { l: "hyp", s: "", t: "sci", act: "hyp" },
      { l: "sin", s: "sin⁻¹", t: "sci", trig: "sin" },
      { l: "cos", s: "cos⁻¹", t: "sci", trig: "cos" },
      { l: "tan", s: "tan⁻¹", t: "sci", trig: "tan" },
      { l: "nCr", s: "nPr", t: "sci", ins: "ncr(", sIns: "npr(" },

      { l: "(", s: "%", t: "sci", ins: "(", sIns: "%" },
      { l: ")", s: ",", a: "e", t: "sci", ins: ")", sIns: ",", aIns: "e" },
      { l: "abs", s: "mod", t: "sci", ins: "abs(", sIns: "mod(" },
      { l: "S⇔D", s: "min", t: "sci", act: "sd", sIns: "min(" },
      { l: "RCL", s: "STO", t: "sci", act: "rcl" },
      { l: "M+", s: "M−", a: "M", t: "sci", act: "mplus" },
    ],
  };

  function getMainKeys(series) {
    const expLabel = (series === "es" || series === "ex" || series === "cw" || currentModel.id === "fx-82ms-2" || currentModel.id === "fx-82ms") ? "×10ˣ" : "EXP";
    const eqLabel = (series === "cw" || series === "prog") ? "EXE" : "=";
    return [
      { l: "7", t: "main", ins: "7" },
      { l: "8", t: "main", ins: "8" },
      { l: "9", t: "main", ins: "9" },
      { l: "DEL", s: "INS", t: "main is-ac", act: "del" },
      { l: "AC", s: "OFF", t: "main is-ac", act: "ac" },

      { l: "4", t: "main", ins: "4" },
      { l: "5", t: "main", ins: "5" },
      { l: "6", t: "main", ins: "6" },
      { l: "×", t: "main is-op", ins: "×", isOp: true },
      { l: "÷", t: "main is-op", ins: "÷", isOp: true },

      { l: "1", t: "main", ins: "1" },
      { l: "2", t: "main", ins: "2" },
      { l: "3", t: "main", ins: "3" },
      { l: "+", t: "main is-op", ins: "+", isOp: true },
      { l: "−", t: "main is-op", ins: "−", isOp: true },

      { l: "0", t: "main", ins: "0" },
      { l: ".", t: "main", ins: "." },
      { l: expLabel, s: "π", a: "e", t: "main is-text", ins: "E", sIns: "π", aIns: "e" },
      { l: "Ans", t: "main is-text", ins: "Ans" },
      { l: eqLabel, t: "main is-eq" + (eqLabel === "EXE" ? " is-exe" : ""), act: "eq" },
    ];
  }

  /* ============================================================
     SERIES / MODEL SWITCHING
     ============================================================ */
  function shadeHex(hex, factor) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const r = clamp(((n >> 16) & 255) * factor);
    const g = clamp(((n >> 8) & 255) * factor);
    const b = clamp((n & 255) * factor);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function applyModel(model, keepTheme) {
    currentModel = model;
    body.dataset.series = model.series;
    body.dataset.model = model.id;
    if (!keepTheme) body.dataset.theme = model.defaultTheme;

    modelNameEl.textContent = model.name;
    seriesLabelEl.textContent = model.subtitle;
    editionLabelEl.textContent = model.edition;
    powerTextEl.textContent = model.power;
    const sm = SERIES_MODES[model.series] || SERIES_MODES.ms;
    if (!sm.modes.includes(activeCalcMode)) activeCalcMode = sm.modes[0];
    indMathEl.textContent = (activeCalcMode === "COMP" || activeCalcMode === "Calculate") ? model.lcdBadge : activeCalcMode.toUpperCase().slice(0, 6);
    replayLabelEl.textContent = model.replayText;
    if (eqButtonEl) {
      eqButtonEl.textContent = model.eqText;
      eqButtonEl.classList.toggle("is-exe", model.eqText === "EXE");
    }
    if (modeLabelEl) {
      if (model.series === "cw") modeLabelEl.innerHTML = 'SETTINGS <span class="lbl-shift-inline">CLR</span>';
      else if (model.series === "ex") modeLabelEl.innerHTML = 'MENU <span class="lbl-shift-inline">SETUP</span>';
      else if (model.series === "prog") modeLabelEl.innerHTML = 'MODE <span class="lbl-shift-inline">EXIT</span>';
      else modeLabelEl.innerHTML = 'MODE <span class="lbl-shift-inline">CLR</span>';
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", body.dataset.theme === "dark" ? model.themeColor : "#cfd5dd");
    }

    if (model.id === "fx-82ms-2" || model.id === "fx-82ms") {
      document.documentElement.style.removeProperty("--ac-bg");
      document.documentElement.style.removeProperty("--ac-border");
      document.documentElement.style.removeProperty("--ac-shadow");
    } else if (model.accent) {
      const dark1 = shadeHex(model.accent, 0.78);
      const border = shadeHex(model.accent, 0.52);
      const shadow = shadeHex(model.accent, 0.36);
      document.documentElement.style.setProperty("--ac-bg", `linear-gradient(180deg, ${model.accent} 0%, ${dark1} 100%)`);
      document.documentElement.style.setProperty("--ac-border", border);
      document.documentElement.style.setProperty("--ac-shadow", shadow);
    } else {
      document.documentElement.style.removeProperty("--ac-bg");
      document.documentElement.style.removeProperty("--ac-border");
      document.documentElement.style.removeProperty("--ac-shadow");
    }

    renderKeypads();
    document.querySelectorAll(".model-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.modelId === model.id);
    });
    persist();
  }

  const CATEGORY_TABS = [
    { key: "all", label: "All", match: () => true },
    { key: "classwiz", label: "ClassWiz", match: (g) => g.key === "cw" || g.key === "ex" },
    { key: "standard", label: "Standard Scientific", match: (g) => g.key === "es-2" || g.key === "es-1" || g.key === "ms-2" || g.key === "ms-1" },
    { key: "prog", label: "Programmable", match: (g) => g.key === "prog" },
    { key: "solar", label: "Solar", match: (g) => g.key === "solar" },
  ];

  function renderCheckboxGroup(container, items, selectedSet) {
    if (!container) return;
    container.innerHTML = "";
    items.forEach(({ value, label }) => {
      const lbl = document.createElement("label");
      lbl.className = "filter-check" + (selectedSet.has(value) ? " checked" : "");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = selectedSet.has(value);
      cb.addEventListener("change", () => {
        if (cb.checked) selectedSet.add(value);
        else selectedSet.delete(value);
        lbl.classList.toggle("checked", cb.checked);
        updateFilterBadge();
        renderSeriesList();
      });
      const txt = document.createElement("span");
      txt.textContent = label;
      lbl.appendChild(cb);
      lbl.appendChild(txt);
      container.appendChild(lbl);
    });
  }

  function renderFilterPanel() {
    renderCheckboxGroup(
      filterSeriesGroup,
      CASIO_SERIES.map((g) => ({ value: g.key, label: `${g.chip}` })),
      selectedSeries
    );
    const displays = [...new Set(ALL_MODELS.map((m) => m.displayType))];
    renderCheckboxGroup(
      filterDisplayGroup,
      displays.map((d) => ({ value: d, label: d })),
      selectedDisplays
    );
    const powers = [...new Set(ALL_MODELS.map((m) => m.power))];
    renderCheckboxGroup(
      filterPowerGroup,
      powers.map((p) => ({ value: p, label: p })),
      selectedPowers
    );
    updateFilterBadge();
  }

  function updateFilterBadge() {
    const count = selectedSeries.size + selectedDisplays.size + selectedPowers.size;
    if (filterBadge) {
      filterBadge.textContent = String(count);
      filterBadge.hidden = count === 0;
    }
  }

  function renderSeriesChips() {
    if (!seriesChips) return;
    seriesChips.innerHTML = "";
    CATEGORY_TABS.forEach((tab) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "series-chip" + (activeFilterKey === tab.key ? " active" : "");
      chip.textContent = tab.label;
      chip.addEventListener("click", () => {
        activeFilterKey = tab.key;
        renderSeriesChips();
        renderSeriesList();
      });
      seriesChips.appendChild(chip);
    });
  }

  function renderSeriesList() {
    seriesList.innerHTML = "";
    const query = (seriesSearch ? seriesSearch.value : "").trim().toLowerCase();
    const activeTab = CATEGORY_TABS.find((t) => t.key === activeFilterKey) || CATEGORY_TABS[0];
    let shown = 0;

    CASIO_SERIES.forEach((group) => {
      if (!activeTab.match(group)) return;
      if (selectedSeries.size > 0 && !selectedSeries.has(group.key)) return;
      const filtered = group.models.filter((m) => {
        if (selectedDisplays.size > 0 && !selectedDisplays.has(m.displayType)) return false;
        if (selectedPowers.size > 0 && !selectedPowers.has(m.power)) return false;
        if (!query) return true;
        return (
          m.name.toLowerCase().includes(query) ||
          m.subtitle.toLowerCase().includes(query) ||
          m.edition.toLowerCase().includes(query) ||
          m.displayType.toLowerCase().includes(query) ||
          m.power.toLowerCase().includes(query) ||
          group.title.toLowerCase().includes(query)
        );
      });
      if (!filtered.length) return;
      shown += filtered.length;

      const wrap = document.createElement("div");

      const title = document.createElement("h3");
      title.className = "series-group-title";
      title.textContent = `${group.title} (${filtered.length})`;
      wrap.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "series-group-grid";

      filtered.forEach((m) => {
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
        tg.textContent = m.edition;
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

    if (modelCountEl) modelCountEl.textContent = String(ALL_MODELS.length);
    if (filterCountText) filterCountText.textContent = `Showing ${shown} of ${ALL_MODELS.length} models`;
    if (shown === 0) {
      const empty = document.createElement("div");
      empty.className = "series-empty";
      empty.textContent = "No matching Casio models found.";
      seriesList.appendChild(empty);
    }
  }

  function openSeriesPicker() {
    renderSeriesChips();
    renderFilterPanel();
    renderSeriesList();
    seriesOverlay.hidden = false;
    modelPickerBtn.setAttribute("aria-expanded", "true");
    const activeCard = seriesList.querySelector(".model-card.active");
    if (activeCard) activeCard.scrollIntoView({ block: "center" });
  }

  if (filterToggleBtn && productFilterPanel) {
    filterToggleBtn.addEventListener("click", () => {
      const open = productFilterPanel.hidden;
      productFilterPanel.hidden = !open;
      filterToggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (filterClearBtn) {
    filterClearBtn.addEventListener("click", () => {
      selectedSeries.clear();
      selectedDisplays.clear();
      selectedPowers.clear();
      activeFilterKey = "all";
      if (seriesSearch) seriesSearch.value = "";
      renderSeriesChips();
      renderFilterPanel();
      renderSeriesList();
    });
  }

  if (seriesSearch) {
    seriesSearch.addEventListener("input", renderSeriesList);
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
    btn.addEventListener("click", () => {
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
      onKey(k);
    });
    slot.appendChild(btn);

    if (k.act === "eq") eqButtonEl = btn;
    container.appendChild(slot);
  }

  function renderKeypads() {
    sciKeypad.innerHTML = "";
    mainKeypad.innerHTML = "";
    eqButtonEl = null;
    const sci = SERIES_SCI_KEYS[currentModel.series] || SERIES_SCI_KEYS.ms;
    const main = getMainKeys(currentModel.series);
    sci.forEach((k) => buildSlot(k, sciKeypad, "key-sci"));
    main.forEach((k) => buildSlot(k, mainKeypad, "key-" + k.t));
  }

  let showFraction = false;
  function decimalToFraction(x) {
    if (!Number.isFinite(x) || Math.abs(x) > 1e9) return null;
    const sign = x < 0 ? "−" : "";
    const ax = Math.abs(x);
    if (Math.abs(ax - Math.round(ax)) < 1e-10) return sign + String(Math.round(ax));
    let bestN = 1, bestD = 1, bestErr = Infinity;
    for (let d = 1; d <= 1000; d++) {
      const n = Math.round(ax * d);
      const err = Math.abs(ax - n / d);
      if (err < bestErr) {
        bestErr = err;
        bestN = n;
        bestD = d;
        if (err < 1e-10) break;
      }
    }
    if (bestErr > 1e-7) return null;
    return sign + bestN + "/" + bestD;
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

    angleToggle.textContent =
      body.dataset.angle === "deg" ? "D" :
      body.dataset.angle === "grad" ? "G" : "R";
  }

  function toEngString(val, digits) {
    if (val === 0) return "0";
    const exp = Math.floor(Math.log10(Math.abs(val)) / 3) * 3;
    const mant = val / Math.pow(10, exp);
    return mant.toFixed(Math.min(9, Math.max(0, digits))).replace(/\.?0+$/, "") + "E" + (exp >= 0 ? "+" : "") + exp;
  }

  function formatCasioResult(val) {
    if (val === null || val === undefined || !Number.isFinite(val)) return "Math ERROR";
    if (val === 0) return displayFormat === "fix" ? "0." + "0".repeat(fmtDigits) : "0.";
    if (displayFormat === "fix") return val.toFixed(fmtDigits);
    if (displayFormat === "sci") return val.toExponential(fmtDigits).toUpperCase();
    if (displayFormat === "eng") return toEngString(val, fmtDigits);
    const s = Core.format(val);
    if (!s.includes(".") && !s.includes("e") && !s.includes("E")) return s + ".";
    return s;
  }

  function toDmsString(deg) {
    const sign = deg < 0 ? "−" : "";
    const abs = Math.abs(deg);
    const d = Math.floor(abs);
    const remM = (abs - d) * 60;
    const m = Math.floor(remM);
    const s = ((remM - m) * 60).toFixed(2).replace(/\.?0+$/, "");
    return `${sign}${d}° ${m}' ${s}"`;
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
      // Convert trailing/postfix % (e.g. 50%, 100×20%) to /100 while preserving modulo (7%3).
      .replace(/(\d+(?:\.\d+)?|\)|π|e)%(?=$|[+\-−*/×÷^),])/g, "($1/100)")
      // Implicit multiplication: 2sin(30), 2(3), πsin(1), 2π, 2e, )sin(1)
      // Avoid splitting function names containing 'e' (e.g. exp, ceil).
      .replace(/(\d|\)|π)([a-zA-Zπ(])/g, "$1*$2")
      .replace(/(?<![a-zA-Z])e(?![a-zA-Z])([π(])/g, "e*$1");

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
      if (shiftOn) {
        clearModifiers();
        clearPending();
        hypOn = false;
        expr = "";
        cursor = 0;
        lastResult = "CASIO";
        isError = false;
        justEvaluated = true;
        renderDisplay();
        setTimeout(() => {
          if (window.AndroidApp && typeof window.AndroidApp.exitApp === "function") {
            window.AndroidApp.exitApp();
          } else {
            lastResult = "";
            renderDisplay();
          }
        }, 420);
        return;
      }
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
      showFraction = false;
      evaluateNow();
      return;
    }

    if (k.act === "sd") {
      clearModifiers();
      if (isError) return;
      const frac = decimalToFraction(ans);
      if (!frac) return;
      showFraction = !showFraction;
      lastResult = showFraction ? frac : formatCasioResult(ans);
      renderDisplay();
      return;
    }

    if (k.act === "hyp") {
      hypOn = !hypOn;
      clearModifiers();
      renderDisplay();
      return;
    }

    if (k.act === "rcl") {
      const doStore = k.swapStoRcl ? !shiftOn : shiftOn;
      if (doStore) {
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
      if (hypOn && shiftOn) fn = "a" + fn + "h";
      else if (hypOn) fn = fn + "h";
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

  function cycleAngle() {
    const order = ["deg", "rad", "grad"];
    const next = order[(order.indexOf(body.dataset.angle) + 1) % order.length];
    body.dataset.angle = next;
    persist();
    syncIndicators();
    syncToolsUI();
  }

  function openToolsDrawer() {
    if (!toolsOverlay) return;
    syncToolsUI();
    renderStats();
    toolsOverlay.hidden = false;
  }

  btnMode.addEventListener("click", () => {
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
    clearModifiers();
    openToolsDrawer();
  });

  btnOn.addEventListener("click", () => {
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
    onKey({ act: "ac" });
  });

  angleToggle.addEventListener("click", cycleAngle);

  /* ---------- Display Settings & STAT Drawer ---------- */
  function renderSeriesModes() {
    if (!seriesModesRow) return;
    const sm = SERIES_MODES[currentModel.series] || SERIES_MODES.ms;
    if (!sm.modes.includes(activeCalcMode)) activeCalcMode = sm.modes[0];
    if (modeSectionLabel) modeSectionLabel.textContent = `${sm.label} (${currentModel.name})`;
    seriesModesRow.innerHTML = "";
    sm.modes.forEach((m, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tool-chip" + (activeCalcMode === m ? " active" : "");
      const prefix = currentModel.series === "cw" ? "" : (idx < 9 ? `${idx + 1}: ` : `${String.fromCharCode(56 + idx)}: `);
      b.textContent = prefix + m;
      b.addEventListener("click", () => {
        activeCalcMode = m;
        indMathEl.textContent = (m === "COMP" || m === "Calculate") ? currentModel.lcdBadge : m.toUpperCase().slice(0, 6);
        renderSeriesModes();
        syncStatVisibility();
        persist();
      });
      seriesModesRow.appendChild(b);
    });
    syncStatVisibility();
  }

  function syncStatVisibility() {
    if (!statInput) return;
    const statSection = statInput.closest(".tool-section");
    if (!statSection) return;
    const isStatMode = /sd|stat|reg/i.test(activeCalcMode);
    statSection.hidden = !isStatMode;
    if (isStatMode) renderStats();
  }

  function syncToolsUI() {
    renderSeriesModes();
    syncStatVisibility();
    document.querySelectorAll("[data-set-angle]").forEach((b) => {
      b.classList.toggle("active", b.dataset.setAngle === body.dataset.angle);
    });
    document.querySelectorAll("[data-set-fmt]").forEach((b) => {
      b.classList.toggle("active", b.dataset.setFmt === displayFormat);
    });
    if (fmtDigitsSel) fmtDigitsSel.value = String(fmtDigits);
  }

  function renderStats() {
    if (!statResults || !statInput) return;
    const nums = statInput.value
      .split(/[\s,;]+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (!nums.length) {
      statResults.innerHTML = "";
      return;
    }
    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const sum2 = nums.reduce((a, b) => a + b * b, 0);
    const mean = sum / n;
    const varP = nums.reduce((a, b) => a + (b - mean) * (b - mean), 0) / n;
    const varS = n > 1 ? nums.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (n - 1) : 0;
    const items = [
      ["n", n],
      ["∑x", sum],
      ["∑x²", sum2],
      ["x̄", mean],
      ["σn", Math.sqrt(varP)],
      ["σn−1", Math.sqrt(varS)],
    ];
    statResults.innerHTML = "";
    items.forEach(([k, v]) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "stat-card";
      card.innerHTML = `<div class="stat-card-k">${k}</div><div class="stat-card-v">${Core.format(v)}</div>`;
      card.addEventListener("click", () => {
        ans = v;
        lastResult = formatCasioResult(v);
        isError = false;
        justEvaluated = true;
        renderDisplay();
        if (toolsOverlay) toolsOverlay.hidden = true;
      });
      statResults.appendChild(card);
    });
  }

  if (indMathEl && toolsOverlay) {
    indMathEl.addEventListener("click", openToolsDrawer);
  }
  if (btnClrMem) {
    btnClrMem.addEventListener("click", () => {
      mem = 0;
      persist();
      syncIndicators();
      if (toolsOverlay) toolsOverlay.hidden = true;
    });
  }
  if (btnClrAll) {
    btnClrAll.addEventListener("click", () => {
      mem = 0;
      ans = 0;
      history = [];
      histIdx = -1;
      displayFormat = "norm";
      fmtDigits = 2;
      body.dataset.angle = "deg";
      persist();
      syncToolsUI();
      onKey({ act: "ac" });
      if (toolsOverlay) toolsOverlay.hidden = true;
    });
  }
  if (toolsCloseBtn && toolsOverlay) {
    toolsCloseBtn.addEventListener("click", () => { toolsOverlay.hidden = true; });
    toolsOverlay.addEventListener("click", (e) => {
      if (e.target === toolsOverlay) toolsOverlay.hidden = true;
    });
  }
  document.querySelectorAll("[data-set-angle]").forEach((b) => {
    b.addEventListener("click", () => {
      body.dataset.angle = b.dataset.setAngle;
      syncIndicators();
      syncToolsUI();
      persist();
    });
  });
  document.querySelectorAll("[data-set-fmt]").forEach((b) => {
    b.addEventListener("click", () => {
      displayFormat = b.dataset.setFmt;
      if (!isError) lastResult = formatCasioResult(ans);
      renderDisplay();
      syncToolsUI();
      persist();
    });
  });
  if (fmtDigitsSel) {
    fmtDigitsSel.addEventListener("change", () => {
      fmtDigits = Number(fmtDigitsSel.value) || 0;
      if (!isError) lastResult = formatCasioResult(ans);
      renderDisplay();
      persist();
    });
  }
  document.querySelectorAll("[data-ins-fn]").forEach((b) => {
    b.addEventListener("click", () => {
      if (toolsOverlay) toolsOverlay.hidden = true;
      insertText(b.dataset.insFn, false);
    });
  });
  if (btnDms) {
    btnDms.addEventListener("click", () => {
      if (toolsOverlay) toolsOverlay.hidden = true;
      if (!isError && Number.isFinite(ans)) {
        lastResult = toDmsString(ans);
        justEvaluated = true;
        renderDisplay();
      }
    });
  }
  if (statInput) {
    statInput.addEventListener("input", renderStats);
  }

  themeToggle.addEventListener("click", () => {
    body.dataset.theme = body.dataset.theme === "dark" ? "light" : "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", body.dataset.theme === "dark" ? currentModel.themeColor : "#cfd5dd");
    }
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
        displayFormat,
        fmtDigits,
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
    if (saved.displayFormat) displayFormat = saved.displayFormat;
    if (typeof saved.fmtDigits === "number") fmtDigits = saved.fmtDigits;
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
