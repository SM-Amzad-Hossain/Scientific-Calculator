/* ============================================================
   Calc Pro — math core (no DOM, unit-testable)
   Safe expression evaluator: recursive-descent parser. No eval().
   Exposed on window for the UI and for Node-based tests.
   ============================================================ */
(function (root) {
  "use strict";

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    const s = String(input)
      .replace(/\s+/g, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-");
    const isDigit = (c) => c >= "0" && c <= "9";
    const isAlpha = (c) => /[a-zA-Z]/.test(c) || c === "π";
    while (i < s.length) {
      const c = s[i];
      if (isDigit(c) || c === ".") {
        let num = "";
        let seenDot = false;
        let seenDigit = false;
        while (i < s.length && (isDigit(s[i]) || s[i] === ".")) {
          if (s[i] === ".") {
            if (seenDot) throw new Error("Invalid number");
            seenDot = true;
          } else {
            seenDigit = true;
          }
          num += s[i++];
        }
        if (!seenDigit) throw new Error("Invalid number");
        // Accept the exponent notation produced by format() for very large
        // or small results, so those results can be used in the next calculation.
        if (i < s.length && (s[i] === "e" || s[i] === "E")) {
          let j = i + 1;
          if (s[j] === "+" || s[j] === "-") j++;
          if (j < s.length && isDigit(s[j])) {
            num += s[i++];
            if (s[i] === "+" || s[i] === "-") num += s[i++];
            while (i < s.length && isDigit(s[i])) num += s[i++];
          }
        }
        tokens.push({ t: "num", v: Number(num) });
      } else if (isAlpha(c)) {
        let name = "";
        while (i < s.length && isAlpha(s[i])) name += s[i++];
        tokens.push({ t: "name", v: name });
      } else {
        tokens.push({ t: "op", v: c });
        i++;
      }
    }
    return tokens;
  }

  function parse(tokens) {
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    function exprP() {
      let node = termP();
      while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        const op = next().v;
        node = { t: "bin", op, l: node, r: termP() };
      }
      return node;
    }
    function termP() {
      let node = unaryP();
      while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/" || peek().v === "%")) {
        const op = next().v;
        node = { t: "bin", op, l: node, r: unaryP() };
      }
      return node;
    }
    function unaryP() {
      if (peek() && peek().t === "op" && (peek().v === "-" || peek().v === "+")) {
        const op = next().v;
        return { t: "un", op, x: unaryP() };
      }
      return powerP();
    }
    function powerP() {
      let node = postfixP();
      if (peek() && peek().t === "op" && peek().v === "^") {
        next();
        // The exponent may be unary (2^-3), and powers associate rightly.
        node = { t: "bin", op: "^", l: node, r: unaryP() };
      }
      return node;
    }
    function postfixP() {
      let node = primaryP();
      while (peek() && peek().t === "op" && peek().v === "!") {
        next();
        node = { t: "post", op: "!", x: node };
      }
      return node;
    }
    function primaryP() {
      const tk = peek();
      if (!tk) throw new Error("Unexpected end of expression");
      if (tk.t === "num") { next(); return { t: "num", v: tk.v }; }
      if (tk.t === "op" && tk.v === "(") {
        next();
        const inner = exprP();
        if (peek() && peek().t === "op" && peek().v === ")") next();
        else throw new Error("Missing closing parenthesis");
        return inner;
      }
      if (tk.t === "name") {
        next();
        const name = tk.v.toLowerCase();
        if (peek() && peek().t === "op" && peek().v === "(") {
          next();
          const args = [];
          if (!(peek() && peek().t === "op" && peek().v === ")")) {
            args.push(exprP());
            while (peek() && peek().t === "op" && peek().v === ",") { next(); args.push(exprP()); }
          }
          if (peek() && peek().t === "op" && peek().v === ")") next();
          else throw new Error("Missing closing parenthesis");
          return { t: "call", name, args };
        }
        return { t: "const", name };
      }
      throw new Error("Unexpected '" + tk.v + "'");
    }

    const ast = exprP();
    if (pos < tokens.length) throw new Error("Unexpected '" + tokens[pos].v + "'");
    return ast;
  }

  function fact(n) {
    if (n < 0 || !Number.isInteger(n)) throw new Error("Factorial needs a non-negative integer");
    if (n > 170) throw new Error("Factorial value too large");
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function evaluate(node, angle) {
    switch (node.t) {
      case "num": return node.v;
      case "bin": {
        const l = evaluate(node.l, angle), r = evaluate(node.r, angle);
        switch (node.op) {
          case "+": return l + r;
          case "-": return l - r;
          case "*": return l * r;
          case "/": if (r === 0) throw new Error("Cannot divide by zero"); return l / r;
          case "%": if (r === 0) throw new Error("Modulo by zero"); return l % r;
          case "^": return Math.pow(l, r);
        }
        break;
      }
      case "un": {
        const v = evaluate(node.x, angle);
        return node.op === "-" ? -v : v;
      }
      case "post": {
        const v = evaluate(node.x, angle);
        if (node.op === "!") return fact(v);
        break;
      }
      case "const":
        if (node.name === "pi" || node.name === "π") return Math.PI;
        if (node.name === "e") return Math.E;
        throw new Error("Unknown constant '" + node.name + "'");
      case "call": {
        const fn = node.name;
        const arities = {
          sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
          sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1,
          log: 1, ln: 1, sqrt: 1, cbrt: 1, exp: 1, abs: 1,
          floor: 1, ceil: 1, round: 1, rnd: 1,
          pow: 2, atan2: 2, mod: 2, max: 2, min: 2, ncr: 2, npr: 2,
          pol: 2, rec: 2, ran: 0,
        };
        if (!Object.prototype.hasOwnProperty.call(arities, fn)) {
          throw new Error("Unknown function '" + fn + "'");
        }
        if (node.args.length !== arities[fn]) {
          throw new Error(fn + "() expects " + arities[fn] + " argument" + (arities[fn] === 1 ? "" : "s"));
        }
        const a = node.args.map((x) => evaluate(x, angle));
        const toRad = (x) =>
          angle === "deg" ? (x * Math.PI) / 180 :
          angle === "grad" ? (x * Math.PI) / 200 : x;
        const toDeg = (x) =>
          angle === "deg" ? (x * 180) / Math.PI :
          angle === "grad" ? (x * 200) / Math.PI : x;
        switch (fn) {
          case "sin": return Math.sin(toRad(a[0]));
          case "cos": return Math.cos(toRad(a[0]));
          case "tan": return Math.tan(toRad(a[0]));
          case "asin": return toDeg(Math.asin(a[0]));
          case "acos": return toDeg(Math.acos(a[0]));
          case "atan": return toDeg(Math.atan(a[0]));
          case "sinh": return Math.sinh(a[0]);
          case "cosh": return Math.cosh(a[0]);
          case "tanh": return Math.tanh(a[0]);
          case "asinh": return Math.asinh(a[0]);
          case "acosh": return Math.acosh(a[0]);
          case "atanh": return Math.atanh(a[0]);
          case "log": return Math.log10(a[0]);
          case "ln": return Math.log(a[0]);
          case "sqrt": return Math.sqrt(a[0]);
          case "cbrt": return Math.cbrt(a[0]);
          case "exp": return Math.exp(a[0]);
          case "abs": return Math.abs(a[0]);
          case "floor": return Math.floor(a[0]);
          case "ceil": return Math.ceil(a[0]);
          case "round": return Math.round(a[0]);
          case "rnd": return Math.round(a[0]);
          case "pow": return Math.pow(a[0], a[1]);
          case "atan2": return toDeg(Math.atan2(a[0], a[1]));
          case "mod": return a[0] % a[1];
          case "max": return Math.max(a[0], a[1]);
          case "min": return Math.min(a[0], a[1]);
          case "pol": return Math.hypot(a[0], a[1]);
          case "rec": return a[0] * Math.cos(toRad(a[1]));
          case "ran": return Math.random();
          case "ncr": {
            const n = a[0], r = a[1];
            if (r < 0 || r > n || !Number.isInteger(n) || !Number.isInteger(r)) throw new Error("Invalid nCr arguments");
            return fact(n) / (fact(r) * fact(n - r));
          }
          case "npr": {
            const n = a[0], r = a[1];
            if (r < 0 || r > n || !Number.isInteger(n) || !Number.isInteger(r)) throw new Error("Invalid nPr arguments");
            return fact(n) / fact(n - r);
          }
          default: throw new Error("Unknown function '" + fn + "'");
        }
      }
    }
    throw new Error("Invalid expression");
  }

  function compute(str, angle) {
    if (!str || !str.trim()) return null;
    const ast = parse(tokenize(str));
    const val = evaluate(ast, angle || "rad");
    if (!Number.isFinite(val)) throw new Error("Result is not a finite number");
    return val;
  }

  function format(n) {
    if (n === null || n === undefined) return "";
    if (Number.isInteger(n)) return String(n);
    let s = n.toPrecision(12);
    s = parseFloat(s).toString();
    return s;
  }

  const api = { tokenize, parse, evaluate, compute, format, fact };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CalcCore = api;
})(typeof window !== "undefined" ? window : globalThis);
