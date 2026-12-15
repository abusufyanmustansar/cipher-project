function scytaleEncrypt(text, columns) {
  let rows = Math.ceil(text.length / columns);

  while (text.length < rows * columns) {
    text += "_";
  }

  let result = "";

  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      result += text[r * columns + c];
    }
  }

  return result;
}

function scytaleDecrypt(text, columns) {
  let rows = Math.ceil(text.length / columns);
  let result = "";

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      result += text[c * rows + r];
    }
  }

  return result.replace(/_+$/, "");
}
