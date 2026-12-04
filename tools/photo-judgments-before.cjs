// Manual judgments for reports/photo-accuracy/before-raw.json (rank -> [judgment, reason]).
const fs = require("fs");
const J = {
  ILLIT: Object.fromEntries([1,2,3,4,5,6,8,9,10].map(r => [r, ["WRONG", "Israeli town (Nazareth/Modiin/Poria Illit)"]]).concat([[7, ["WRONG", "Illite (clay mineral)"]]])),
  BTS: {1:["WRONG","mobile base station (BTS) in Poland"],2:["WRONG","mobile base station (BTS) in Poland"],3:["UNCERTAIN","fan 'concert for BTS ARMY' in Colombia, no categories; probably fans, not BTS"],4:["WRONG","Bratislava airport (BTS)"],5:["WRONG","Bratislava airport"],6:["WRONG","Bratislava airport"],7:["WRONG","Bratislava airport"],8:["WRONG","Bratislava airport"],9:["WRONG","Bratislava airport"],10:["CORRECT","BTS Love Yourself concert"]},
  ENHYPEN: {1:["CORRECT","member Jake"],2:["CORRECT","member Jungwon"],3:["CORRECT","member Ni-ki"],4:["CORRECT","member Jay"],5:["CORRECT","member Sunoo"],6:["CORRECT","member Heeseung"],7:["CORRECT","official photocards"],8:["CORRECT","member Heeseung"],9:["WRONG","shopping carts in Finland"],10:["WRONG","Taiwanese foundation chair"]},
  "Stray Kids": {1:["CORRECT","member Felix"],2:["CORRECT","Stray Kids 2019"],3:["CORRECT","Stray Kids 2023"]},
  IVE: Object.fromEntries([1,7,8,9,10].map(r=>[r,["WRONG","Institute of the Incarnate Word (IVE)"]]).concat([2,3,4,5,6].map(r=>[r,["WRONG","Hong Kong Institute of Vocational Education (IVE)"]]))),
  IU: Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(r=>[r,["CORRECT","IU per title/category"]])),
  TAEYEON: Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(r=>[r,["CORRECT","Kim Tae-yeon per title/category"]])),
  BIGBANG: {1:["WRONG","Big Bang Theory TV set"],2:["WRONG","Big Bang Theory TV set"],3:["WRONG","Big Bang Theory fridge magnets"],4:["WRONG","Bigbang (Norwegian band)"],5:["WRONG","Bigbang (Norwegian band)"],6:["WRONG","Bigbang (Norwegian band)"],7:["WRONG","Bigbang (Norwegian band) drummer"],8:["WRONG","Bigbang (Norwegian band) singer"],9:["WRONG","cosmology diagram"],10:["WRONG","cosmology diagram"]},
  ATEEZ: Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(r=>[r,["CORRECT","Ateez / member per category"]])),
  ZEROBASEONE: Object.fromEntries([[1,["WRONG","stone cross in Kirchenlamitz ('zb1' in filename)"]]].concat([2,3,4,5,6,7,8,9,10].map(r=>[r,["CORRECT","ZB1 member, KCON departure"]])))
};
const [inp, out] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(inp, "utf8"));
for (const a of data) for (const r of a.results) { const j = J[a.artist]?.[r.rank]; if (j) { r.judgment = j[0]; r.reason = j[1]; } }
fs.writeFileSync(out, JSON.stringify(data, null, 2));
