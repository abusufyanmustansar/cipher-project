function xorEncrypt(text, binaryKey) {
  let key = parseInt(binaryKey, 2);
  let result = [];

  for (let i = 0; i < text.length; i++) {
    let value = text.charCodeAt(i) ^ key;
    result.push(value.toString(2).padStart(8, "0"));
  }

  return result.join(" ");
}

function xorDecrypt(binaryText, binaryKey) {
  let key = parseInt(binaryKey, 2);
  let parts = binaryText.trim().split(/\s+/);
  let result = "";

  for (let i = 0; i < parts.length; i++) {
    let value = parseInt(parts[i], 2) ^ key;
    result += String.fromCharCode(value);
  }

  return result;
}
