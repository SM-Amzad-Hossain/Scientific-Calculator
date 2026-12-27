/* Additional safe-evaluator tests for model-specific tools. */
const assert = require("node:assert/strict");
const Core = require("../www/js/mathcore.js");

const close = (actual, expected, epsilon = 1e-8) => assert.ok(Math.abs(actual - expected) < epsilon, `${actual} != ${expected}`);

close(Core.compute("mean(1,2,3,4)"), 2.5);
close(Core.compute("sum(1,2,3,4)"), 10);
close(Core.compute("stdev(1,2,3)"), 1);
close(Core.compute("variance(1,2,3)"), 1);
close(Core.compute("median(4,1,3,2)"), 2.5);
close(Core.compute("ncr(5,2)"), 10);
close(Core.compute("npr(5,2)"), 20);
close(Core.compute("gcd(48,18)"), 6);
close(Core.compute("lcm(48,18)"), 144);
close(Core.compute("fact(5)"), 120);
close(Core.compute("percent(20)"), 0.2);
close(Core.compute("percentOf(20,100)"), 20);
close(Core.compute("logn(8,2)"), 3);
close(Core.compute("root(27,3)"), 3);
close(Core.compute("root(-8,3)"), -2);
assert.ok(Core.compute("rand()") >= 0 && Core.compute("rand()") < 1);
const randomInteger = Core.compute("randint(2,4)");
assert.ok(Number.isInteger(randomInteger) && randomInteger >= 2 && randomInteger <= 4);

close(Core.compute("simpleInterest(1000,0.05,2)"), 100);
close(Core.compute("compoundInterest(1000,0.05,2)"), 102.5);
close(Core.compute("compoundAmount(1000,0.05,2)"), 1102.5);
close(Core.compute("futureValue(2,0.05,100)"), 205);
close(Core.compute("presentValue(2,0.05,100)"), 185.94104308390035);
close(Core.compute("annuityPayment(1000,0.05,2)"), 537.8048780487801);
close(Core.compute("depreciation(1000,200,4)"), 200);
close(Core.compute("bondPrice(1000,0.05,2,0.04,2)"), 1019.0386434933715);

close(Core.compute("x^2+1", "rad", { variables: { x: 2 } }), 5);
close(Core.compute("sin(100)", "grad"), 1);
close(Core.compute("asin(1)", "grad"), 100);
assert.throws(() => Core.compute("sin(1)", "rad", { allowedFunctions: ["cos"] }), /not available/);
assert.throws(() => Core.compute("pi", "rad", { allowedConstants: ["e"] }), /not available/);
assert.throws(() => Core.compute("percentOf(1,0)"), /divide by zero/);
assert.throws(() => Core.compute("ncr(2,5)"), /Combination/);
assert.throws(() => Core.compute("mean()"), /at least one/);
assert.throws(() => Core.compute("compoundAmount(1000,0.05,2)", "rad", { allowedFunctions: ["core"] }), /not available/);

/* The original modulo meaning is intentionally retained for compatibility. */
close(Core.compute("7%3"), 1);
console.log("Extended math core: statistics, variables, angle units, financial functions, and profile gates passed");
