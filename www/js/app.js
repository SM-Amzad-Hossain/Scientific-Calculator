/* ============================================================
   Calc Pro — UI / input controller
   Uses CalcCore (mathcore.js) for all evaluation.
   ============================================================ */
(function () {
  "use strict";

  const Core = window.CalcCore;

  /* ---------- DOM ---------- */
  const body = document.body;
  const keypad = document.getElementById("keypad");
  const exprEl = document.getElementById("expr");
  const resultEl = document.getElementById("result");
  const statusEl = document.getElementById("status");
  const modeToggle = document.getElementById("modeToggle");
  const themeToggle = document.getElementById("themeToggle");
  const angleToggle = document.getElementById("angleToggle");

  /* ---------- State ---------- */
  let expr = "";
  let justEvaluated = false;
  let openParens = 0;

  /* ============================================================
     KEY DEFINITIONS
     ============================================================ */
  const SCI_ROWS = [
    [
      { l: "sin", v: "sin(", c: "fn sci", a: "fn" },
      { l: "cos", v: "cos(", c: "fn sci", a: "fn" },
      { l: "tan", v: "tan(", c: "fn sci", a: "fn" },
      { l: "ln", v: "ln(", c: "fn sci", a: "fn" },
      { l: "log", v: "log(", c: "fn sci", a: "fn" },
    ],
    [
      { l: "π", v: "π", c: "fn sci", a: "const" },
      { l: "e", v: "e", c: "fn sci", a: "const" },
      { l: "√", v: "sqrt(", c: "fn sci", a: "fn" },
      { l: "x²", v: "^(2)", c: "fn sci", a: "op" },
      { l: "xʸ", v: "^", c: "fn sci", a: "op" },
    ],
    [
      { l: "(", v: "(", c: "fn sci", a: "paren" },
      { l: ")", v: ")", c: "fn sci", a: "paren" },
      { l: "x!", v: "!", c: "fn sci", a: "op" },
      { l: "1/x", v: "1/(", c: "fn sci", a: "fn" },
      { l: "%", v: "%", c: "op sci", a: "op" },
    ],
  ];

  const DIGIT_ROWS = [
    [
      { l: "7", v: "7", c: "num", a: "num" },
      { l: "8", v: "8", c: "num", a: "num" },
      { l: "9", v: "9", c: "num", a: "num" },
      { l: "÷", v: "/", c: "op", a: "op" },
      { l: "C", v: "", c: "danger", a: "clear" },
    ],
    [
      { l: "4", v: "4", c: "num", a: "num" },
      { l: "5", v: "5", c: "num", a: "num" },
      { l: "6", v: "6", c: "num", a: "num" },
      { l: "×", v: "*", c: "op", a: "op" },
      { l: "⌫", v: "", c: "", a: "back" },
    ],
    [
      { l: "1", v: "1", c: "num", a: "num" },
      { l: "2", v: "2", c: "num", a: "num" },
      { l: "3", v: "3", c: "num", a: "num" },
      { l: "−", v: "-", c: "op", a: "op" },
      { l: "+/−", v: "", c: "", a: "neg" },
    ],
    [
      { l: "0", v: "0", c: "num wide", a: "num" },
      { l: ".", v: ".", c: "num", a: "num" },
      { l: "+", v: "+", c: "op", a: "op" },
      { l: "=", v: "", c: "eq", a: "eq" },
    ],
  ];

  // Basic mode has its own four-column layout; scientific mode keeps the
  // wider digit rows so its function keys line up in five columns.
  const BASIC_ROWS = [
    [
      { l: "C", v: "", c: "danger", a: "clear" },
      { l: "⌫", v: "", c: "", a: "back" },
      { l: "%", v: "%", c: "op", a: "op" },
      { l: "÷", v: "/", c: "op", a: "op" },
    ],
    [
      { l: "7", v: "7", c: "num", a: "num" },
      { l: "8", v: "8", c: "num", a: "num" },
      { l: "9", v: "9", c: "num", a: "num" },
      { l: "×", v: "*", c: "op", a: "op" },
    ],
    [
      { l: "4", v: "4", c: "num", a: "num" },
      { l: "5", v: "5", c: "num", a: "num" },
      { l: "6", v: "6", c: "num", a: "num" },
      { l: "−", v: "-", c: "op", a: "op" },
    ],
    [
      { l: "1", v: "1", c: "num", a: "num" },
      { l: "2", v: "2", c: "num", a: "num" },
      { l: "3", v: "3", c: "num", a: "num" },
      { l: "+", v: "+", c: "op", a: "op" },
    ],
    [
      { l: "+/−", v: "", c: "", a: "neg" },
      { l: "0", v: "0", c: "num", a: "num" },
      { l: ".", v: ".", c: "num", a: "num" },
      { l: "=", v: "", c: "eq", a: "eq" },
    ],
  ];

  function render() {
    keypad.innerHTML = "";
    const rows = body.dataset.mode === "scientific" ? SCI_ROWS.concat(DIGIT_ROWS) : BASIC_ROWS;
    rows.forEach((row) => {
      row.forEach((k) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "key " + (k.c || "");
        btn.dataset.act = k.a;
        btn.dataset.val = k.v;
        btn.innerHTML = k.l;
        btn.addEventListener("click", () => handleKey(k));
        keypad.appendChild(btn);
      });
    });
  }

  /* ============================================================
     INPUT HANDLING
     ============================================================ */
  function setExpr(str) {
    expr = str;
    const opens = (expr.match(/\(/g) || []).length;
    const closes = (expr.match(/\)/g) || []).length;
    openParens = Math.max(0, opens - closes);
    exprEl.textContent = expr === "" ? "0" : expr;
    liveResult();
  }

  function liveResult() {
    statusEl.textContent = "";
    if (justEvaluated || expr === "") { resultEl.textContent = ""; return; }
    try {
      const val = Core.compute(expr, body.dataset.angle);
      resultEl.textContent = Core.format(val);
    } catch (e) {
      resultEl.textContent = "";
    }
  }

  function handleKey(k) {
    const act = k.a;

    if (act === "clear") { setExpr(""); justEvaluated = false; statusEl.textContent = ""; return; }
    if (act === "eq") { evaluateNow(); return; }

    // after a result, decide whether to start fresh or continue
    if (justEvaluated && (act === "num" || act === "op" || act === "fn" || act === "const")) {
      if (act === "num" || act === "fn" || act === "const") { setExpr(""); }
      else if (act === "op") { setExpr(Core.format(Core.compute(expr, body.dataset.angle))); }
    }

    switch (act) {
      case "num": setExpr(expr + k.v); break;
      case "op":
        if (expr && "+-*/%^".includes(expr.slice(-1)) && k.v !== "-") {
          setExpr(expr.slice(0, -1) + k.v);
        } else {
          setExpr(expr + k.v);
        }
        break;
      case "fn": setExpr(expr + k.v); break;
      case "const": setExpr(expr + k.v); break;
      case "paren":
        if (k.v === "(") openParens++;
        else if (k.v === ")" && openParens > 0) openParens--;
        setExpr(expr + k.v);
        break;
      case "back":
        if (justEvaluated) { setExpr(""); justEvaluated = false; break; }
        setExpr(expr.slice(0, -1));
        break;
      case "neg": {
        const m = expr.match(/(-?\d*\.?\d+)$/);
        if (m) {
          const num = m[0];
          const start = expr.slice(0, expr.length - num.length);
          const negated = num.startsWith("-") ? num.slice(1) : "-" + num;
          setExpr(start + negated);
        }
        break;
      }
    }
    justEvaluated = false;
  }

  function evaluateNow() {
    try {
      if (openParens > 0) expr += ")".repeat(openParens);
      const val = Core.compute(expr, body.dataset.angle);
      statusEl.textContent = "";
      resultEl.textContent = Core.format(val);
      exprEl.textContent = expr;
      expr = Core.format(val);
      justEvaluated = true;
      openParens = 0;
    } catch (e) {
      statusEl.textContent = e.message || "Error";
      resultEl.textContent = "";
    }
  }

  /* ============================================================
     KEYBOARD SUPPORT
     ============================================================ */
  document.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k >= "0" && k <= "9" || k === ".") { handleKey({ a: "num", v: k }); e.preventDefault(); }
    else if (k === "+" || k === "-" || k === "*" || k === "/" || k === "%" || k === "^") {
      handleKey({ a: "op", v: k }); e.preventDefault();
    }
    else if (k === "(" || k === ")") { handleKey({ a: "paren", v: k }); e.preventDefault(); }
    else if (k === "Enter" || k === "=") { handleKey({ a: "eq" }); e.preventDefault(); }
    else if (k === "Backspace") { handleKey({ a: "back" }); e.preventDefault(); }
    else if (k === "Escape" || k.toLowerCase() === "c") { handleKey({ a: "clear" }); e.preventDefault(); }
  });

  /* ============================================================
     TOP BAR CONTROLS
     ============================================================ */
  function syncPill() {
    document.querySelectorAll(".pill-opt").forEach((o) =>
      o.classList.toggle("active", o.dataset.modeLabel === body.dataset.mode)
    );
  }

  modeToggle.addEventListener("click", () => {
    body.dataset.mode = body.dataset.mode === "scientific" ? "basic" : "scientific";
    syncPill();
    render();
    persist();
  });

  themeToggle.addEventListener("click", () => {
    body.dataset.theme = body.dataset.theme === "dark" ? "light" : "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", body.dataset.theme === "dark" ? "#0f1020" : "#eef1fb");
    persist();
  });

  angleToggle.addEventListener("click", () => {
    body.dataset.angle = body.dataset.angle === "rad" ? "deg" : "rad";
    angleToggle.textContent = body.dataset.angle.toUpperCase();
    liveResult();
    persist();
  });

  /* ============================================================
     PERSISTENCE
     ============================================================ */
  function persist() {
    try {
      localStorage.setItem("calcpro", JSON.stringify({
        theme: body.dataset.theme, mode: body.dataset.mode, angle: body.dataset.angle,
      }));
    } catch (_) {}
  }
  try {
    const saved = JSON.parse(localStorage.getItem("calcpro") || "{}");
    if (saved.theme) body.dataset.theme = saved.theme;
    if (saved.mode) body.dataset.mode = saved.mode;
    if (saved.angle) body.dataset.angle = saved.angle;
  } catch (_) {}

  /* ============================================================
     BOOT
     ============================================================ */
  angleToggle.textContent = body.dataset.angle.toUpperCase();
  syncPill();
  render();
  setExpr("");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  window.__calc = Core;
})();
