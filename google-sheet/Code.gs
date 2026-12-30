// Paste into Google Sheets > Extensions > Apps Script. Run "setup" once, then deploy as a web app.
const PRODUCT_COLS = ["id","name","category","sizes","available","featured","image","description","taste","allergens"];
const ORDER_COLS = ["date","number","type","status","name","phone","address","payment","items","total","note"];
const BOX_CATEGORIES = ["plain","spiced","sweet"]; // flavours that can go in a gift box

function setup() {
  const ss = SpreadsheetApp.getActive();
  [["Products", PRODUCT_COLS], ["Orders", ORDER_COLS]].forEach(([name, cols]) => {
    const s = ss.getSheetByName(name) || ss.insertSheet(name);
    if (s.getLastRow() === 0) { s.appendRow(cols); s.setFrozenRows(1); }
  });
}
function products_() {
  const [head, ...rows] = SpreadsheetApp.getActive().getSheetByName("Products").getDataRange().getValues();
  // Only the known columns are public. Extra columns (e.g. cost price) stay private.
  return rows.filter(r => r[head.indexOf("id")] !== "").map(r => Object.fromEntries(PRODUCT_COLS.map(c => [c, head.includes(c) ? r[head.indexOf(c)] : ""])));
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({products: products_()}); }
const yes_ = v => v === true || /^(yes|true)$/i.test(v);
const cat_ = p => String(p.category).trim().toLowerCase();

// Works out the name and price of one order line from the sheet. Returns null if it cannot be sold.
function line_(all, i) {
  const find = id => all.find(p => String(p.id).trim() === String(id) && yes_(p.available)), p = find(i.id), q = Number(i.qty);
  if (!p || !Number.isInteger(q) || q < 1 || q > 50) return null;
  const s = String(p.sizes).split("|").map(x => x.split("=").map(y => y.trim())).find(x => x[0] === i.size);
  if (!s || !(Number(s[1]) > 0)) return null;
  let text = p.name + ", " + s[0];
  if (cat_(p) === "gifts") {
    const picks = (Array.isArray(i.picks) ? i.picks : []).map(find);
    if (picks.length !== parseInt(s[0]) || picks.some(x => !x || !BOX_CATEGORIES.includes(cat_(x)))) return null;
    text += " (" + picks.map(x => x.name).join(", ") + ")";
  }
  return {text: text + " x " + q, total: Number(s[1]) * q};
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const o = JSON.parse(e.postData.contents);
    const t = (v, n) => { v = String(v || "").trim().slice(0, n); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    if (!["order", "enquiry"].includes(o.type) || !o.id || !o.name || !o.phone || !o.address) return json_({error: "Please fill in all the details."});
    const sheet = SpreadsheetApp.getActive().getSheetByName("Orders"), number = t(o.id, 40);
    if (sheet.getDataRange().getValues().some(r => r[1] === number)) return json_({ok: true});
    let total = "", items = t([o.device, o.amount, o.date].filter(Boolean).join(", "), 160);
    if (o.type === "order") {
      if (!Array.isArray(o.items) || !o.items.length || o.items.length > 100) return json_({error: "Your cart is empty."});
      const all = products_(), l = o.items.map(i => line_(all, i));
      if (l.some(x => !x)) return json_({error: "Something in your cart is no longer available. Refresh the page and check your cart."});
      total = l.reduce((a, x) => a + x.total, 0); items = l.map(x => x.text).join("\n");
    }
    sheet.appendRow([new Date(), number, o.type, "New", t(o.name, 80), "'" + String(o.phone).slice(0, 20), t(o.address, 300), t(o.payment, 40), items, total, t(o.note, 300)]);
    return json_({ok: true});
  } catch (err) {
    console.error(err);
    return json_({error: "Something went wrong. Please try again."});
  } finally { lock.releaseLock(); }
}
