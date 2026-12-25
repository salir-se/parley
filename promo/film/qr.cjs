const QR=require("qrcode-terminal/vendor/QRCode")
const q=new QR(-1,0) // medium
q.addData(process.argv[2]||"https://parley-deal-table-82x.salir-se-2026.chatgpt.site/")
q.make()
console.log(q.modules.length)
q.modules.forEach(row=>console.log(row.map(x=>+x).join('')))
