const test = require("node:test");
const assert = require("node:assert/strict");
const storage = require("../storage.js");

function mockStorage() { const data = new Map(); return { getItem:key => data.has(key) ? data.get(key) : null, setItem:(key,value) => data.set(key,value), removeItem:key => data.delete(key) }; }
test("theme and history save and restore", () => { const mock = mockStorage(); storage.save("theme", "light", mock); storage.save("history", [{ result: "5" }], mock); assert.equal(storage.load("theme", "dark", mock), "light"); assert.deepEqual(storage.load("history", [], mock), [{ result: "5" }]); });
test("history can be cleared", () => { const mock = mockStorage(); storage.save("history", [1], mock); storage.remove("history", mock); assert.deepEqual(storage.load("history", [], mock), []); });
