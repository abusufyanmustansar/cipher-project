# Classical Ciphers (SE-308 Information Security)

SE-308 Information Security project. A simple web page that encrypts and decrypts text with three classical ciphers.

**Live site:** https://abuzar-mustansar.github.io/cipher-project/

## Ciphers

1. **Reverse Caesar Cipher** – reverses the text, then shifts each letter by the key (1–25). Letters wrap around A–Z / a–z; other characters stay the same.
   Example: `HELLO`, key 3 → `ROOHK`
2. **Scytale Cipher** – writes the text in rows of `columns` width (padded with `_`), then reads it column by column.
   Example: `HELLOWORLD`, 3 columns → `HLODEOR_LWL_`
3. **XOR with Binary Key** – XORs each character code with an 8-bit binary key and shows the result as 8-bit binary groups.
   Example: `Hi!`, key `10101010` → `11100010 11000011 10001011`

## Folder structure

```
cipher-project/
├── index.html
├── README.md
├── .nojekyll
├── backend/
│   ├── reverse-caesar/reverse-caesar.js
│   ├── scytale/scytale.js
│   └── xor/xor.js
└── frontend/
    ├── css/style.css
    └── js/app.js
```

- `backend/` – the cipher functions only.
- `frontend/js/app.js` – tabs, input validation, buttons and output.

## How to run

No installation is needed. Download or clone the project and double-click `index.html` to open it in any browser, or use the live site above.

Built with plain HTML, CSS and JavaScript.
