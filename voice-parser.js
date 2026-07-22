(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MotoVoiceParser = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const SMALL = { zero:0, oh:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19 };
  const TENS = { twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  const NUMBER_WORDS = new Set([...Object.keys(SMALL), ...Object.keys(TENS), "hundred", "thousand", "million", "and", "point", "decimal"]);

  function wordsToNumber(words) {
    let total = 0, current = 0, decimal = "", inDecimal = false, used = false;
    for (const word of words) {
      if (word === "and") continue;
      if (word === "point" || word === "decimal") { inDecimal = true; used = true; continue; }
      if (inDecimal) {
        if (word in SMALL && SMALL[word] < 10) { decimal += SMALL[word]; used = true; continue; }
        return null;
      }
      if (word in SMALL) { current += SMALL[word]; used = true; }
      else if (word in TENS) { current += TENS[word]; used = true; }
      else if (word === "hundred") { current = (current || 1) * 100; used = true; }
      else if (word === "thousand") { total += (current || 1) * 1000; current = 0; used = true; }
      else if (word === "million") { total += (current || 1) * 1000000; current = 0; used = true; }
      else return null;
    }
    if (!used) return null;
    return String(total + current) + (decimal ? `.${decimal}` : "");
  }

  function replaceNumberPhrases(tokens) {
    const output = [];
    let index = 0;
    while (index < tokens.length) {
      if (!NUMBER_WORDS.has(tokens[index])) { output.push(tokens[index++]); continue; }
      const phrase = [];
      while (index < tokens.length && NUMBER_WORDS.has(tokens[index])) phrase.push(tokens[index++]);
      const converted = wordsToNumber(phrase);
      if (converted === null) output.push(...phrase); else output.push(converted);
    }
    return output;
  }

  function parseVoiceCommand(transcript) {
    if (typeof transcript !== "string" || !transcript.trim()) return { type: "unsupported", message: "No speech was recognized" };
    let text = transcript.toLowerCase().replace(/[^a-z0-9.\s-]/g, " ").replace(/\s+/g, " ").trim();
    if (/^(all clear|clear|reset)$/.test(text)) return { type: "action", action: "clear" };
    if (/^(delete|backspace|remove last)$/.test(text)) return { type: "action", action: "delete" };
    if (/^(calculate|equals|equal|result)$/.test(text)) return { type: "action", action: "equals" };

    const phraseRules = [
      [/open (?:bracket|parenthesis)/g, " ( "], [/close (?:bracket|parenthesis)/g, " ) "],
      [/square root of/g, " sqrt ( "], [/cube root of/g, " cbrt ( "],
      [/natural log(?:arithm)? of/g, " ln ( "], [/log(?:arithm)? base two of/g, " log2 ( "], [/log(?:arithm)? of/g, " log ( "],
      [/sine of|sine/g, " sin ( "], [/cosine of|cosine/g, " cos ( "], [/tangent of|tangent/g, " tan ( "],
      [/multiplied by|multiply by|times/g, " * "], [/divided by|divide by|over/g, " / "],
      [/plus|add/g, " + "], [/minus|subtract/g, " - "], [/to the power of|raised to|power/g, " ^ "],
      [/squared|square/g, " ^ 2 "], [/cubed|cube/g, " ^ 3 "], [/percent/g, " % "],
      [/negative/g, " - "], [/degrees?|radians?/g, " "], [/pie/g, " pi "], [/equals?|calculate/g, " "]
    ];
    phraseRules.forEach(([pattern, replacement]) => { text = text.replace(pattern, replacement); });
    let tokens = text.replace(/([()+*/^%,-])/g, " $1 ").split(/\s+/).filter(Boolean);
    tokens = replaceNumberPhrases(tokens);
    const allowed = /^(?:\d+(?:\.\d+)?|[()+*/^%,-]|pi|e|sqrt|cbrt|sin|cos|tan|asin|acos|atan|log|log2|ln)$/;
    if (!tokens.length || tokens.some(token => !allowed.test(token))) return { type: "unsupported", message: `Unsupported voice command: “${transcript.trim()}”` };
    let expression = tokens.join("");
    const opening = (expression.match(/\(/g) || []).length;
    const closing = (expression.match(/\)/g) || []).length;
    if (opening > closing) expression += ")".repeat(opening - closing);
    return { type: "expression", expression };
  }
  return { parseVoiceCommand, wordsToNumber };
});
