(() => {
const S = window.SHOP, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], main = $("#main");
const CATS = {plain:"Roasted",spiced:"Spiced",sweet:"Sweet & chocolate",cooking:"For cooking",gifts:"Gifts"}, KEY = "cashew-shop-cart";
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const rs = n => "Rs. " + Number(n).toLocaleString("en-LK");
let products = [], loadError = false, lastOrder = null, cart = {}, box = {size: "", picks: []};
try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} count(); };
const find = id => products.find(p => p.id === id);
// Cart keys look like SALT|100g, or BOX|4 flavours|SALT,SALT,DARK,LIME for a gift box.
const line = key => {
 const [id, size, list] = key.split("|"), p = find(id), s = p?.sizes.find(x => x.size === size), picks = list ? list.split(",").map(find) : [];
 if (!p?.available || !s || (gift(p) ? picks.length !== slots(size) || picks.some(x => !x || !inBox(x)) : list)) return null;
 return {key, p, size, price: s.price, picks, q: cart[key]};
};
const lines = () => Object.keys(cart).map(line).filter(Boolean);
const total = () => lines().reduce((t, l) => t + l.price * l.q, 0);
const count = () => { $("#count").textContent = lines().reduce((t, l) => t + l.q, 0); };
const gift = p => p.category === "gifts", slots = size => parseInt(size) || 0, inBox = p => p.available && ["plain","spiced","sweet"].includes(p.category);
const pickText = l => l.picks.map(p => p.name).join(", ");
const wa = msg => S.whatsapp ? `https://wa.me/${S.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}` : "";
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2500); };
const add = key => { const n = cart[key] || 0; if (n >= 50) return toast("For larger orders, use Weddings & business"); cart[key] = n + 1; save(); toast("Added to cart"); };

const NUT = '<svg viewBox="0 0 32 32" width="70%" fill="currentColor" aria-hidden="true"><path d="M6 7C1 17 8 26 17 25c8 0 12-8 9-15-1-5-8-5-8 0 0 4-6 5-6 0 0-5-4-7-6-3z"/></svg>';
const shots = p => String(p.image || "").split("|").map(x => x.trim()).filter(x => /^(https:\/\/|images\/)/.test(x));
const pic = (p, alt = "") => shots(p).length ? `<img src="${esc(shots(p)[0])}" alt="${esc(alt)}" loading="lazy">` : NUT;
const link = p => gift(p) ? "#/gift" : "#/p/" + encodeURIComponent(p.id);
const well = (p, i) => p ? `<button type="button" class="well" data-out="${i}" aria-label="Remove ${esc(p.name)}">${pic(p)}<b>${esc(p.name)}</b></button>` : `<div class="well"><span>Empty</span></div>`;
const showBox = ids => `<div class="box" aria-hidden="true">${ids.map(find).filter(Boolean).map(p => `<div class="well">${pic(p)}</div>`).join("")}</div>`;
const sampleBox = () => ["SALT","DARK","MATCHA","TURM"].every(id => find(id)) ? ["SALT","DARK","MATCHA","TURM"] : products.filter(inBox).slice(0,4).map(p => p.id);
const card = p => { const s = p.sizes[0]; return `<article class="card"><div class="pic">${gift(p) && !shots(p).length ? showBox(sampleBox()) : pic(p)}</div>
 <h3><a href="${link(p)}">${esc(p.name)}</a></h3><p class="small">${gift(p) ? "Choose your own flavours" : esc(p.taste)}</p><p class="price">${gift(p) ? "From " : ""}${rs(s.price)} <span class="small">/ ${esc(s.size)}</span></p>
 ${gift(p) ? '<a class="btn alt" href="#/gift" tabindex="-1">Fill a box</a>' : `<button type="button" class="btn alt" data-add="${esc(p.id + "|" + s.size)}" aria-label="Add ${esc(p.name)}, ${esc(s.size)}, to cart" ${p.available ? "" : "disabled"}>${p.available ? "Add to cart" : "Sold out"}</button>`}</article>`; };
