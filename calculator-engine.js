(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MotoCalcEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  class CalculatorError extends Error {
    constructor(message, code = "INVALID_EXPRESSION") {
      super(message);
      this.name = "CalculatorError";
      this.code = code;
    }
  }

  const FUNCTIONS = new Set([
    "sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh",
    "sqrt", "cbrt", "log", "log2", "ln", "abs", "floor", "ceil", "round",
    "ncr", "npr", "root"
  ]);
  const CONSTANTS = new Set(["pi", "e", "ans"]);

  function normalizeExpression(value) {
    return String(value)
      .replace(/\u00d7/g, "*")
      .replace(/\u00f7/g, "/")
      .replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/\u03c0/g, "pi")
      .replace(/\u221a/g, "sqrt")
      .replace(/\u221b/g, "cbrt")
      .replace(/\u00b2/g, "^2")
      .replace(/\u00b3/g, "^3")
      .trim();
  }

  function tokenize(source) {
    const input = normalizeExpression(source);
    if (!input) throw new CalculatorError("Enter an expression", "EMPTY");
    if (input.length > 500) throw new CalculatorError("Expression is too long", "TOO_LONG");
    const tokens = [];
    let index = 0;
    while (index < input.length) {
      const char = input[index];
      if (/\s/.test(char)) { index += 1; continue; }
      if (/\d|\./.test(char)) {
        const match = input.slice(index).match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
        if (!match) throw new CalculatorError("Invalid number", "INVALID_NUMBER");
        if ((match[0].match(/\./g) || []).length > 1) throw new CalculatorError("A number can only contain one decimal point", "INVALID_NUMBER");
        const number = Number(match[0]);
        if (!Number.isFinite(number)) throw new CalculatorError("Number is too large", "OVERFLOW");
        tokens.push({ type: "number", value: number, raw: match[0] });
        index += match[0].length;
        continue;
      }
      if (/[a-z]/i.test(char)) {
        const match = input.slice(index).match(/^[a-z][a-z0-9]*/i)[0].toLowerCase();
        if (!FUNCTIONS.has(match) && !CONSTANTS.has(match)) {
          throw new CalculatorError(`Unsupported identifier: ${match}`, "UNSUPPORTED_IDENTIFIER");
        }
        tokens.push({ type: FUNCTIONS.has(match) ? "function" : "constant", value: match });
        index += match.length;
        continue;
      }
      if ("+-*/^!%(),".includes(char)) {
        tokens.push({ type: "symbol", value: char });
        index += 1;
        continue;
      }
      throw new CalculatorError(`Unsupported character: ${char}`, "UNSUPPORTED_CHARACTER");
    }
    return addImplicitMultiplication(tokens);
  }

  function addImplicitMultiplication(tokens) {
    const output = [];
    const canEnd = token => token && (token.type === "number" || token.type === "constant" || (token.type === "symbol" && [")", "!", "%"].includes(token.value)));
    const canStart = token => token && (token.type === "number" || token.type === "constant" || token.type === "function" || (token.type === "symbol" && token.value === "("));
    tokens.forEach(token => {
      const previous = output[output.length - 1];
      if (previous?.type === "number" && token.type === "number") {
        throw new CalculatorError("Invalid number", "INVALID_NUMBER");
      }
      if (canEnd(previous) && canStart(token)) output.push({ type: "symbol", value: "*" });
      output.push(token);
    });
    return output;
  }

  function factorial(value) {
    if (!Number.isInteger(value) || value < 0) throw new CalculatorError("Factorial requires a non-negative integer", "DOMAIN");
    if (value > 170) throw new CalculatorError("Result is too large", "OVERFLOW");
    let result = 1;
    for (let n = 2; n <= value; n += 1) result *= n;
    return result;
  }

  function nPr(n, r) {
    if (![n, r].every(Number.isInteger) || n < 0 || r < 0 || r > n) throw new CalculatorError("nPr requires integers where 0 ≤ r ≤ n", "DOMAIN");
    return factorial(n) / factorial(n - r);
  }

  function nCr(n, r) {
    if (![n, r].every(Number.isInteger) || n < 0 || r < 0 || r > n) throw new CalculatorError("nCr requires integers where 0 ≤ r ≤ n", "DOMAIN");
    return nPr(n, r) / factorial(r);
  }

  function createParser(tokens, options) {
    let position = 0;
    const angleMode = options.angleMode === "RAD" ? "RAD" : "DEG";
    const ans = Number.isFinite(options.ans) ? options.ans : 0;
    const peek = () => tokens[position];
    const take = value => {
      const token = peek();
      if (token && token.value === value) { position += 1; return true; }
      return false;
    };
    const requireToken = value => {
      if (!take(value)) throw new CalculatorError(value === ")" ? "Check parentheses" : "Invalid expression", "PARENTHESES");
    };
    const radians = value => angleMode === "DEG" ? value * Math.PI / 180 : value;
    const fromRadians = value => angleMode === "DEG" ? value * 180 / Math.PI : value;

    function callFunction(name, args) {
      const one = () => {
        if (args.length !== 1) throw new CalculatorError(`${name} expects one value`, "ARGUMENTS");
        return args[0];
      };
      let value;
      switch (name) {
        case "sin": value = Math.sin(radians(one())); break;
        case "cos": value = Math.cos(radians(one())); break;
        case "tan": {
          const angle = radians(one());
          if (Math.abs(Math.cos(angle)) < 1e-12) throw new CalculatorError("Tangent is undefined at this angle", "DOMAIN");
          value = Math.tan(angle); break;
        }
        case "asin": value = fromRadians(Math.asin(one())); break;
        case "acos": value = fromRadians(Math.acos(one())); break;
        case "atan": value = fromRadians(Math.atan(one())); break;
        case "sinh": value = Math.sinh(one()); break;
        case "cosh": value = Math.cosh(one()); break;
        case "tanh": value = Math.tanh(one()); break;
        case "sqrt": { const x = one(); if (x < 0) throw new CalculatorError("Value is outside the real-number domain", "DOMAIN"); value = Math.sqrt(x); break; }
        case "cbrt": value = Math.cbrt(one()); break;
        case "log": { const x = one(); if (x <= 0) throw new CalculatorError("Logarithm requires a positive value", "DOMAIN"); value = Math.log10(x); break; }
        case "log2": { const x = one(); if (x <= 0) throw new CalculatorError("Logarithm requires a positive value", "DOMAIN"); value = Math.log2(x); break; }
        case "ln": { const x = one(); if (x <= 0) throw new CalculatorError("Logarithm requires a positive value", "DOMAIN"); value = Math.log(x); break; }
        case "abs": value = Math.abs(one()); break;
        case "floor": value = Math.floor(one()); break;
        case "ceil": value = Math.ceil(one()); break;
        case "round": value = Math.round(one()); break;
        case "ncr": if (args.length !== 2) throw new CalculatorError("nCr expects two values", "ARGUMENTS"); value = nCr(args[0], args[1]); break;
        case "npr": if (args.length !== 2) throw new CalculatorError("nPr expects two values", "ARGUMENTS"); value = nPr(args[0], args[1]); break;
        case "root": {
          if (args.length !== 2 || args[1] === 0) throw new CalculatorError("root expects a value and a non-zero root", "ARGUMENTS");
          if (args[0] < 0 && !Number.isInteger(args[1]) || args[0] < 0 && Math.abs(args[1] % 2) !== 1) throw new CalculatorError("Value is outside the real-number domain", "DOMAIN");
          value = args[0] < 0 ? -Math.pow(-args[0], 1 / args[1]) : Math.pow(args[0], 1 / args[1]); break;
        }
      }
      if (Number.isNaN(value)) throw new CalculatorError("Value is outside the real-number domain", "DOMAIN");
      return value;
    }

    function parseExpression() {
      let value = parseTerm();
      while (peek() && ["+", "-"].includes(peek().value)) {
        const operator = tokens[position++].value;
        const right = parseTerm();
        value = operator === "+" ? value + right : value - right;
      }
      return value;
    }
    function parseTerm() {
      let value = parseUnary();
      while (peek() && ["*", "/"].includes(peek().value)) {
        const operator = tokens[position++].value;
        const right = parseUnary();
        if (operator === "/" && right === 0) throw new CalculatorError("Cannot divide by zero", "DIVIDE_BY_ZERO");
        value = operator === "*" ? value * right : value / right;
      }
      return value;
    }
    function parseUnary() {
      if (take("+")) return parseUnary();
      if (take("-")) return -parseUnary();
      return parsePower();
    }
    function parsePower() {
      let value = parsePostfix();
      if (take("^")) value = Math.pow(value, parseUnary());
      return value;
    }
    function parsePostfix() {
      let value = parsePrimary();
      while (peek() && ["!", "%"].includes(peek().value)) {
        value = tokens[position++].value === "!" ? factorial(value) : value / 100;
      }
      return value;
    }
    function parsePrimary() {
      const token = peek();
      if (!token) throw new CalculatorError("Invalid expression", "INVALID_EXPRESSION");
      if (token.type === "number") { position += 1; return token.value; }
      if (token.type === "constant") {
        position += 1;
        return token.value === "pi" ? Math.PI : token.value === "e" ? Math.E : ans;
      }
      if (take("(")) { const value = parseExpression(); requireToken(")"); return value; }
      if (token.type === "function") {
        position += 1;
        requireToken("(");
        const args = [];
        if (!take(")")) {
          do { args.push(parseExpression()); } while (take(","));
          requireToken(")");
        }
        return callFunction(token.value, args);
      }
      throw new CalculatorError("Invalid expression", "INVALID_EXPRESSION");
    }
    return {
      parse() {
        const result = parseExpression();
        if (position !== tokens.length) {
          if (tokens.slice(position).some(token => token.value === ")")) throw new CalculatorError("Check parentheses", "PARENTHESES");
          throw new CalculatorError("Invalid expression", "INVALID_EXPRESSION");
        }
        if (!Number.isFinite(result)) throw new CalculatorError("Result is too large", "OVERFLOW");
        return Math.abs(result) < 1e-14 ? 0 : result;
      }
    };
  }

  function evaluate(expression, options = {}) {
    return createParser(tokenize(expression), options).parse();
  }

  function formatResult(value) {
    if (!Number.isFinite(value)) throw new CalculatorError("Result is not finite", "OVERFLOW");
    if (Object.is(value, -0) || Math.abs(value) < 1e-14) return "0";
    const magnitude = Math.abs(value);
    if (magnitude >= 1e12 || magnitude < 1e-9) return value.toExponential(10).replace(/\.0+e/, "e").replace(/(\.\d*?[1-9])0+e/, "$1e");
    return Number(value.toPrecision(12)).toString();
  }

  function displayExpression(expression) {
    return String(expression)
      .replace(/sqrt\(/gi, "√(")
      .replace(/cbrt\(/gi, "∛(")
      .replace(/\bpi\b/gi, "π")
      .replace(/\*/g, "×")
      .replace(/\//g, "÷")
      .replace(/-/g, "−")
      .replace(/\^2(?!\d)/g, "²")
      .replace(/\^3(?!\d)/g, "³");
  }

  return { CalculatorError, evaluate, tokenize, normalizeExpression, formatResult, displayExpression, factorial, nCr, nPr };
});
