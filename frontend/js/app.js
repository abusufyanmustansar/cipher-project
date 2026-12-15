// Frontend logic: tabs, input validation, calling the cipher functions, output buttons.

function getEl(id) {
  return document.getElementById(id);
}

function showError(cipher, message) {
  getEl(cipher + "-error").textContent = message;
}

function showStatus(cipher, message) {
  let status = getEl(cipher + "-status");
  status.textContent = message;
  if (message) {
    setTimeout(function () {
      status.textContent = "";
    }, 2000);
  }
}

// ---------- Tabs ----------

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

// ---------- Validation (returns an error message, or "" if valid) ----------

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
    return 'The text cannot end with "_" because "_" is used as padding.';
  }
  if (action === "decrypt" && text.length % columns !== 0) {
    return "For decryption the text length (" + text.length + ") must be a multiple of the columns (" + columns + "). Check that you pasted the full encrypted text, including any \"_\".";
  }
  return "";
}

function validateXor(text, keyValue, action) {
  if (text.trim() === "") return "Please enter some text.";
  if (!/^[01]{8}$/.test(keyValue.trim())) {
    return "The key must be exactly 8 characters, using only 0 and 1 (for example 10101010).";
  }
  if (action === "encrypt") {
    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) > 255) {
        return 'The character "' + text[i] + '" cannot be stored in 8 bits. Please use basic English letters, digits and symbols.';
      }
    }
  }
  if (action === "decrypt" && !/^[01]{8}(\s+[01]{8})*$/.test(text.trim())) {
    return "For decryption, enter only 8-bit binary groups separated by spaces (for example 11100010 11000011).";
  }
  return "";
}

// ---------- Encrypt / Decrypt ----------

function runCipher(cipher, action) {
  let text = getEl(cipher + "-input").value;
  let keyValue = getEl(cipher + "-key").value;
  let output = getEl(cipher + "-output");
  let error = "";
  let result = "";

  if (cipher === "caesar") {
    error = validateCaesar(text, keyValue);
    if (!error) {
      let key = parseInt(keyValue, 10);
      result = action === "encrypt" ? reverseCaesarEncrypt(text, key) : reverseCaesarDecrypt(text, key);
    }
  } else if (cipher === "scytale") {
    error = validateScytale(text, keyValue, action);
    if (!error) {
      let columns = parseInt(keyValue, 10);
      result = action === "encrypt" ? scytaleEncrypt(text, columns) : scytaleDecrypt(text, columns);
    }
  } else if (cipher === "xor") {
    error = validateXor(text, keyValue, action);
    if (!error) {
      let key = keyValue.trim();
      result = action === "encrypt" ? xorEncrypt(text, key) : xorDecrypt(text, key);
    }
  }

  showError(cipher, error);
  output.value = error ? "" : result;
}

let actionButtons = document.querySelectorAll("[data-action]");

for (let i = 0; i < actionButtons.length; i++) {
  actionButtons[i].addEventListener("click", function () {
    runCipher(this.getAttribute("data-cipher"), this.getAttribute("data-action"));
  });
}

// ---------- Copy and "Use output as input" ----------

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
      showStatus(cipher, "Copied.");
    } catch (e) {
      showError(cipher, "Copy failed. Please select the output and copy it manually.");
    }
  }

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(output.value).then(function () {
      showStatus(cipher, "Copied.");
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
    showStatus(cipher, "Output moved to input.");
  });
}
