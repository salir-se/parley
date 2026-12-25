// Prints a QR code as text for film.cpp: the number of rows, then each row as zeros and ones.
//   bun qr.cjs https://play.example.org/ > qr.txt
const QRCode = require('qrcode-terminal/vendor/QRCode');

const DEFAULT_URL = 'https://parley-deal-table-82x.salir-se-2026.chatgpt.site/';
const SMALLEST_SIZE_THAT_FITS = -1;
const MEDIUM_ERROR_CORRECTION = 0;

const code = new QRCode(SMALLEST_SIZE_THAT_FITS, MEDIUM_ERROR_CORRECTION);
code.addData(process.argv[2] || DEFAULT_URL);
code.make();

console.log(code.modules.length);
for (const row of code.modules) {
  console.log(row.map(Number).join(''));
}
