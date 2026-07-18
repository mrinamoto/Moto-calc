const themeBtn = document.getElementById("theme-toggle");
const historyBtn = document.getElementById("history-btn");

const buttons = document.querySelectorAll(".buttons-container button");
const scientificButtons = document.querySelectorAll(".scientific-grid button");

const expressionDisplay = document.getElementById("expression-display");
const resultDisplay = document.getElementById("result-display");

const scientificBtn = document.getElementById("scientificplus-btn");
const scientificPanel = document.getElementById("scientific-panel");

let expression = "";
let angleMode = "DEG";
let lastAnswer = "";
let history = [];

/* ==========================
    SCIENTIFIC PANEL
========================== */

scientificBtn.addEventListener("click", () => {
    scientificPanel.classList.toggle("active");
});

/* ==========================
      THEME TOGGLE
========================== */

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeBtn.textContent = "☀️";
    } else {
        themeBtn.textContent = "🌙";
    }
});

/* ==========================
          HISTORY
========================== */

historyBtn.addEventListener("click", () => {

    if (history.length === 0) {
        alert("No history yet.");
        return;
    }

    alert(history.join("\n"));
});

/* ==========================
      DISPLAY UPDATE
========================== */

function updateDisplay() {
    expressionDisplay.textContent = expression || "0";
}

/* ==========================
         FACTORIAL
========================== */

function factorial(n) {

    if (n < 0 || !Number.isInteger(n)) {
        return NaN;
    }

    let result = 1;

    for (let i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}

function nPr(n, r) {

    if (!Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 ||
        r < 0 ||
        r > n
    ) {
        return NaN;
    }

    return factorial(n) / factorial(n - r);
}

function nCr(n, r) {

    if (!Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 ||
        r < 0 ||
        r > n
    ) {
        return NaN;
    }

    return factorial(n) /
        (factorial(r) * factorial(n - r));
}

updateDisplay();

/* ==========================
       MAIN BUTTONS
========================== */

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "AC") {
            expression = "";
            resultDisplay.textContent = "0";
            updateDisplay();
            return;
        }

        if (value === "DEL") {
            expression = expression.slice(0, -1);
            updateDisplay();
            return;
        }

        if (value === "DEG") {
            angleMode = "DEG";
            resultDisplay.textContent = "DEG MODE";
            return;
        }

        if (value === "RAD") {
            angleMode = "RAD";
            resultDisplay.textContent = "RAD MODE";
            return;
        }

        if (value === "ANS") {
            expression += lastAnswer;
            updateDisplay();
            return;
        }

        if (value === "π") {
            expression += "π";
            updateDisplay();
            return;
        }

        if (value === "e") {
            expression += "e";
            updateDisplay();
            return;
        }

        if (value === "sin") {
            expression += "sin(";
            updateDisplay();
            return;
        }

        if (value === "cos") {
            expression += "cos(";
            updateDisplay();
            return;
        }

        if (value === "tan") {
            expression += "tan(";
            updateDisplay();
            return;
        }

        if (value === "sin⁻¹") {
            expression += "asin(";
            updateDisplay();
            return;
        }

        if (value === "cos⁻¹") {
            expression += "acos(";
            updateDisplay();
            return;
        }

        if (value === "tan⁻¹") {
            expression += "atan(";
            updateDisplay();
            return;
        }

        if (value === "log") {
            expression += "log(";
            updateDisplay();
            return;
        }

        if (value === "ln") {
            expression += "ln(";
            updateDisplay();
            return;
        }

        if (value === "√") {
            expression += "sqrt(";
            updateDisplay();
            return;
        }

        if (value === "x²") {
            expression += "**2";
            updateDisplay();
            return;
        }

        if (value === "x³") {
            expression += "**3";
            updateDisplay();
            return;
        }

        if (value === "xʸ") {
            expression += "**";
            updateDisplay();
            return;
        }

        if (value === "%") {
            expression += "/100";
            updateDisplay();
            return;
        }

        if (value === "!") {
            expression += "!";
            updateDisplay();
            return;
        }

        if (value === "x⁻¹") {
            expression = `1/(${expression})`;
            updateDisplay();
            return;
        }

        if (value === "=") {

            try {

                let exp = expression;
                console.log("Expression:", expression);
                console.log("Exp:", exp);

                exp = exp.replace(/π/g, Math.PI);
                exp = exp.replace(/\be\b/g, Math.E);

                exp = exp.replace(
                    /sqrt\(([^)]+)\)/g,
                    (_, x) => Math.sqrt(eval(x))
                );

                exp = exp.replace(
                    /log\(([^)]+)\)/g,
                    (_, x) => Math.log10(eval(x))
                );

                exp = exp.replace(
                    /ln\(([^)]+)\)/g,
                    (_, x) => Math.log(eval(x))
                );

                exp = exp.replace(
                    /Math\.exp\(([^)]+)\)/g,
                    (_, x) => Math.exp(eval(x))
                );

                exp = exp.replace(
                    /abs\(([^)]+)\)/g,
                    (_, x) => Math.abs(eval(x))
                );

                exp = exp.replace(
                    /cbrt\(([^)]+)\)/g,
                    (_, x) => Math.cbrt(eval(x))
                );

                exp = exp.replace(
                    /round\(([^)]+)\)/g,
                    (_, x) => Math.round(eval(x))
                );

                exp = exp.replace(
                    /floor\(([^)]+)\)/g,
                    (_, x) => Math.floor(eval(x))
                );

                exp = exp.replace(
                    /ceil\(([^)]+)\)/g,
                    (_, x) => Math.ceil(eval(x))
                );

                exp = exp.replace(/(\d+)!/g, (_, x) => factorial(Number(x)));

                exp = exp.replace(
                    /nPr\(([^,]+),([^)]+)\)/g,
                    (_, n, r) => nPr(
                        Number(eval(n)),
                        Number(eval(r))
                    )
                );

                exp = exp.replace(
                    /nCr\(([^,]+),([^)]+)\)/g,
                    (_, n, r) => nCr(
                        Number(eval(n)),
                        Number(eval(r))
                    )
                );

                exp = exp.replace(/asin\(([^)]+)\)/g, (_, x) => {

                    let result = Math.asin(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/acos\(([^)]+)\)/g, (_, x) => {

                    let result = Math.acos(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/atan\(([^)]+)\)/g, (_, x) => {

                    let result = Math.atan(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/sin\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.sin(val);
                });

                exp = exp.replace(/cos\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.cos(val);
                });

                exp = exp.replace(/tan\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.tan(val);
                });

                const answer = eval(exp);

                history.push(`${expression} = ${answer}`);

                if (history.length > 50) {
                    history.shift();
                }

                lastAnswer = answer;

                resultDisplay.textContent = answer;

                expression = answer.toString();

                updateDisplay();

            } catch {

                resultDisplay.textContent = "Error";
                expression = "";
                updateDisplay();
            }

            return;
        }

        expression += value;
        updateDisplay();

    });

});

