# Moto Calc

**Calculate smarter. Speak naturally.**

Moto Calc is a responsive scientific calculator with safe expression parsing, voice-controlled input, persistent history, calculator memory, keyboard support, and accessible dark and light themes. It runs as a dependency-free browser application.

Special thanks to **Mishara Mostafa** for providing the original calculator project foundation and granting permission to modify, redesign, rebrand, and publish the project.

## Features

- Basic arithmetic, parentheses, percentages, factorials, constants, and previous-answer reuse
- Powers, square/cube roots, reciprocal, logarithms, trigonometry, inverse trigonometry, combinations, and permutations
- Degree and radian modes with floating-point cleanup
- A two-level mathematical display using `×`, `÷`, `−`, `π`, `√`, `²`, and `³`
- An allowlisted tokenizer/parser—no `eval()` or executable user input
- Optional Web Speech API input with visible listening, processing, success, and error states
- Persistent calculation history, reusable results, individual removal, and clear-all
- `MC`, `MR`, `M+`, `M−`, and `Ans` memory controls
- Dark/light themes, responsive layout, keyboard navigation, focus states, and reduced-motion support

Voice examples include “five plus seven,” “square root of one hundred forty four,” “nine squared,” “sine thirty degrees,” “clear,” “delete,” and “equals.”

## Technology

Semantic HTML5, modern CSS, and dependency-free JavaScript. Automated tests use Node.js's built-in test runner.

## Run locally

Open `index.html` directly for manual calculation, or serve the folder for full browser features:

```bash
npm start
```

Then open the local URL printed by the server.

## Validation

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

The build command validates production assets and references; this static project does not require a compilation bundle.

## Browser compatibility

Manual calculator features work in current Chrome, Edge, Firefox, and Safari releases. Voice recognition depends on the Web Speech API, browser support, network/service availability, and microphone permission. It is typically strongest in Chromium-based browsers and should be treated as an optional enhancement.

## Project structure

```text
index.html                 Application shell and accessible controls
style.css                  Responsive design system and themes
calculator-engine.js       Safe tokenizer, parser, operations, and formatting
voice-parser.js            Structured spoken-command normalization
storage.js                 Defensive local-storage service
script.js                  UI state and browser integrations
test/                      Mathematical, voice, and storage tests
scripts/build.js            Static production-asset validation
manifest.webmanifest       Installable web-app metadata
moto-calc-icon.svg         Original Moto Calc logo and app icon
```

## Accessibility

Moto Calc includes semantic regions, accessible names, live result/status announcements, visible keyboard focus, touch-friendly controls, color-independent voice text, high-contrast themes, and reduced-motion support.

## Known limitations

- Calculations use JavaScript `Number` precision, not arbitrary-precision decimals or symbolic algebra.
- Complex-number results are outside the current real-number engine.
- Spoken-language parsing currently targets English and a documented set of mathematical phrases.
- Web Speech API behavior varies by browser and may require HTTPS outside localhost.

## Deployment

Deploy the repository root to any static host (GitHub Pages, Netlify, Cloudflare Pages, or similar). No environment variables or API keys are required.

## Screenshots

Add desktop and mobile screenshots here before showcasing the project publicly.

## Origin, license, and attribution

This repository began as an existing SciCal browser-calculator codebase and was substantially redesigned and refactored. The Moto Calc interface, branding, safe calculation engine, formatting model, voice parser, storage layer, accessibility work, tests, and documentation were newly implemented or substantially rewritten during this redesign.

No license file was present in the supplied repository. `package.json` therefore marks the project as `UNLICENSED`; public redistribution should wait until the copyright owner selects an appropriate license and confirms rights to the original code. The Moto Calc SVG is original to this redesign. The UI optionally downloads DM Sans and Space Mono from Google Fonts; replace or self-host them if the target publication policy requires fully local assets.

## Author

**Your Name**

Suggested repository description: *A modern scientific calculator with voice-controlled input, expression history, responsive design, and accurate mathematical formatting.*

Suggested topics: `calculator`, `scientific-calculator`, `voice-calculator`, `web-calculator`, `mathematics`, `speech-recognition`, `responsive-design`, `accessibility`, `portfolio-project`.
