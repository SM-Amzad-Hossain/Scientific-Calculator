/* Node test for CalcCore — run with: node test/mathcore.test.js */
const Core = require("../www/js/mathcore.js");

let pass = 0, fail = 0;
function approx(a, b, eps = 1e-9) { return Math.abs(a - b) < eps; }
function check(name, expr, expected, angle = "rad") {
  try {
    const got = Core.compute(expr, angle);
    const ok = typeof expected === "function" ? expected(got) : approx(got, expected);
    if (ok) { pass++; console.log("  ok  " + name + "  => " + got); }
    else { fail++; console.log("FAIL  " + name + "  got " + got + " expected " + expected); }
  } catch (e) {
    fail++;
    console.log("ERR   " + name + "  threw: " + e.message);
  }
}

console.log("Basic arithmetic");
check("2+3*4", "2+3*4", 14);
check("(2+3)*4", "(2+3)*4", 20);
check("10/4", "10/4", 2.5);
check("7%3", "7%3", 1);
check("-5+3", "-5+3", -2);
check("2^10", "2^10", 1024);
check("2^3^2", "2^3^2", 512);          // right associative
check("-(2^2)", "-(2^2)", -4);
check("2^-3", "2^-3", 0.125);
check("unary minus precedence", "-2^2", -4);
check("negative exponent precedence", "2^-3^2", 1 / 512);
check("unicode operators", "2×3÷4", 1.5);
check("exponent notation", "1e3+2", 1002);
check("formatted result can be reused", "1e+21", 1e21);
check("1/2+1/2", "1/2+1/2", 1);

console.log("Constants & functions (rad)");
check("pi", "pi", Math.PI);
check("pi symbol", "π", Math.PI);
check("e", "e", Math.E);
check("sqrt(16)", "sqrt(16)", 4);
check("cbrt(27)", "cbrt(27)", 3);
check("ln(e)", "ln(e)", 1);
check("log(1000)", "log(1000)", 3);
check("sin(pi/2)", "sin(pi/2)", 1);
check("cos(0)", "cos(0)", 1);
check("abs(-7)", "abs(-7)", 7);
check("exp(0)", "exp(0)", 1);

console.log("Factorial & powers");
check("5!", "5!", 120);
check("0!", "0!", 1);
check("3^2", "3^2", 9);
check("two argument function", "pow(2, 10)", 1024);
check("multi argument function", "max(4, 9)", 9);
check("nCr(5, 2)", "ncr(5, 2)", 10);
check("nPr(5, 2)", "npr(5, 2)", 20);

console.log("Degrees mode");
check("sin(30)", "sin(30)", 0.5, "deg");
check("cos(60)", "cos(60)", 0.5, "deg");
check("tan(45)", "tan(45)", 1, "deg");
check("asin(1)", "asin(1)", 90, "deg");

console.log("Gradians & FX-82MS-2-PK functions");
check("sin(100) grad", "sin(100)", 1, "grad");
check("asin(1) grad", "asin(1)", 100, "grad");
check("asinh(0)", "asinh(0)", 0);
check("acosh(1)", "acosh(1)", 0);
check("atanh(0)", "atanh(0)", 0);
check("pol(3, 4)", "pol(3, 4)", 5);
check("rec(10, 60) deg", "rec(10, 60)", 5, "deg");
check("rnd(3.7)", "rnd(3.7)", 4);

console.log("Nested / complex");
check("sqrt((3+1)^2)", "sqrt((3+1)^2)", 4);
check("2*(3+4)-5", "2*(3+4)-5", 9);
check("sin(pi/6)+cos(pi/3)", "sin(pi/6)+cos(pi/3)", 1);

console.log("Error handling");
function expectErr(name, expr) {
  try {
    Core.compute(expr, "rad");
    fail++; console.log("FAIL  " + name + " (should have thrown)");
  } catch (e) { pass++; console.log("  ok  " + name + " threw: " + e.message); }
}
expectErr("divide by zero", "1/0");
expectErr("unbalanced paren", "(1+2");
expectErr("bad function", "foo(2)");
expectErr("factorial of non-integer", "1.5!");
expectErr("malformed number", "1..2");
expectErr("wrong function arity", "pow(2)");
// empty input returns null (UI treats as no-op), not an error
try {
  const v = Core.compute("", "rad");
  if (v === null) { pass++; console.log("  ok  empty returns null"); }
  else { fail++; console.log("FAIL  empty returned " + v); }
} catch (e) { fail++; console.log("FAIL  empty threw: " + e.message); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