/* ==========================
    SCIENTIFIC+ BUTTONS
========================== */

scientificButtons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "nPr") {
            expression += "nPr(";
        } else if (value === "nCr") {
            expression += "nCr(";
        } else if (value === "10ˣ") {
            expression += "10**(";
        } else if (value === "eˣ") {
            expression += "Math.exp(";
        } else if (value === "|x|") {
            expression += "abs(";
        } else if (value === "∛x") {
            expression += "cbrt(";
        } else if (value === "Rand()") {
            expression += Math.random().toFixed(6);
        } else if (value === "Round()") {
            expression += "round(";
        } else if (value === "Floor()") {
            expression += "floor(";
        } else if (value === "Ceil()") {
            expression += "ceil(";
        } else {
            resultDisplay.textContent =
                `${value} coming soon`;
        }

        updateDisplay();

    });

});

/* ==========================
     KEYBOARD SUPPORT
========================== */

document.addEventListener("keydown", (event) => {

    if ("0123456789+-*/().%".includes(event.key)) {
        expression += event.key;
        updateDisplay();
    }

    if (event.key === "Enter") {

        event.preventDefault();

        const equalButton = [...buttons]
            .find(btn => btn.textContent === "=");

        if (equalButton) {
            equalButton.click();
        }
    }

    if (event.key === "Backspace") {
        expression = expression.slice(0, -1);
        updateDisplay();
    }

    if (event.key === "Escape") {
        expression = "";
        resultDisplay.textContent = "0";
        updateDisplay();
    }
});