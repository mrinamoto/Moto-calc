const test = require("node:test");
const assert = require("node:assert/strict");
const { parseVoiceCommand } = require("../voice-parser.js");
const engine = require("../calculator-engine.js");

function expression(phrase) { const parsed = parseVoiceCommand(phrase); assert.equal(parsed.type, "expression"); return parsed.expression; }
test("voice arithmetic", () => { assert.equal(engine.evaluate(expression("five plus seven")), 12); });
test("voice square", () => { assert.equal(engine.evaluate(expression("nine squared")), 81); });
test("voice square root", () => { assert.equal(engine.evaluate(expression("square root of one hundred")), 10); });
test("voice degree trigonometry", () => { assert.equal(engine.formatResult(engine.evaluate(expression("sine thirty degrees"), { angleMode: "DEG" })), "0.5"); });
test("voice actions", () => { assert.deepEqual(parseVoiceCommand("clear"), { type: "action", action: "clear" }); });
test("unsupported voice phrases are rejected", () => { assert.equal(parseVoiceCommand("send my files").type, "unsupported"); });