const page = (title, html) => `<div class="wrap top"><h1>${title}</h1>${html}</div>`;
const failed = () => `<p style="margin-top:20px">Products could not be loaded. Please refresh the page${S.phone ? " or call us on " + esc(S.phone) : ""}.</p>`;

function home() {
 if (loadError) return page(esc(S.name), failed());
 const img = n => `<img src="images/demo/${n}.webp" alt="">`, first = c => products.find(p => p.category === c);
 const slides = [["Fine roasted cashews.","Salted, spiced or covered in chocolate. Sold by weight.","#/shop","Shop cashews",img("salt-bowl")],
  ["Cashews in dark chocolate.","A whole roasted nut under a thick, bittersweet coat.","#/p/DARK","Shop dark chocolate",img("dark")],
  ["A gift box you fill yourself.","Choose four or six flavours. We pack 100g of each.","#/gift","Start a gift box",showBox(sampleBox())]].filter(x => x[2] !== "#/p/DARK" || find("DARK"));
 const covers = {plain:"salt-bowl",spiced:"turmeric",sweet:"dark-bowl",cooking:"raw-bowl"};
 return `<section class="hero" aria-label="Highlights"><div class="slides" tabindex="0" aria-label="Swipe to see more">${slides.map(([h, t, url, cta, art], i) => `<div class="slide"><div class="say"><h${i ? 2 : 1}>${h}</h${i ? 2 : 1}><p>${t}</p><a class="btn" href="${url}">${cta}</a></div><div class="art">${art}</div></div>`).join("")}</div>
 <div class="dots">${slides.map((x, i) => `<button type="button" data-slide="${i}" aria-label="Slide ${i + 1} of ${slides.length}" aria-current="${!i}"><i></i></button>`).join("")}<button type="button" id="play" aria-label="${autoplay ? "Stop slides changing" : "Let slides change"}">${playIcon()}</button></div></section>
 <section class="wrap sec"><h2>Shop by type</h2><div class="cats">${Object.keys(covers).filter(first).map(c => `<a href="#/shop?cat=${c}"><span>${img(covers[c])}</span>${esc(CATS[c])}</a>`).join("")}</div></section>
 <section class="wrap sec"><h2>Our favourites</h2><div class="grid">${products.filter(p => p.featured).slice(0, 8).map(card).join("")}</div><p class="more"><a class="btn alt" href="#/shop">See all products</a></p></section>
 <section class="split"><img src="images/demo/apples.webp" alt="Ripe red cashew apples, each with one dark nut on top" loading="lazy"><div><h2>One fruit gives one nut</h2><p>Every cashew hangs under its own fruit, alone, inside a hard shell. It is picked, dried, roasted and peeled before it reaches you.</p></div></section>
 <section class="split flip"><img src="images/demo/many.webp" alt="" loading="lazy"><div><h2>Weddings and business orders</h2><p>Small packs for guests, or gifts for staff and clients. Tell us the date and how many people, and we will reply with a price.</p><a class="btn" href="#/events">Ask for a price</a></div></section>`;
}
function shop(q) {
 const cat = CATS[q.get("cat")] ? q.get("cat") : "", l = products.filter(p => !cat || p.category === cat);
 return `<div class="wrap top center"><h1>${cat ? esc(CATS[cat]) : "All cashews"}</h1>${loadError ? failed() : `<div class="tabs" role="navigation" aria-label="Type">${[["","All"], ...Object.entries(CATS).filter(([c]) => products.some(p => p.category === c))].map(([c, t]) => `<a href="#/shop${c ? "?cat=" + c : ""}" ${c === cat ? 'aria-current="true"' : ""}>${esc(t)}</a>`).join("")}</div><div class="grid">${l.map(card).join("")}</div>`}</div>`;
}
function product(id) {
 const p = find(id);
 if (!p) return page("Product not found", loadError ? failed() : '<p style="margin-top:16px"><a href="#/shop">See all products</a></p>');
 if (gift(p)) return builder();
 const ph = shots(p), ask = wa(`Hello, I have a question about ${p.name} (${p.id}).`), more = products.filter(x => x.id !== p.id && x.category === p.category).concat(products.filter(x => x.category !== p.category && x.featured)).slice(0, 4);
 const rows = [["Taste", p.taste], ["Allergens", "Contains cashew nuts" + (p.allergens ? ". " + p.allergens : "")], ["Storage", "Keep closed, in a cool and dry place"]].filter(r => r[1]);
 return `<div class="wrap"><div class="product"><div class="stage"><div class="shot" id="shot">${pic(p, p.name + " cashews").replace(' loading="lazy"', "")}</div>${ph.length > 1 ? `<div class="thumbs">${ph.map((u, i) => `<button type="button" data-shot="${esc(u)}" aria-label="Photo ${i + 1} of ${ph.length}" aria-pressed="${!i}"><img src="${esc(u)}" alt=""></button>`).join("")}</div>` : ""}</div>
 <div class="info"><a href="#/shop?cat=${esc(p.category)}">${esc(CATS[p.category] || "Shop")}</a><h1>${esc(p.name)}</h1><p class="lead">${esc(p.description)}</p>
 <form id="buy" data-id="${esc(p.id)}"><fieldset class="sizes"><legend>Size</legend>${p.sizes.map((s, i) => `<label><input type="radio" name="size" value="${esc(s.size)}" ${i ? "" : "checked"}><span>${esc(s.size)}<small>${rs(s.price)}</small></span></label>`).join("")}</fieldset>
 <div class="acts"><button class="btn" ${p.available ? "" : "disabled"}>${p.available ? "Add to cart" : "Sold out"}</button>${ask ? `<a class="btn alt" href="${esc(ask)}" target="_blank" rel="noopener">Ask on WhatsApp</a>` : ""}</div></form>
 <table>${rows.map(r => `<tr><th scope="row">${r[0]}</th><td>${esc(r[1])}</td></tr>`).join("")}</table></div></div></div>
 <section class="wrap sec"><h2>You may also like</h2><div class="grid">${more.map(card).join("")}</div></section>`;
}
const boxProduct = () => products.find(p => gift(p) && p.available);
function builder() {
 const b = boxProduct(); if (!b) return page("Gift box", loadError ? failed() : "<p>Gift boxes are not available right now.</p>");
 if (!b.sizes.some(s => s.size === box.size)) box.size = b.sizes[0].size;
 box.picks = box.picks.filter(id => find(id) && inBox(find(id))).slice(0, slots(box.size));
 return `<div class="wrap"><div class="builder"><div class="stage"><div id="stage">${stage()}</div></div><div class="side"><h1>Fill your gift box</h1><p class="lead2">Tap a flavour to put it in the box. Tap it in the box to take it out.</p>
 <form style="margin-top:28px"><fieldset class="sizes"><legend>Box size</legend>${b.sizes.map(s => `<label><input type="radio" name="boxsize" value="${esc(s.size)}" ${s.size === box.size ? "checked" : ""}><span>${esc(s.size)}<small>${rs(s.price)}</small></span></label>`).join("")}</fieldset></form>
 <p class="lab" style="margin-top:26px">Flavours, 100g each</p><div class="chips">${products.filter(inBox).map(p => `<button type="button" class="chip" data-in="${esc(p.id)}">${pic(p)}<span>${esc(p.name)}</span></button>`).join("")}</div>
 <div class="paybar" id="paybar">${paybar()}</div></div></div></div>`;
}
const stage = () => { const n = slots(box.size); return `<div class="box ${n > 4 ? "six" : ""}">${Array.from({length: n}, (_, i) => well(find(box.picks[i]), i)).join("")}</div>`; };
const paybar = () => { const n = slots(box.size) - box.picks.length, s = boxProduct().sizes.find(x => x.size === box.size); return `<span aria-live="polite"><b class="price" style="font-weight:500">${rs(s.price)}</b><br><span class="small">${n ? `${n} more to choose` : "Your box is full"}</span></span><button type="button" class="btn" id="addbox" ${n ? "disabled" : ""}>Add to cart</button>`; };
const drawBox = () => { $("#stage").innerHTML = stage(); $("#paybar").innerHTML = paybar(); };

