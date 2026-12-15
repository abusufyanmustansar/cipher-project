// Handles the page: tabs, input checks, buttons and the working steps.
// The cipher functions themselves are in the backend folder.

const MAX_STEP_ROWS = 40;

function getEl(id) {
  return document.getElementById(id);
}

function showError(cipher, message) {
  getEl(cipher + "-error").textContent = message;
}

function showStatus(cipher, message) {
  let status = getEl(cipher + "-status");
  status.textContent = message;
  setTimeout(function () {
    status.textContent = "";
  }, 2000);
}

function makeEl(tag, text, className) {
  let el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}


// Tabs

let tabs = document.querySelectorAll(".tab");

for (let i = 0; i < tabs.length; i++) {
  tabs[i].addEventListener("click", function () {
    let name = this.getAttribute("data-tab");

    for (let j = 0; j < tabs.length; j++) {
      let isActive = tabs[j] === this;
      tabs[j].classList.toggle("active", isActive);
      tabs[j].setAttribute("aria-selected", isActive ? "true" : "false");
    }

    let panels = document.querySelectorAll(".panel");
    for (let j = 0; j < panels.length; j++) {
      let isActive = panels[j].id === "panel-" + name;
      panels[j].classList.toggle("active", isActive);
      panels[j].hidden = !isActive;
    }
  });
}


// Input checks. Each returns an error message, or "" if the input is fine.

function isWholeNumber(value) {
  return /^\d+$/.test(value.trim());
}

function validateCaesar(text, keyValue) {
  if (text === "") return "Please enter some text.";
  if (!isWholeNumber(keyValue)) return "The key must be a whole number from 1 to 25.";
  let key = parseInt(keyValue, 10);
  if (key < 1 || key > 25) return "The key must be a whole number from 1 to 25.";
  return "";
}

function validateScytale(text, keyValue, action) {
  if (text === "") return "Please enter some text.";
  if (!isWholeNumber(keyValue) || parseInt(keyValue, 10) < 2) {
    return "Columns must be a whole number of 2 or more.";
  }
  let columns = parseInt(keyValue, 10);
  if (action === "encrypt" && text.endsWith("_")) {
    return 'The text cannot end with "_" because "_" is used for padding.';
  }
  if (action === "decrypt" && text.length % columns !== 0) {
    return "For decryption the text length (" + text.length + ") must be a multiple of the number of columns (" + columns + "). Make sure you pasted the full encrypted text, including any \"_\".";
  }
  return "";
}

function validateXor(text, keyValue, action) {
  if (text.trim() === "") return "Please enter some text.";
  if (!/^[01]{8}$/.test(keyValue.trim())) {
    return "The key must be exactly 8 characters long and use only 0 and 1, for example 10101010.";
  }
  if (action === "encrypt") {
    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) > 255) {
        return 'The character "' + text[i] + '" does not fit in 8 bits. Please use English letters, digits and common symbols.';
      }
    }
  }
  if (action === "decrypt" && !/^[01]{8}(\s+[01]{8})*$/.test(text.trim())) {
    return "For decryption, enter only 8-bit binary groups separated by spaces, for example 11100010 11000011.";
  }
  return "";
}


// Working steps shown under the output

function addRow(box, label, value) {
  let row = makeEl("div", undefined, "step-row");
  row.appendChild(makeEl("span", label, "step-label"));
  row.appendChild(makeEl("span", value, "step-value"));
  box.appendChild(row);
}

function addTable(box, headers, rows) {
  let wrap = makeEl("div", undefined, "table-wrap");
  let table = document.createElement("table");
  let headRow = document.createElement("tr");

  for (let i = 0; i < headers.length; i++) {
    headRow.appendChild(makeEl("th", headers[i]));
  }
  table.appendChild(headRow);

  for (let r = 0; r < rows.length && r < MAX_STEP_ROWS; r++) {
    let tr = document.createElement("tr");
    for (let c = 0; c < rows[r].length; c++) {
      tr.appendChild(makeEl("td", rows[r][c]));
    }
    table.appendChild(tr);
  }

  wrap.appendChild(table);
  box.appendChild(wrap);

  if (rows.length > MAX_STEP_ROWS) {
    box.appendChild(makeEl("p", "Showing the first " + MAX_STEP_ROWS + " of " + rows.length + " rows.", "note"));
  }
}

function showCaesarSteps(box, text, key, action) {
  if (action === "encrypt") {
    let reversed = text.split("").reverse().join("");
    addRow(box, "Original text", text);
    addRow(box, "1. Reversed", reversed);
    addRow(box, "2. Shifted by +" + key, shiftText(reversed, key));
  } else {
    let shifted = shiftText(text, 26 - key);
    addRow(box, "Encrypted text", text);
    addRow(box, "1. Shifted by -" + key, shifted);
    addRow(box, "2. Reversed", shifted.split("").reverse().join(""));
  }
}

