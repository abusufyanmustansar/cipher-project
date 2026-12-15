function shiftText(text, key) {
  let result = "";
  key = key % 26;

  for (let i = 0; i < text.length; i++) {
    let ch = text[i];

    if (ch >= "A" && ch <= "Z") {
      let shifted = (ch.charCodeAt(0) - 65 + key) % 26;
      result += String.fromCharCode(shifted + 65);
    } else if (ch >= "a" && ch <= "z") {
      let shifted = (ch.charCodeAt(0) - 97 + key) % 26;
      result += String.fromCharCode(shifted + 97);
    } else {
      result += ch;
    }
  }

  return result;
}

function reverseCaesarEncrypt(text, key) {
  let reversed = text.split("").reverse().join("");
  return shiftText(reversed, key);
}

function reverseCaesarDecrypt(text, key) {
  let shifted = shiftText(text, 26 - (key % 26));
  return shifted.split("").reverse().join("");
}
