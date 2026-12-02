// Run: node tests/ocr.test.mjs
import { extractDonation } from "../js/ocr.js";
const cases = [
  ["LAIT 1L        1,850\nPAIN   0,250\nDon volontaire SOS   1,000\nTOTAL 3,100", 1],
  ["TOTAL 25,400\nDON VOLONTAIRE SOS 2.000 DT", 2],
  ["Don volontaire  S0S\n5,000\nTOTAL 40,000", 5],
  ["Don volontaire SOS   10 , 000", 10],
  ["Don volontaire SOS 3", 3],
  ["TOTAL 99,000\nPAIN 1,000", null],
];
let bad = 0;
for (const [t, exp] of cases) { const r = extractDonation(t); const got = r ? r.amount : null; if (got !== exp) { bad++; console.log("FAIL", JSON.stringify(t), got, exp); } }
console.log(bad ? bad + " failed" : "all OCR parsing tests passed");
process.exit(bad ? 1 : 0);