const summary = () => `<div class="sum total"><span>Total</span><span class="price">${rs(total())}</span></div><p class="small">${esc(S.deliveryNote)}</p>`;
const itemPic = l => l.picks.length ? `<div class="mini">${l.picks.slice(0, 4).map(p => `<i>${pic(p)}</i>`).join("")}</div>` : pic(l.p);
function cartPage() {
 const l = lines();
 if (loadError) return page("Your cart", failed());
 if (!l.length) return page("Your cart is empty", '<p style="margin-top:28px"><a class="btn" href="#/shop">See all products</a></p>');
 return page("Your cart", `<div class="two"><div>${l.map(x => `<div class="item"><div class="pic">${itemPic(x)}</div><div><h3><a href="${link(x.p)}">${esc(x.p.name)}</a></h3><p class="small">${esc(x.size)}${x.picks.length ? ": " + esc(pickText(x)) : ""}</p><button type="button" class="link" data-qty="${esc(x.key)}" data-d="0" aria-label="Remove ${esc(x.p.name)}, ${esc(x.size)}">Remove</button></div>
 <div class="qty"><button type="button" data-qty="${esc(x.key)}" data-d="-1" aria-label="One less ${esc(x.p.name)}">−</button><span>${x.q}</span><button type="button" data-qty="${esc(x.key)}" data-d="1" aria-label="One more ${esc(x.p.name)}" ${x.q >= 50 ? "disabled" : ""}>+</button></div><span class="price">${rs(x.price * x.q)}</span></div>`).join("")}</div>
 <aside>${summary()}<a class="btn" style="margin-top:20px;width:100%" href="#/checkout">Checkout</a></aside></div>`);
}
const contactFields = `<label>Name<input name="name" required maxlength="80" autocomplete="name"></label><label>Phone number<input name="phone" type="tel" required maxlength="20" autocomplete="tel" placeholder="077 123 4567"></label>`;
function checkout() {
 if (!lines().length) return cartPage();
 return page("Checkout", `<div class="two"><form id="order" data-id="${newId("ORD")}">${contactFields}<label>Delivery address<textarea name="address" rows="3" required maxlength="300" autocomplete="street-address"></textarea></label>
 <fieldset class="pay"><legend class="lab">Payment</legend><label><input type="radio" name="payment" value="Cash on delivery" checked>Cash on delivery</label><label><input type="radio" name="payment" value="Bank transfer">Bank transfer</label></fieldset>
 <label>Note or gift message (optional)<textarea name="note" rows="2" maxlength="300"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">Place order</button></form>
 <aside>${lines().map(l => `<div class="sum"><span>${esc(l.p.name)}, ${esc(l.size)} × ${l.q}${l.picks.length ? `<br><span class="small">${esc(pickText(l))}</span>` : ""}</span><span class="price">${rs(l.price * l.q)}</span></div>`).join("")}${summary()}</aside></div>`);
}
const events = () => page("Weddings & business", `<p class="lead2">Small packs for guests, boxes for staff and clients, or cashews by the kilo. Tell us what you need and we will reply with a price.</p><div class="two"><form id="enquiry" data-id="${newId("ASK")}"><label>What is it for?<select name="device"><option>Wedding</option><option>Party or family event</option><option>Office or client gifts</option><option>Hotel, restaurant or shop</option></select></label><label>How many people or packs?<input name="amount" required maxlength="60" placeholder="150 guests"></label><label>Date needed (optional)<input name="date" type="date"></label>${contactFields}<label>Town<input name="address" required maxlength="300"></label><label>Anything else? (optional)<textarea name="note" rows="3" maxlength="300"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">Ask for a price</button></form></div>`);
const help = () => page("Delivery", `<div class="text"><h2>Delivery</h2><p>We contact you after each order to confirm the delivery charge and the delivery date.</p><h2>Payment</h2><p>Pay by cash on delivery or bank transfer. Bank transfer orders are sent after the payment is received.</p><h2>Keeping cashews fresh</h2><p>Close the pack well and keep it in a cool, dry place, away from sunlight. Chocolate cashews can melt in warm weather.</p><h2>Allergies</h2><p>Everything we sell contains cashew nuts. Some products also contain milk. Check the product page, and ask us if you are not sure.</p><h2>Problem with an order?</h2><p><a href="#/contact">Contact us</a> with your order number.</p></div>`);
function contact() {
 const r = [["Phone",S.phone],["Address",S.address],["Opening hours",S.hours]].filter(x => x[1]), w = wa("Hello, I have a question.");
 return page("Contact", `<div class="text" style="margin-top:28px">${r.length ? `<table>${r.map(x => `<tr><th scope="row">${x[0]}</th><td>${esc(x[1])}</td></tr>`).join("")}</table>` : w ? "" : "<p>This is a demo shop. The phone number, address and opening hours will appear here.</p>"}${w ? `<p style="margin-top:24px"><a class="btn" href="${esc(w)}" target="_blank" rel="noopener">Message on WhatsApp</a></p>` : ""}</div>`);
}
function done() {
 const o = lastOrder; if (!o) return page("No order here.", '<p style="margin-top:28px"><a class="btn" href="#/shop">See all products</a></p>');
 const ask = o.type === "enquiry", l = wa(o.message);
 return page(o.demo ? (ask ? "Demo request complete" : "Demo order complete") : o.saved ? (ask ? "Request received" : "Order received") : "One more step", `<div class="text" style="margin-top:22px"><p>Your number is <b>${esc(o.id)}</b>.</p>
 <p>${o.demo ? "This is a demo, so nothing was sent. In the live shop, the details go to the shop by WhatsApp." : o.saved ? "We will contact you to confirm." : "Send the message on WhatsApp so we receive it."}</p>${o.payment === "Bank transfer" ? `<h2>Bank details</h2><p style="white-space:pre-line">${esc(S.bankDetails || "We will send you the bank details.")}</p>` : ""}
 ${l ? `<p style="margin-top:24px"><a class="btn" id="wasend" href="${esc(l)}" target="_blank" rel="noopener">Send on WhatsApp</a></p>` : ""}</div>`);
}
function newId(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(); }

