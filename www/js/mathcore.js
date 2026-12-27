/* ============================================================
   Calc Pro — safe, DOM-free math core
   ------------------------------------------------------------
   A recursive-descent parser evaluates expressions without eval().
   The optional third argument to compute() lets a Casio model profile
   restrict functions and provide variables (for graphs, solvers, and
   program sandboxes).  Existing two-argument calls keep their original
   behaviour, including '%' as the modulo operator.
   ============================================================ */
(function (root) {
  "use strict";

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const FUNCTION_ALIASES = {
    percentof: "percentOf", simpleinterest: "simpleInterest", compoundinterest: "compoundInterest",
    compoundamount: "compoundAmount", futurevalue: "futureValue", presentvalue: "presentValue",
    annuitypayment: "annuityPayment", bondprice: "bondPrice",
    ran: "rand", rnd: "round", pol: "pol", rec: "rec",
  };

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    const s = String(input)
      .replace(/\s+/g, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/–/g, "-");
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
        // Accept exponent notation produced by format() for very large or
        // small results, so those results can be used in the next calculation.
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
        node = { t: "bin", op: op, l: node, r: termP() };
      }
      return node;
    }

    function termP() {
      let node = unaryP();
      while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/" || peek().v === "%")) {
        const op = next().v;
        node = { t: "bin", op: op, l: node, r: unaryP() };
      }
      return node;
    }

    function unaryP() {
      if (peek() && peek().t === "op" && (peek().v === "-" || peek().v === "+")) {
        const op = next().v;
        return { t: "un", op: op, x: unaryP() };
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
          // Zero-argument functions such as rand() are valid.  Other
          // functions are checked for their arity during evaluation.
          if (!(peek() && peek().t === "op" && peek().v === ")")) {
            args.push(exprP());
            while (peek() && peek().t === "op" && peek().v === ",") {
              next();
              args.push(exprP());
            }
          }
          if (peek() && peek().t === "op" && peek().v === ")") next();
          else throw new Error("Missing closing parenthesis");
          return { t: "call", name: name, args: args };
        }
        return { t: "const", name: name };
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

  function integer(n, label) {
    if (!Number.isInteger(n)) throw new Error((label || "Value") + " needs an integer");
    return n;
  }

  function gcd(a, b) {
    a = Math.abs(integer(a, "GCD")); b = Math.abs(integer(b, "GCD"));
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  }

  function ncr(n, r) {
    n = integer(n, "n"); r = integer(r, "r");
    if (n < 0 || r < 0 || r > n) throw new Error("Combination needs 0 ≤ r ≤ n");
    r = Math.min(r, n - r);
    let result = 1;
    for (let i = 1; i <= r; i++) result = result * (n - r + i) / i;
    return result;
  }

  function npr(n, r) {
    n = integer(n, "n"); r = integer(r, "r");
    if (n < 0 || r < 0 || r > n) throw new Error("Permutation needs 0 ≤ r ≤ n");
    let result = 1;
    for (let i = 0; i < r; i++) result *= n - i;
    return result;
  }

  function mean(values) {
    if (!values.length) throw new Error("Mean needs at least one value");
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  function variance(values) {
    if (values.length < 2) throw new Error("Variance needs at least two values");
    const avg = mean(values);
    return values.reduce((sum, value) => sum + Math.pow(value - avg, 2), 0) / (values.length - 1);
  }

  function median(values) {
    if (!values.length) throw new Error("Median needs at least one value");
    const sorted = values.slice().sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function toRad(value, angle) {
    if (angle === "deg") return value * Math.PI / 180;
    if (angle === "grad") return value * Math.PI / 200;
    return value;
  }

  function toAngle(value, angle) {
    if (angle === "deg") return value * 180 / Math.PI;
    if (angle === "grad") return value * 200 / Math.PI;
    return value;
  }

  function evaluate(node, angle, options) {
    options = options || {};
    angle = angle || "rad";
    switch (node.t) {
      case "num": return node.v;
      case "bin": {
        const l = evaluate(node.l, angle, options), r = evaluate(node.r, angle, options);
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
        const v = evaluate(node.x, angle, options);
        return node.op === "-" ? -v : v;
      }
      case "post": {
        const v = evaluate(node.x, angle, options);
        if (node.op === "!") return fact(v);
        break;
      }
      case "const": {
        const name = node.name.toLowerCase();
        if (options.variables && hasOwn(options.variables, name)) {
          const value = Number(options.variables[name]);
          if (!Number.isFinite(value)) throw new Error("Variable '" + name + "' is not numeric");
          return value;
        }
        if (options.allowedConstants) {
          const allowed = options.allowedConstants.map((item) => String(item).toLowerCase());
          if (allowed.indexOf(name) === -1) throw new Error("Constant '" + name + "' is not available on this model");
        }
        if (name === "pi" || name === "π") return Math.PI;
        if (name === "e") return Math.E;
        throw new Error("Unknown constant '" + name + "'");
      }
      case "call": {
        const requestedName = node.name.toLowerCase();
        const fn = FUNCTION_ALIASES[requestedName] || requestedName;
        if (options.allowedFunctions && !options.allowedFunctions.some((allowed) => String(allowed).toLowerCase() === requestedName)) {
          throw new Error("Function '" + requestedName + "' is not available on this model");
        }
        const arities = {
          sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
          sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1,
          log: 1, ln: 1, sqrt: 1, cbrt: 1, exp: 1, abs: 1,
          floor: 1, ceil: 1, round: 1, rnd: 1,
          reciprocal: 1, percent: 1, fact: 1, rand: 0,
          pow: 2, atan2: 2, mod: 2, logn: 2, root: 2,
          pol: 2, rec: 2,
          ncr: 2, npr: 2, gcd: 2, lcm: 2, randint: 2, percentOf: 2,
          simpleInterest: 3, compoundInterest: 3, compoundAmount: 3,
          futureValue: 3, presentValue: 3, annuityPayment: 3,
          depreciation: 3, bondPrice: 5,
        };
        const variadic = { mean: true, sum: true, stdev: true, variance: true, median: true, max: true, min: true };
        if (!hasOwn(arities, fn) && !hasOwn(variadic, fn)) throw new Error("Unknown function '" + fn + "'");
        if (hasOwn(arities, fn) && node.args.length !== arities[fn]) {
          throw new Error(fn + "() expects " + arities[fn] + " argument" + (arities[fn] === 1 ? "" : "s"));
        }
        if (hasOwn(variadic, fn) && node.args.length < 1) throw new Error(fn + "() needs at least one argument");
        if ((fn === "stdev" || fn === "variance") && node.args.length < 2) throw new Error(fn + "() needs at least two arguments");
        const a = node.args.map((x) => evaluate(x, angle, options));
        switch (fn) {
          case "sin": return Math.sin(toRad(a[0], angle));
          case "cos": return Math.cos(toRad(a[0], angle));
          case "tan": return Math.tan(toRad(a[0], angle));
          case "asin": return toAngle(Math.asin(a[0]), angle);
          case "acos": return toAngle(Math.acos(a[0]), angle);
          case "atan": return toAngle(Math.atan(a[0]), angle);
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
          case "reciprocal": if (a[0] === 0) throw new Error("Cannot divide by zero"); return 1 / a[0];
          case "percent": return a[0] / 100;
          case "fact": return fact(a[0]);
          case "rand": return Math.random();
          case "pow": return Math.pow(a[0], a[1]);
          case "atan2": return toAngle(Math.atan2(a[0], a[1]), angle);
          case "mod": if (a[1] === 0) throw new Error("Modulo by zero"); return a[0] % a[1];
          case "pol": return Math.hypot(a[0], a[1]);
          case "rec": return a[0] * Math.cos(toRad(a[1], angle));
          case "logn":
            if (a[0] <= 0 || a[1] <= 0 || a[1] === 1) throw new Error("Invalid logarithm base");
            return Math.log(a[0]) / Math.log(a[1]);
          case "root": {
            if (a[1] === 0) throw new Error("Root degree cannot be zero");
            if (a[0] < 0 && a[1] % 2 !== 0) return -Math.pow(-a[0], 1 / a[1]);
            return Math.pow(a[0], 1 / a[1]);
          }
          case "ncr": return ncr(a[0], a[1]);
          case "npr": return npr(a[0], a[1]);
          case "gcd": return gcd(a[0], a[1]);
          case "lcm": {
            const divisor = gcd(a[0], a[1]);
            if (divisor === 0) return 0;
            return Math.abs(a[0] / divisor * a[1]);
          }
          case "randint": {
            const low = integer(a[0], "Minimum"), high = integer(a[1], "Maximum");
            if (low > high) throw new Error("Minimum cannot exceed maximum");
            return Math.floor(Math.random() * (high - low + 1)) + low;
          }
          case "percentOf": if (a[1] === 0) throw new Error("Cannot divide by zero"); return a[0] / a[1] * 100;
          case "mean": return mean(a);
          case "sum": return a.reduce((sum, value) => sum + value, 0);
          case "stdev": return Math.sqrt(variance(a));
          case "variance": return variance(a);
          case "median": return median(a);
          case "max": return Math.max.apply(Math, a);
          case "min": return Math.min.apply(Math, a);
          case "simpleInterest": return a[0] * a[1] * a[2];
          case "compoundInterest": return a[0] * (Math.pow(1 + a[1], a[2]) - 1);
          case "compoundAmount": return a[0] * Math.pow(1 + a[1], a[2]);
          case "futureValue":
            if (a[1] === 0) return a[2] * a[0];
            return a[2] * (Math.pow(1 + a[1], a[0]) - 1) / a[1];
          case "presentValue":
            if (a[1] === 0) return a[2] * a[0];
            return a[2] * (1 - Math.pow(1 + a[1], -a[0])) / a[1];
          case "annuityPayment": {
            if (a[1] === 0) return a[0] / a[2];
            return a[0] * a[1] / (1 - Math.pow(1 + a[1], -a[2]));
          }
          case "depreciation": if (a[2] <= 0) throw new Error("Life must be positive"); return (a[0] - a[1]) / a[2];
          case "bondPrice": {
            const face = a[0], coupon = a[1], years = a[2], discount = a[3], frequency = a[4];
            if (face <= 0 || years < 0 || frequency <= 0) throw new Error("Invalid bond inputs");
            const periods = years * frequency;
            const couponPayment = face * coupon / frequency;
            const periodicDiscount = discount / frequency;
            let price = 0;
            for (let period = 1; period <= periods; period++) price += couponPayment / Math.pow(1 + periodicDiscount, period);
            return price + face / Math.pow(1 + periodicDiscount, periods);
          }
          default: throw new Error("Unknown function '" + fn + "'");
        }
      }
    }
    throw new Error("Invalid expression");
  }

  function compute(str, angle, options) {
    if (!str || !String(str).trim()) return null;
    const ast = parse(tokenize(str));
    const val = evaluate(ast, angle || "rad", options || {});
    if (typeof val !== "number" || !Number.isFinite(val)) throw new Error("Result is not a finite number");
    return val;
  }

  function format(n, precision) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return "";
    const value = Number(n);
    if (Object.is(value, -0)) return "0";
    if (Number.isInteger(value)) return String(value);
    const digits = Math.max(1, Math.min(15, Number(precision) || 12));
    let s = value.toPrecision(digits);
    s = parseFloat(s).toString();
    return s;
  }

  const api = { tokenize, parse, evaluate, compute, format, fact };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CalcCore = api;
})(typeof window !== "undefined" ? window : globalThis);
