/**
 * Mengganti nama collection "NIM Movies API" menjadi "<NIM kamu> Movies API".
 * Pemakaian: npm run set-nim -- 11S24035
 *        atau node scripts/set-nim.js 11S24035
 */
const fs = require("fs");
const path = require("path");

const nim = (process.argv[2] || "").trim();
if (!/^[0-9A-Za-z]+$/.test(nim)) {
  console.error("Gunakan: npm run set-nim -- <NIM>   (contoh: npm run set-nim -- 11S24035)");
  process.exit(1);
}

const file = path.join(__dirname, "..", "postman", "Movies_API.postman_collection.json");
const collection = JSON.parse(fs.readFileSync(file, "utf8"));
const oldName = collection.info.name;
collection.info.name = `${nim} Movies API`;
collection.info.description = collection.info.description.replace(/Ganti `NIM`[^\n]*$/, "").trimEnd();
fs.writeFileSync(file, JSON.stringify(collection, null, 2) + "\n");
console.log(`Nama collection diubah: "${oldName}" -> "${collection.info.name}"`);