async function send(form) {
 const err = form.querySelector(".err"), btn = form.querySelector(".btn"), f = Object.fromEntries(new FormData(form));
 const fail = t => { err.textContent = t; err.hidden = false; btn.disabled = false; };
 err.hidden = true;
 if (!/^(\+?94|0)\d{9}$/.test(f.phone.replace(/[\s-]/g, ""))) return fail("Enter a phone number like 077 123 4567.");
 const demo = S.sampleMode && !S.sheetUrl && !S.whatsapp;
 if (!demo && !S.sheetUrl && !S.whatsapp) return fail("This shop is not taking orders yet. Nothing was sent.");
 btn.disabled = true;
 const type = form.id, o = {type, id: form.dataset.id, ...f, items: type === "order" ? lines().map(l => ({id: l.p.id, size: l.size, picks: l.picks.map(p => p.id), qty: l.q})) : []};
 let saved = false;
 if (S.sheetUrl) try {
  const r = await (await fetch(S.sheetUrl, {method: "POST", body: JSON.stringify(o)})).json();
  if (r.error) return fail(r.error);
  saved = r.ok === true;
 } catch {}
 if (!demo && !saved && !S.whatsapp) return fail("We could not send this. Check your connection and try again.");
 const rows = type === "order" ? lines().map(l => `- ${l.p.name}, ${l.size}${l.picks.length ? " (" + pickText(l) + ")" : ""} x ${l.q} = ${rs(l.price * l.q)}`).concat("Total: " + rs(total()) + " + delivery", "Payment: " + f.payment) : ["For: " + f.device, "Amount: " + f.amount, f.date && "Date: " + f.date];
 o.message = [`${type === "order" ? "New order" : "Price request"} ${o.id}`, ...rows, "Name: " + f.name, "Phone: " + f.phone, "Address: " + f.address, f.note && "Note: " + f.note].filter(Boolean).join("\n");
 lastOrder = {...o, saved, demo};
 if ((saved || demo) && type === "order") { cart = {}; save(); }
 location.hash = "#/done";
}

