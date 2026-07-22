const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../calculator-engine.js");

const evaluate = (expression, options) => engine.evaluate(expression, options);
test("basic arithmetic and precedence", () => {
  assert.equal(evaluate("2 + 3"), 5); assert.equal(evaluate("9 - 4"), 5);
  assert.equal(evaluate("7 × 8"), 56); assert.equal(evaluate("12 ÷ 3"), 4);
  assert.equal(evaluate("2 + 3 × 4"), 14); assert.equal(evaluate("(2 + 3) × 4"), 20);
});
test("decimals are formatted without floating-point noise", () => {
  assert.equal(engine.formatResult(evaluate("0.1 + 0.2")), "0.3");
  assert.equal(evaluate("1.5 × 2"), 3); assert.equal(evaluate("-2.5 × 2"), -5);
  assert.throws(() => evaluate("1.2.3"), /Invalid/);
});
test("square is a real postfix power with a superscript display", () => {
  assert.equal(evaluate("5²"), 25); assert.equal(evaluate("2.5²"), 6.25);
  assert.equal(evaluate("(-4)²"), 16); assert.equal(evaluate("(2 + 3)²"), 25);
  assert.equal(engine.displayExpression("5^2"), "5²");
  assert.ok(!engine.displayExpression("5^2").includes("*"));
});
test("scientific functions support degree and radian modes", () => {
  assert.equal(evaluate("sqrt(144)"), 12); assert.equal(evaluate("2³"), 8); assert.equal(evaluate("2^5"), 32);
  assert.equal(evaluate("sin(30)", { angleMode: "DEG" }), 0.49999999999999994);
  assert.equal(engine.formatResult(evaluate("cos(60)", { angleMode: "DEG" })), "0.5");
  assert.equal(engine.formatResult(evaluate("tan(45)", { angleMode: "DEG" })), "1");
  assert.equal(evaluate("sin(pi/2)", { angleMode: "RAD" }), 1);
  assert.equal(evaluate("log(100)"), 2); assert.equal(evaluate("ln(e)"), 1); assert.equal(evaluate("log2(8)"), 3);
  assert.equal(evaluate("5!"), 120); assert.equal(evaluate("nPr(5,2)"), 20); assert.equal(evaluate("nCr(5,2)"), 10);
});
test("invalid and unsafe expressions are rejected clearly", () => {
  assert.throws(() => evaluate("1/0"), /Cannot divide by zero/);
  assert.throws(() => evaluate("(-1)!"), /non-negative integer/);
  assert.throws(() => evaluate("log(-1)"), /positive value/);
  assert.throws(() => evaluate("sqrt(-1)"), /real-number domain/);
  assert.throws(() => evaluate("(2+3"), /parentheses/);
  assert.throws(() => evaluate("2+*3"), /Invalid expression/);
  assert.throws(() => evaluate("globalThis.alert(1)"), /Unsupported identifier/);
});
test("Ans and precision cleanup work", () => {
  assert.equal(evaluate("Ans²", { ans: 7 }), 49);
  assert.equal(engine.formatResult(evaluate("sin(180)", { angleMode: "DEG" })), "0");
});
