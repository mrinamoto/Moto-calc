(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MotoStorage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const PREFIX = "moto-calc:";
  function getStore(storage) { return storage || (typeof localStorage !== "undefined" ? localStorage : null); }
  function load(key, fallback, storage) {
    try {
      const value = getStore(storage)?.getItem(PREFIX + key);
      return value === null || value === undefined ? fallback : JSON.parse(value);
    } catch { return fallback; }
  }
  function save(key, value, storage) {
    try { getStore(storage)?.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function remove(key, storage) {
    try { getStore(storage)?.removeItem(PREFIX + key); return true; }
    catch { return false; }
  }
  return { load, save, remove, PREFIX };
});