function route() {
 nextSlide = Date.now() + SLIDE_MS;
 $("#nav").classList.remove("on"); $("#menu").setAttribute("aria-expanded", "false");
 const [path, qs] = (location.hash.slice(1) || "/").split("?"), q = new URLSearchParams(qs), [, a, b] = path.split("/");
 let id = b || ""; try { id = decodeURIComponent(id); } catch {}
 const v = {shop: () => shop(q), p: () => product(id), gift: builder, cart: cartPage, checkout, events, help, contact, done}[a];
 main.innerHTML = (v || home)();
 $$("#nav a").forEach(e => e.getAttribute("href") === "#/" + a ? e.setAttribute("aria-current", "page") : e.removeAttribute("aria-current"));
 document.title = v && main.querySelector("h1") ? main.querySelector("h1").textContent.replace(/\.$/, "") + " | " + S.name : S.name;
}
addEventListener("hashchange", () => { if (!location.hash.startsWith("#/") && location.hash) return; route(); scrollTo({top: 0, behavior: "instant"}); main.focus({preventScroll: true}); });
// Home page slides: change by themselves, and wait while someone is using them.
const SLIDE_MS = 5000, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let autoplay = !calm, nextSlide = Date.now() + SLIDE_MS, touching = false;
const goSlide = d => { const el = $(".slides"), n = el.children.length, now = Math.round(el.scrollLeft / el.clientWidth), to = ((d === "next" ? now + 1 : +d) + n) % n; el.scrollTo({left: to * el.clientWidth, behavior: calm ? "auto" : "smooth"}); };
const playIcon = () => `<svg viewBox="0 0 18 18"><path d="${autoplay ? "M6 4v10M12 4v10" : "M6 3.500v11l8-5.500z"}"/></svg>`;
setInterval(() => {
 const h = $(".hero"); if (!h || !autoplay) return;
 if (document.hidden || touching || h.getBoundingClientRect().bottom < 150 || h.matches(":has(:focus-visible)") || h.matches(":has(.btn:hover, .dots button:hover)")) { nextSlide = Math.max(nextSlide, Date.now() + 2500); return; }
 if (Date.now() >= nextSlide) { goSlide("next"); nextSlide = Date.now() + SLIDE_MS; }
}, 250);
addEventListener("touchstart", e => { if (e.target.closest?.(".slides")) touching = true; }, {passive: true});
["touchend", "touchcancel"].forEach(t => addEventListener(t, () => { if (touching) { touching = false; nextSlide = Date.now() + 8000; } }, {passive: true}));
document.addEventListener("scroll", e => {
 if (!e.target.classList?.contains("slides")) return;
 const now = Math.round(e.target.scrollLeft / e.target.clientWidth);
 $$(".dots [aria-current]").forEach((b, i) => b.setAttribute("aria-current", i === now));
}, true);
document.addEventListener("click", e => {
 const at = s => e.target.closest(s), a = at("[data-add]"), qty = at("[data-qty]"), slide = at("[data-slide]"), shot = at("[data-shot]"), put = at("[data-in]"), out = at("[data-out]");
 if (at(".skip")) { e.preventDefault(); main.focus(); }
 if (a) add(a.dataset.add);
 if (qty) { const k = qty.dataset.qty, d = +qty.dataset.d, n = d ? cart[k] + d : 0; if (n < 1) delete cart[k]; else cart[k] = Math.min(n, 50); save(); route(); ($$("[data-qty]").find(x => x.dataset.qty === k && x.dataset.d === String(d) && !x.disabled) || main).focus(); }
 if (slide) { goSlide(slide.dataset.slide); nextSlide = Date.now() + 8000; }
 if (at("#play")) { autoplay = !autoplay; nextSlide = Date.now() + SLIDE_MS; const b = $("#play"); b.innerHTML = playIcon(); b.setAttribute("aria-label", autoplay ? "Stop slides changing" : "Let slides change"); }
 if (shot) { $$("[data-shot]").forEach(b => b.setAttribute("aria-pressed", b === shot)); $("#shot img").src = shot.dataset.shot; }
 if (put) { if (box.picks.length >= slots(box.size)) toast("The box is full. Tap a flavour in the box to take it out."); else { box.picks.push(put.dataset.in); drawBox(); } }
 if (out) { box.picks.splice(+out.dataset.out, 1); drawBox(); }
 if (at("#addbox")) { add([boxProduct().id, box.size, box.picks.join(",")].join("|")); box.picks = []; drawBox(); }
 if (at("#menu")) $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("on"));
 if (e.target.id === "wasend" && lastOrder.type === "order") { cart = {}; save(); }
});
// If a photo is missing, show a simple cashew drawing instead.
document.addEventListener("error", e => { if (e.target.matches?.(".pic img,.shot img,.well img,.chip img,.nut img")) e.target.outerHTML = NUT; }, true);
document.addEventListener("submit", e => { e.preventDefault(); if (e.target.id === "buy") add(e.target.dataset.id + "|" + e.target.size.value); else if (e.target.id) send(e.target); });
document.addEventListener("change", e => { if (e.target.name === "boxsize") { box.size = e.target.value; box.picks = box.picks.slice(0, slots(box.size)); drawBox(); } });