function showScytaleSteps(box, text, columns, action) {
  let rows = Math.ceil(text.length / columns);
  let grid = [];

  for (let r = 0; r < rows; r++) {
    let row = [];
    for (let c = 0; c < columns; c++) {
      let index = action === "encrypt" ? r * columns + c : c * rows + r;
      row.push(index < text.length ? text[index] : "_");
    }
    grid.push(row);
  }

  box.appendChild(makeEl("p", rows + " rows x " + columns + " columns", "note"));

  let wrap = makeEl("div", undefined, "table-wrap");
  let table = makeEl("table", undefined, "grid");
  for (let r = 0; r < grid.length && r < MAX_STEP_ROWS; r++) {
    let tr = document.createElement("tr");
    for (let c = 0; c < columns; c++) {
      let isPad = grid[r][c] === "_" && r * columns + c >= text.replace(/_+$/, "").length;
      let cell = makeEl("td", grid[r][c] === " " ? " " : grid[r][c], isPad ? "pad" : "");
      tr.appendChild(cell);
    }
    table.appendChild(tr);
  }
  wrap.appendChild(table);
  box.appendChild(wrap);

  let how = action === "encrypt"
    ? "The text is written row by row, then read down each column from left to right."
    : "The encrypted text is written down each column, then read row by row. The \"_\" padding at the end is removed.";
  box.appendChild(makeEl("p", how, "note"));
}

function toBinary(number) {
  return number.toString(2).padStart(8, "0");
}

function showCharacter(code) {
  if (code === 32) return "(space)";
  if (code < 32 || code === 127) return "(code " + code + ")";
  return String.fromCharCode(code);
}

function showXorSteps(box, text, binaryKey, action) {
  let key = parseInt(binaryKey, 2);
  let rows = [];

  if (action === "encrypt") {
    for (let i = 0; i < text.length; i++) {
      let code = text.charCodeAt(i);
      rows.push([showCharacter(code), code, toBinary(code), binaryKey, toBinary(code ^ key)]);
    }
    addTable(box, ["Char", "Code", "Binary", "Key", "XOR"], rows);
  } else {
    let parts = text.trim().split(/\s+/);
    for (let i = 0; i < parts.length; i++) {
      let code = parseInt(parts[i], 2) ^ key;
      rows.push([parts[i], binaryKey, toBinary(code), code, showCharacter(code)]);
    }
    addTable(box, ["Binary", "Key", "XOR", "Code", "Char"], rows);
  }

  box.appendChild(makeEl("p", "XOR gives 1 when the two bits are different and 0 when they are the same.", "note"));
}

function showSteps(cipher, text, key, action) {
  let box = getEl(cipher + "-steps");
  box.innerHTML = "";
  box.appendChild(makeEl("h3", "Working"));

  if (cipher === "caesar") showCaesarSteps(box, text, key, action);
  if (cipher === "scytale") showScytaleSteps(box, text, key, action);
  if (cipher === "xor") showXorSteps(box, text, key, action);
}

function clearSteps(cipher) {
  getEl(cipher + "-steps").innerHTML = "";
}


// Encrypt and Decrypt buttons

function runCipher(cipher, action) {
  let text = getEl(cipher + "-input").value;
  let keyValue = getEl(cipher + "-key").value;
  let output = getEl(cipher + "-output");
  let error = "";
  let key;
  let result = "";

  if (cipher === "caesar") {
    error = validateCaesar(text, keyValue);
    if (!error) {
      key = parseInt(keyValue, 10);
      result = action === "encrypt" ? reverseCaesarEncrypt(text, key) : reverseCaesarDecrypt(text, key);
    }
  } else if (cipher === "scytale") {
    error = validateScytale(text, keyValue, action);
    if (!error) {
      key = parseInt(keyValue, 10);
      result = action === "encrypt" ? scytaleEncrypt(text, key) : scytaleDecrypt(text, key);
    }
  } else if (cipher === "xor") {
    error = validateXor(text, keyValue, action);
    if (!error) {
      key = keyValue.trim();
      result = action === "encrypt" ? xorEncrypt(text, key) : xorDecrypt(text, key);
    }
  }

  showError(cipher, error);

  if (error) {
    output.value = "";
    clearSteps(cipher);
  } else {
    output.value = result;
    showSteps(cipher, text, key, action);
  }
}

let actionButtons = document.querySelectorAll("[data-action]");

for (let i = 0; i < actionButtons.length; i++) {
  actionButtons[i].addEventListener("click", function () {
    runCipher(this.getAttribute("data-cipher"), this.getAttribute("data-action"));
  });
}


// Copy and "Use output as input"

function copyText(cipher) {
  let output = getEl(cipher + "-output");
  if (output.value === "") {
    showError(cipher, "There is no output to copy yet.");
    return;
  }

  function fallbackCopy() {
    output.select();
    try {
      document.execCommand("copy");
      showStatus(cipher, "Copied");
    } catch (e) {
      showError(cipher, "Copy did not work. Please select the output and copy it manually.");
    }
  }

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(output.value).then(function () {
      showStatus(cipher, "Copied");
    }, fallbackCopy);
  } else {
    fallbackCopy();
  }
}

let copyButtons = document.querySelectorAll("[data-copy]");

for (let i = 0; i < copyButtons.length; i++) {
  copyButtons[i].addEventListener("click", function () {
    copyText(this.getAttribute("data-copy"));
  });
}

let swapButtons = document.querySelectorAll("[data-swap]");

for (let i = 0; i < swapButtons.length; i++) {
  swapButtons[i].addEventListener("click", function () {
    let cipher = this.getAttribute("data-swap");
    let output = getEl(cipher + "-output");
    if (output.value === "") {
      showError(cipher, "There is no output to use yet.");
      return;
    }
    getEl(cipher + "-input").value = output.value;
    output.value = "";
    showError(cipher, "");
    clearSteps(cipher);
    showStatus(cipher, "Moved to input");
  });
}
