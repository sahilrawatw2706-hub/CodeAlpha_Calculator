const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");

let current = "0";     // number being typed
let previous = null;   // stored left operand (number)
let operator = null;   // pending operator
let justEvaluated = false;

function format(str) {
  if (str === "Error") return str;
  const [int, dec] = str.split(".");
  const n = Number(int.replace("-", "")).toLocaleString("en-US");
  return (int.startsWith("-") ? "-" : "") + n + (dec !== undefined ? "." + dec : "");
}

function update() {
  currentEl.textContent = format(current);
  currentEl.classList.toggle("small", current.length > 11);
  currentEl.classList.toggle("error", current === "Error");
  historyEl.textContent = operator ? `${format(String(previous))} ${operator}` : "";
}

function inputNumber(n) {
  if (current === "Error" || justEvaluated) { current = "0"; justEvaluated = false; }
  if (n === ".") {
    if (!current.includes(".")) current += ".";
  } else if (current === "0") {
    current = n;
  } else if (current.replace(/[-.]/g, "").length < 15) {
    current += n;
  }
  update();
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return b === 0 ? NaN : a / b;
  }
}

function clean(num) {
  if (!isFinite(num)) return "Error";
  return String(parseFloat(num.toPrecision(12)));
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (operator && !justEvaluated && previous !== null) {
    // chain: 2 + 3 + ... evaluates 2 + 3 first
    current = clean(compute(previous, parseFloat(current), operator));
    if (current === "Error") { operator = null; previous = null; update(); return; }
  }
  previous = parseFloat(current);
  operator = op;
  justEvaluated = false;
  historyEl.textContent = `${format(String(previous))} ${op}`;
  current = "0";
  currentEl.textContent = format(String(previous)); // show running value
}

function equals() {
  if (operator === null || previous === null) return;
  const b = parseFloat(current);
  const result = clean(compute(previous, b, operator));
  historyEl.textContent = `${format(String(previous))} ${operator} ${format(String(b))} =`;
  current = result;
  operator = null;
  previous = null;
  justEvaluated = true;
  currentEl.textContent = format(current);
  currentEl.classList.toggle("error", current === "Error");
  currentEl.classList.toggle("small", current.length > 11);
}

function clearAll() {
  current = "0"; previous = null; operator = null; justEvaluated = false;
  update();
}

function del() {
  if (current === "Error" || justEvaluated) return clearAll();
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  update();
}

function percent() {
  if (current === "Error") return;
  current = clean(parseFloat(current) / 100);
  update();
}

// Mouse / touch
document.querySelector(".keys").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.num !== undefined) inputNumber(b.dataset.num);
  else if (b.dataset.op) chooseOperator(b.dataset.op);
  else if (b.dataset.action === "equals") equals();
  else if (b.dataset.action === "clear") clearAll();
  else if (b.dataset.action === "delete") del();
  else if (b.dataset.action === "percent") percent();
});

// Keyboard support (bonus)
const keyMap = { "+": "+", "-": "−", "*": "×", "/": "÷" };
document.addEventListener("keydown", (e) => {
  let selector = null;
  if (/^[0-9.]$/.test(e.key)) { inputNumber(e.key); selector = `[data-num="${e.key}"]`; }
  else if (keyMap[e.key]) { e.preventDefault(); chooseOperator(keyMap[e.key]); selector = `[data-op="${keyMap[e.key]}"]`; }
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); selector = '[data-action="equals"]'; }
  else if (e.key === "Backspace") { del(); selector = '[data-action="delete"]'; }
  else if (e.key === "Escape" || e.key.toLowerCase() === "c") { clearAll(); selector = '[data-action="clear"]'; }
  else if (e.key === "%") { percent(); selector = '[data-action="percent"]'; }
  if (selector) {
    const btn = document.querySelector(selector);
    if (btn) { btn.classList.add("pressed"); setTimeout(() => btn.classList.remove("pressed"), 120); }
  }
});

update();