(async () => {
 $("#brand").textContent = S.name; $("#sample").hidden = !S.sampleMode;
 $("#foot").innerHTML = `<div><a class="brand" href="#/">${esc(S.name)}</a><p>${esc(S.address || "Roasted, spiced and chocolate cashews.")}</p>${S.phone ? `<p>${esc(S.phone)}</p>` : ""}</div><div>${Object.entries(CATS).slice(0,4).map(([k,v]) => `<a href="#/shop?cat=${k}">${esc(v)}</a>`).join("")}</div><div><a href="#/gift">Gift box</a><a href="#/events">Weddings &amp; business</a><a href="#/help">Delivery</a><a href="#/contact">Contact</a></div>`;
 let raw = window.PRODUCTS;
 if (S.sheetUrl) { main.innerHTML = '<p class="wrap top">Loading…</p>'; try { raw = (await (await fetch(S.sheetUrl)).json()).products; if (!Array.isArray(raw)) throw 0; } catch { raw = []; loadError = true; } }
 const yes = v => v === true || /^(yes|true)$/i.test(v);
 products = raw.map(p => ({...p, id: String(p.id).trim(), category: String(p.category).trim().toLowerCase(), available: yes(p.available), featured: yes(p.featured), sizes: String(p.sizes || "").split("|").map(s => s.split("=")).map(([s, n]) => ({size: (s || "").trim(), price: Number(n)})).filter(s => s.size && s.price > 0)})).filter(p => p.id && p.name && p.sizes.length);
 if (!loadError) for (const k in cart) if (!line(k) || !(cart[k] >= 1)) delete cart[k];
 count(); route();
})();
})();
